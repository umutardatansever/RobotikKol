"""
Gesture recognition module
Recognizes specific hand gestures and maps them to object control actions
"""

from typing import Dict, List, Tuple
import numpy as np


class GestureRecognizer:
    """Recognize hand gestures and map to control actions"""
    
    def __init__(self):
        self.gesture_history = []
        self.history_size = 5
        self.grab_threshold = 0.6
        self.pinch_threshold = 50
    
    def process_hand(self, hand_data: Dict) -> Dict:
        """
        Process hand data and recognize gestures
        
        Args:
            hand_data: Hand information from HandTracker
            
        Returns:
            Dictionary with action and confidence
        """
        action = 'no_action'
        confidence = 0.0
        
        gesture = hand_data.get('gesture', 'unknown')
        landmarks = hand_data.get('landmarks', [])
        
        if gesture == 'pinch':
            action = 'grab'
            confidence = 0.9
        elif gesture == 'open':
            action = 'release'
            confidence = 0.8
        elif gesture == 'closed':
            action = 'hold'
            confidence = 0.7
        elif gesture == 'point':
            action = 'point'
            confidence = 0.6
        
        return {
            'action': action,
            'confidence': confidence,
            'gesture': gesture,
            'position': hand_data.get('palm_center'),
            'handedness': hand_data.get('handedness')
        }
    
    def smooth_gesture(self, raw_gesture: str) -> str:
        """
        Smooth gesture recognition using history
        to reduce false positives
        """
        self.gesture_history.append(raw_gesture)
        
        if len(self.gesture_history) > self.history_size:
            self.gesture_history.pop(0)
        
        # Return most common gesture in history
        if self.gesture_history:
            most_common = max(set(self.gesture_history), 
                            key=self.gesture_history.count)
            return most_common
        
        return raw_gesture
    
    def estimate_hand_distance_to_camera(self, landmarks: List[Tuple]) -> float:
        """
        Estimate hand distance from camera using landmarks
        Smaller z values = closer to camera
        """
        if not landmarks or len(landmarks) < 21:
            return 0.5
        
        # Use average z coordinate of all landmarks
        z_values = [lm[2] if len(lm) > 2 else 0.5 for lm in landmarks]
        avg_z = np.mean(z_values)
        
        return avg_z
