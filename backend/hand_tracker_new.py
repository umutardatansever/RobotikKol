"""
Hand tracking module using MediaPipe Tasks API  
Detects hand positions, gestures, and finger positions in real-time
"""

import cv2
import mediapipe as mp
import numpy as np
from typing import Dict, List, Tuple, Optional
from mediapipe.tasks import python
from mediapipe.tasks.python import vision
from mediapipe import solutions
from mediapipe.framework.formats import landmark_pb2


class HandTracker:
    def __init__(self):
        # Setup MediaPipe Hand Landmarkerdede
        base_options = python.BaseOptions(model_asset_path='hand_landmarker.task')
        options = vision.HandLandmarkerOptions(
            base_options=base_options,
            num_hands=2,
            min_hand_detection_confidence=0.7,
            min_hand_presence_confidence=0.5,
            min_tracking_confidence=0.5
        )
        self.detector = vision.HandLandmarker.create_from_options(options)
        self.frame_width = 640
        self.frame_height = 480

    def process_frame(self, frame: np.ndarray) -> Tuple[np.ndarray, Dict]:
        """
        Process a frame and detect hand landmarks
        
        Args:
            frame: Input video frame
            
        Returns:
            Tuple of (annotated_frame, hand_data)
        """
        # Flip frame for selfie view
        frame = cv2.flip(frame, 1)
        self.frame_height, self.frame_width = frame.shape[:2]
        
        # Convert BGR to RGB
        rgb_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
        mp_image = mp.Image(image_format=mp.ImageFormat.SRGB, data=rgb_frame)
        
        # Detect hands
        results = self.detector.detect(mp_image)
        
        hand_data = {
            'detected': False,
            'hands': [],
            'gestures': []
        }
        
        if results.hand_landmarks:
            hand_data['detected'] = True
            
            for hand_idx, (landmarks, handedness) in enumerate(
                zip(results.hand_landmarks, results.handedness)
            ):
                hand_info = {
                    'id': hand_idx,
                    'handedness': handedness[0].category_name,
                    'confidence': handedness[0].score,
                    'landmarks': [],
                    'palm_center': None,
                    'fingers_extended': None,
                    'gesture': None
                }
                
                # Extract landmarks
                for landmark in landmarks:
                    x = int(landmark.x * self.frame_width)
                    y = int(landmark.y * self.frame_height)
                    z = landmark.z
                    hand_info['landmarks'].append((x, y, z))
                    
                    # Draw circle on frame
                    cv2.circle(frame, (x, y), 3, (0, 255, 0), -1)
                
                # Calculate palm center
                palm_landmarks = [0, 5, 9, 13, 17]
                palm_x = np.mean([hand_info['landmarks'][i][0] for i in palm_landmarks])
                palm_y = np.mean([hand_info['landmarks'][i][1] for i in palm_landmarks])
                hand_info['palm_center'] = (int(palm_x), int(palm_y))
                
                # Detect gesture
                gesture = self.detect_gesture(hand_info['landmarks'])
                hand_info['gesture'] = gesture
                
                # Check which fingers are extended
                fingers_extended = self.check_fingers_extended(hand_info['landmarks'])
                hand_info['fingers_extended'] = fingers_extended
                
                hand_data['hands'].append(hand_info)
                
                # Draw palm center
                cv2.circle(frame, hand_info['palm_center'], 5, (0, 0, 255), -1)
        
        return frame, hand_data
    
    def detect_gesture(self, landmarks: List[Tuple]) -> str:
        """
        Detect hand gesture from landmarks
        
        Gestures: 'open', 'closed', 'pinch', 'point', 'peace'
        """
        if len(landmarks) < 21:
            return 'unknown'
        
        # Get finger tips
        thumb_tip = landmarks[4]
        index_tip = landmarks[8]
        
        # Calculate distances
        thumb_index_dist = self.distance(thumb_tip, index_tip)
        
        # Check for pinch (thumb and index close)
        if thumb_index_dist < 50:
            return 'pinch'
        
        # Count extended fingers
        extended = sum(self.check_fingers_extended(landmarks))
        
        if extended == 0:
            return 'closed'
        elif extended == 5:
            return 'open'
        elif extended == 1:
            return 'point'
        elif extended == 2:
            return 'peace'
        else:
            return 'other'
    
    def check_fingers_extended(self, landmarks: List[Tuple]) -> List[bool]:
        """Check which fingers are extended based on landmarks"""
        if len(landmarks) < 21:
            return [False] * 5
        
        fingers = []
        
        # Thumb
        if landmarks[4][0] < landmarks[3][0]:
            fingers.append(True)
        else:
            fingers.append(False)
        
        # Other fingers - check if tip is above PIP
        for tip_idx, pip_idx in [(8, 7), (12, 11), (16, 15), (20, 19)]:
            if landmarks[tip_idx][1] < landmarks[pip_idx][1]:
                fingers.append(True)
            else:
                fingers.append(False)
        
        return fingers
    
    @staticmethod
    def distance(point1: Tuple, point2: Tuple) -> float:
        """Calculate Euclidean distance between two points"""
        return np.sqrt((point1[0] - point2[0])**2 + (point1[1] - point2[1])**2)
    
    def release(self):
        """Release resources"""
        pass
