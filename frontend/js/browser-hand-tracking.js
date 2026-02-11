/**
 * Keyboard-based Robotic Arm Control
 * W/S: Shoulder up/down, A/D: Rotate left/right
 * Q/E: Elbow up/down, R/F: Wrist up/down, Space: Grab/Release
 */

let sceneSetup = null;

// Arm target position (normalized -1 to 1)
let armX = 0;      // base left-right
let armY = 0;      // shoulder up-down
let elbowY = 0;    // elbow up-down
let wristY = 0;    // wrist up-down
let isGrabbing = false;
let keysPressed = {};

const MOVE_SPEED = 0.025;

// Initialize
window.addEventListener('DOMContentLoaded', () => {
    const canvasContainer = document.getElementById('canvas-container');
    sceneSetup = new SceneSetup(canvasContainer);

    setupKeyboard();
    updateLoop();

    updateStatus('camera-status', 'Klavye Modu');
    updateStatus('tracking-status', 'Aktif');
    updateStatus('gesture-display', '✋ Serbest');
});

function setupKeyboard() {
    window.addEventListener('keydown', (e) => {
        const key = e.key.toLowerCase();
        keysPressed[key] = true;
        highlightKey(key, true);

        if (e.code === 'Space') {
            e.preventDefault();

            isGrabbing = !isGrabbing;

            if (isGrabbing) {
                // Close gripper - try to grab if close
                const grabbed = sceneSetup.tryGrab();
                updateStatus('gesture-display', grabbed ? '✊ Tuttu!' : '✊ Kapalı');
                updateStatus('is-grabbed', grabbed ? 'Evet' : 'Hayır');
            } else {
                // Open gripper - release
                sceneSetup.releaseGrab();
                updateStatus('gesture-display', '✋ Açık');
                updateStatus('is-grabbed', 'Hayır');
            }
        }
    });

    window.addEventListener('keyup', (e) => {
        const key = e.key.toLowerCase();
        keysPressed[key] = false;
        highlightKey(key, false);
    });

    // Start/Stop/Reset buttons
    const startBtn = document.getElementById('start-btn');
    const stopBtn = document.getElementById('stop-btn');
    const resetBtn = document.getElementById('reset-btn');

    if (startBtn) startBtn.style.display = 'none';
    if (stopBtn) stopBtn.style.display = 'none';
    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            sceneSetup.resetAll();
            armX = 0;
            armY = 0;
            elbowY = 0;
            wristY = 0;
            isGrabbing = false;
            updateStatus('gesture-display', '✋ Serbest');
            updateStatus('is-grabbed', 'Hayır');
            updateStatus('hand-position', 'X: 0.00, Y: 0.00');
            updateStatus('grab-position', '-');
        });
    }
}

function highlightKey(key, active) {
    const kbds = document.querySelectorAll('#keyboard-controls kbd');
    kbds.forEach(kbd => {
        const text = kbd.textContent.toLowerCase();
        if ((key === ' ' && text === 'space') || text === key) {
            kbd.classList.toggle('active', active);
        }
    });
}

function updateLoop() {
    requestAnimationFrame(updateLoop);

    // Read keyboard
    let moved = false;
    if (keysPressed['w']) { armY += MOVE_SPEED; moved = true; }
    if (keysPressed['s']) { armY -= MOVE_SPEED; moved = true; }
    if (keysPressed['a']) { armX -= MOVE_SPEED; moved = true; }
    if (keysPressed['d']) { armX += MOVE_SPEED; moved = true; }
    if (keysPressed['q']) { elbowY += MOVE_SPEED; moved = true; }
    if (keysPressed['e']) { elbowY -= MOVE_SPEED; moved = true; }
    if (keysPressed['r']) { wristY += MOVE_SPEED; moved = true; }
    if (keysPressed['f']) { wristY -= MOVE_SPEED; moved = true; }

    // Clamp
    armX = Math.max(-1, Math.min(1, armX));
    armY = Math.max(-1, Math.min(1, armY));
    elbowY = Math.max(-1, Math.min(1, elbowY));
    wristY = Math.max(-1, Math.min(1, wristY));

    // Always update arm (for smooth lerp even when not pressing)
    sceneSetup.moveArmToPosition({ x: armX, y: armY, elbow: elbowY, wrist: wristY });
    sceneSetup.controlGripper(isGrabbing);

    // Update UI
    if (moved) {
        updateStatus('hand-position', `X: ${armX.toFixed(2)}, Y: ${armY.toFixed(2)}`);
    }

    // Always show distance to object (every frame)
    const effPos = sceneSetup.getEffectorPosition();
    const objPos = sceneSetup.grabTarget ? sceneSetup.grabTarget.position : null;
    if (objPos && !sceneSetup.isHolding) {
        const dist = effPos.distanceTo(objPos);
        const color = dist < 0.5 ? '🟢' : dist < 1.0 ? '🟡' : '🔴';
        updateStatus('grab-position', `${color} ${dist.toFixed(2)}`);
    }
}

function updateStatus(id, text) {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
}
