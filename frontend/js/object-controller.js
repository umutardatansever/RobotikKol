/**
 * Object Controller - Manages the grabbable object state and physics
 */

class ObjectController {
    constructor(scene, grabbableObject) {
        this.scene = scene;
        this.object = grabbableObject;
        this.isGrabbed = false;
        this.grabPoint = null;
        this.originalColor = 0xff0066;
        this.grabColor = 0x00ff00;
        this.lockPosition = null;
        this.dropVelocity = new THREE.Vector3(0, 0, 0);
        this.gravity = 0.01;
    }

    /**
     * Grab the object at a specific position
     */
    grab(handPosition) {
        if (!this.object) return false;

        const distance = this.object.position.distanceTo(handPosition);

        // Only grab if gripper is close enough (within 0.8 units)
        if (distance < 0.8) {
            this.isGrabbed = true;
            this.grabPoint = handPosition.clone();
            this.lockPosition = this.object.position.clone();

            // Change material to indicate grabbed state
            this.object.material.color.setHex(this.grabColor);
            this.object.material.emissive.setHex(0x00aa00);
            this.object.userData.isGrabbed = true;

            // Update scale slightly for feedback
            this.object.scale.set(1.1, 1.1, 1.1);

            console.log('Object grabbed!');
            return true;
        }

        return false;
    }

    /**
     * Release the object
     */
    release() {
        if (this.isGrabbed && this.object) {
            this.isGrabbed = false;
            this.grabPoint = null;

            // Change material back to original
            this.object.material.color.setHex(this.originalColor);
            this.object.material.emissive.setHex(0x330011);
            this.object.userData.isGrabbed = false;

            // Reset scale
            this.object.scale.set(1, 1, 1);

            // Apply velocity from hand movement
            if (this.lockPosition) {
                const direction = this.object.position.clone()
                    .sub(this.lockPosition)
                    .normalize();
                this.dropVelocity = direction.multiplyScalar(0.1);
            }

            console.log('Object released!');
        }
    }

    /**
     * Update object position while grabbed
     */
    updateGrabbedPosition(handPosition) {
        if (!this.isGrabbed || !this.object) return;

        // Smooth position update
        const targetPos = handPosition.clone();
        this.object.position.lerp(targetPos, 0.3);

        // Constrain to reasonable bounds
        this.object.position.clamp(
            new THREE.Vector3(-3, 0.15, -3),
            new THREE.Vector3(3, 3, 3)
        );
    }

    /**
     * Update physics simulation
     */
    updatePhysics() {
        if (!this.object || this.isGrabbed) return;

        // Apply gravity
        this.dropVelocity.y -= this.gravity;
        this.object.position.add(this.dropVelocity);

        // Table surface collision (table top is at y=0.35, object half-height is 0.1)
        const tableMinX = 0.4, tableMaxX = 1.2;
        const tableMinZ = 0.2, tableMaxZ = 0.8;
        const tableSurfaceY = 0.48;  // table top (0.35) + object half-height (0.1) + margin
        const onTable = this.object.position.x > tableMinX && this.object.position.x < tableMaxX &&
            this.object.position.z > tableMinZ && this.object.position.z < tableMaxZ;

        if (onTable && this.object.position.y < tableSurfaceY) {
            this.object.position.y = tableSurfaceY;
            this.dropVelocity.y *= -0.4; // Softer bounce on table
            if (Math.abs(this.dropVelocity.y) < 0.02) this.dropVelocity.y = 0;
        }

        // Ground collision and bounce
        if (this.object.position.y < 0.15) {
            this.object.position.y = 0.15;
            this.dropVelocity.y *= -0.6; // Bounce with damping
            if (Math.abs(this.dropVelocity.y) < 0.02) this.dropVelocity.y = 0;
        }

        // Air friction
        this.dropVelocity.multiplyScalar(0.98);

        // Stop very small velocities to prevent jitter
        if (this.dropVelocity.length() < 0.001) {
            this.dropVelocity.set(0, 0, 0);
        }
    }

    /**
     * Get object status
     */
    getStatus() {
        if (!this.object) return null;

        return {
            position: this.object.position.clone(),
            isGrabbed: this.isGrabbed,
            x: this.object.position.x.toFixed(2),
            y: this.object.position.y.toFixed(2),
            z: this.object.position.z.toFixed(2)
        };
    }

    /**
     * Reset object to initial position
     */
    reset() {
        if (!this.object) return;

        this.release();
        this.object.position.set(0.8, 0.48, 0.5);  // On top of table
        this.dropVelocity.set(0, 0, 0);
    }

    /**
     * Check if object is grabbed
     */
    getIsGrabbed() {
        return this.isGrabbed;
    }
}
