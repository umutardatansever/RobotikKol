// Klavye ile robotik kol kontrolü
// W/S: Omuz, A/D: Döndürme, Q/E: Dirsek, R/F: Bilek, Space: Tut/Bırak

let sceneSetup = null;

let armX = 0;
let armY = 0;
let elbowY = 0;
let wristY = 0;
let isGrabbing = false;
let keysPressed = {};

const MOVE_SPEED = 0.025;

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
                const grabbed = sceneSetup.tryGrab();
                updateStatus('gesture-display', grabbed ? '✊ Tuttu!' : '✊ Kapalı');
                updateStatus('is-grabbed', grabbed ? 'Evet' : 'Hayır');
            } else {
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

    const resetBtn = document.getElementById('reset-btn');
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

    let moved = false;
    if (keysPressed['w']) { armY += MOVE_SPEED; moved = true; }
    if (keysPressed['s']) { armY -= MOVE_SPEED; moved = true; }
    if (keysPressed['a']) { armX -= MOVE_SPEED; moved = true; }
    if (keysPressed['d']) { armX += MOVE_SPEED; moved = true; }
    if (keysPressed['q']) { elbowY += MOVE_SPEED; moved = true; }
    if (keysPressed['e']) { elbowY -= MOVE_SPEED; moved = true; }
    if (keysPressed['r']) { wristY += MOVE_SPEED; moved = true; }
    if (keysPressed['f']) { wristY -= MOVE_SPEED; moved = true; }

    armX = Math.max(-1, Math.min(1, armX));
    armY = Math.max(-1, Math.min(1, armY));
    elbowY = Math.max(-1, Math.min(1, elbowY));
    wristY = Math.max(-1, Math.min(1, wristY));

    sceneSetup.moveArmToPosition({ x: armX, y: armY, elbow: elbowY, wrist: wristY });
    sceneSetup.controlGripper(isGrabbing);

    if (moved) {
        updateStatus('hand-position', `X: ${armX.toFixed(2)}, Y: ${armY.toFixed(2)}`);
    }

    // mesafe göstergesi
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
