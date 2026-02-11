"""
Hand tracking module using OpenCV
Detects hand positions using skin color detection and contour analysis
Works with any Python version
"""

import cv2
import numpy as np
from typing import Dict, List, Tuple
from collections import deque


class HandTracker:
    def __init__(self):
        self.frame_width = 640
        self.frame_height = 480
        self.hand_history = deque(maxlen=5)  # Smooth hand position
        print("HandTracker initialized with OpenCV (skin detection)")

    def process_frame(self, frame: np.ndarray) -> Tuple[np.ndarray, Dict]:
        """
        Process a frame and detect hands using skin color detection
        """
        # Flip frame for selfie view
        frame = cv2.flip(frame, 1)
        self.frame_height, self.frame_width = frame.shape[:2]
        
        hand_data = {
            'detected': False,
            'hands': [],
            'gestures': []
        }
        
        # Convert to HSV for skin detection
        hsv = cv2.cvtColor(frame, cv2.COLOR_BGR2HSV)
        
        # Define skin color range in HSV
        lower_skin = np.array([0, 20, 70], dtype=np.uint8)
        upper_skin = np.array([20, 255, 255], dtype=np.uint8)
        
        # Create mask for skin color
        mask = cv2.inRange(hsv, lower_skin, upper_skin)
        
        # Apply morphological operations to clean up the mask
        kernel = np.ones((5, 5), np.uint8)
        mask = cv2.dilate(mask, kernel, iterations=2)
        mask = cv2.erode(mask, kernel, iterations=2)
        mask = cv2.GaussianBlur(mask, (5, 5), 0)
        
        # Find contours
        contours, _ = cv2.findContours(mask, cv2.RETR_TREE, cv2.CHAIN_APPROX_SIMPLE)
        
        # Find the largest contour (assumed to be hand)
        if contours:
            # Sort by area and get largest
            contours = sorted(contours, key=cv2.contourArea, reverse=True)
            
            for i, contour in enumerate(contours[:2]):  # Max 2 hands
                area = cv2.contourArea(contour)
                
                # Filter by minimum area (ignore small detections)
                if area > 5000:
                    hand_data['detected'] = True
                    
                    # Get bounding rectangle
                    x, y, w, h = cv2.boundingRect(contour)
                    
                    # Calculate center
                    cx = x + w // 2
                    cy = y + h // 2
                    
                    # Draw contour and bounding box
                    cv2.drawContours(frame, [contour], -1, (0, 255, 0), 2)
                    cv2.rectangle(frame, (x, y), (x+w, y+h), (255, 0, 0), 2)
                    cv2.circle(frame, (cx, cy), 8, (0, 0, 255), -1)
                    
                    # Detect gesture using convex hull
                    hull = cv2.convexHull(contour, returnPoints=False)
                    
                    # Count fingers using convexity defects
                    fingers_count = 0
                    gesture = 'unknown'
                    
                    if len(hull) > 3:
                        try:
                            defects = cv2.convexityDefects(contour, hull)
                            if defects is not None:
                                for j in range(defects.shape[0]):
                                    s, e, f, d = defects[j, 0]
                                    start = tuple(contour[s][0])
                                    end = tuple(contour[e][0])
                                    far = tuple(contour[f][0])
                                    
                                    # Calculate angle
                                    a = np.sqrt((end[0] - start[0])**2 + (end[1] - start[1])**2)
                                    b = np.sqrt((far[0] - start[0])**2 + (far[1] - start[1])**2)
                                    c = np.sqrt((end[0] - far[0])**2 + (end[1] - far[1])**2)
                                    
                                    angle = np.arccos((b**2 + c**2 - a**2) / (2*b*c + 1e-6))
                                    
                                    # Count as finger if angle is less than 90 degrees
                                    if angle <= np.pi / 2 and d > 10000:
                                        fingers_count += 1
                                        cv2.circle(frame, far, 5, (0, 255, 255), -1)
                        except:
                            pass
                    
                    # Determine gesture based on finger count
                    fingers_count = min(fingers_count + 1, 5)  # +1 for thumb
                    
                    if fingers_count == 0:
                        gesture = 'closed'
                    elif fingers_count == 1:
                        gesture = 'point'
                    elif fingers_count == 2:
                        gesture = 'peace'
                    elif fingers_count >= 4:
                        gesture = 'open'
                    else:
                        gesture = 'other'
                    
                    # Check for pinch (small area ratio)
                    hull_area = cv2.contourArea(cv2.convexHull(contour))
                    if hull_area > 0:
                        solidity = area / hull_area
                        if solidity > 0.8 and fingers_count <= 2:
                            gesture = 'pinch'
                    
                    hand_info = {
                        'id': i,
                        'handedness': 'Right' if cx > self.frame_width // 2 else 'Left',
                        'confidence': min(area / 50000, 1.0),
                        'landmarks': [(cx, cy, 0)] * 21,  # Simplified
                        'palm_center': (cx, cy),
                        'fingers_extended': [fingers_count >= j for j in range(1, 6)],
                        'gesture': gesture
                    }
                    
                    hand_data['hands'].append(hand_info)
                    
                    # Draw info text
                    cv2.putText(frame, f"{hand_info['handedness']}: {gesture} ({fingers_count})", 
                               (x, y - 10), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 255, 0), 2)
        
        # Draw status
        status = "El Algılandı!" if hand_data['detected'] else "El Bekleniyor..."
        color = (0, 255, 0) if hand_data['detected'] else (0, 0, 255)
        cv2.putText(frame, status, (10, 30), cv2.FONT_HERSHEY_SIMPLEX, 0.8, color, 2)
        
        return frame, hand_data
    
    def release(self):
        """Release resources"""
        print("HandTracker released")
