/**
 * Hand Controller - Maps hand positions and gestures to 3D space
 */

class HandController {
    constructor(scene, camera) {
        this.scene = scene;
        this.camera = camera;
        this.handMarkers = [];
        this.handData = null;
        this.smoothingFactor = 0.7;
        this.scaleFactor = 0.01; // Map hand position to 3D space
    }

    /**
     * Update hand tracking data from server
     */
    updateHandData(data) {
        this.handData = data;

        if (data.detected && data.hands.length > 0) {
            this.updateHandMarkers(data.hands);
            return this.computeControlSignals(data.hands);
        } else {
            this.clearHandMarkers();
            return null;
        }
    }

    /**
     * Create visual markers for detected hands in 3D space
     */
    updateHandMarkers(hands) {
        // Remove old markers
        this.handMarkers.forEach(marker => this.scene.remove(marker));
        this.handMarkers = [];

        hands.forEach((hand, idx) => {
            if (!hand.palm_center) return;

            // Create hand marker (sphere) in 3D space
            const geometry = new THREE.SphereGeometry(0.1, 16, 16);
            const material = new THREE.MeshStandardMaterial({
                color: hand.handedness === 'Right' ? 0x00ff00 : 0x0099ff,
                metalness: 0.8,
                roughness: 0.2,
                emissive: hand.handedness === 'Right' ? 0x00aa00 : 0x0066ff
            });

            const marker = new THREE.Mesh(geometry, material);

            // Map 2D hand position to 3D space
            const pos3D = this.mapHandPositionTo3D(hand.palm_center, hand);
            marker.position.copy(pos3D);
            marker.userData = {
                handId: idx,
                handedness: hand.handedness,
                gesture: hand.gesture,
                fingers: hand.fingers_extended
            };

            this.scene.add(marker);
            this.handMarkers.push(marker);
        });
    }

    /**
     * Map 2D hand position from camera to 3D world space
     */
    mapHandPositionTo3D(palmCenter2D, handData) {
        // palmCenter2D is [x, y] in camera frame (0-640, 0-480)
        // Map to 3D space relative to camera

        const x = (palmCenter2D[0] / 320 - 1) * 3; // -3 to 3
        const y = -(palmCenter2D[1] / 240 - 1) * 2; // -2 to 2

        // Estimate z based on hand size/landmarks
        const zDistance = handData.handedness === 'Right' ? 2 : 2.5;

        return new THREE.Vector3(x, 1 + y * 0.5, zDistance);
    }

    /**
     * Compute control signals from hand data
     * Returns object with: position, action, confidence
     */
    computeControlSignals(hands) {
        if (!hands || hands.length === 0) {
            return null;
        }

        // Use dominant hand (usually right)
        let dominantHand = hands[0];
        if (hands.length > 1) {
            dominantHand = hands.find(h => h.handedness === 'Right') || hands[0];
        }

        const pos3D = this.mapHandPositionTo3D(dominantHand.palm_center, dominantHand);

        return {
            position: pos3D,
            gesture: dominantHand.gesture,
            action: dominantHand.action,
            confidence: dominantHand.confidence,
            handedness: dominantHand.handedness,
            fingersExtended: dominantHand.fingers_extended
        };
    }

    /**
     * Clear all hand markers from scene
     */
    clearHandMarkers() {
        this.handMarkers.forEach(marker => this.scene.remove(marker));
        this.handMarkers = [];
    }

    /**
     * Get current hand position in 3D space
     */
    getHandPosition() {
        if (this.handMarkers.length > 0) {
            return this.handMarkers[0].position.clone();
        }
        return null;
    }

    /**
     * Get gesture info
     */
    getGestureInfo() {
        if (this.handMarkers.length > 0) {
            const userData = this.handMarkers[0].userData;
            return {
                gesture: userData.gesture,
                fingers: userData.fingers
            };
        }
        return null;
    }
}
