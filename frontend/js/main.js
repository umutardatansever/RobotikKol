/**
 * Main Application
 * Integrates hand tracking, 3D scene, and object control
 */

let socket = null;
let sceneSetup = null;
let handController = null;
let objectController = null;

let isTrackingActive = false;
let lastGestureTime = 0;
let lastAction = 'no_action';
let currentHandPosition = null;
let isCurrentlyGrabbing = false;

// Initialize on page load
window.addEventListener('DOMContentLoaded', () => {
    console.log('Initializing application...');

    // Initialize 3D scene
    const canvasContainer = document.getElementById('canvas-container');
    sceneSetup = new SceneSetup(canvasContainer);

    // Initialize controllers
    handController = new HandController(sceneSetup.scene, sceneSetup.camera);
    objectController = new ObjectController(sceneSetup.scene, sceneSetup.grabTarget);

    // Setup WebSocket connection
    setupWebSocket();

    // Setup UI event listeners
    setupUIListeners();

    // Start animation loop for object physics
    updateLoop();
});

/**
 * Setup WebSocket connection to backend
 */
function setupWebSocket() {
    socket = io('http://localhost:5000', {
        reconnection: true,
        reconnectionDelay: 1000,
        reconnectionDelayMax: 5000,
        reconnectionAttempts: 5
    });

    socket.on('connect', () => {
        console.log('Connected to server');
        updateStatus('camera-status', 'Bağlandı');
    });

    socket.on('disconnect', () => {
        console.log('Disconnected from server');
        updateStatus('camera-status', 'Bağlantı Kesildi');
    });

    socket.on('camera_ready', (data) => {
        console.log('Camera ready:', data);
        updateStatus('camera-status', 'Hazır');
    });

    socket.on('camera_error', (data) => {
        console.error('Camera error:', data);
        updateStatus('camera-status', 'Hata: ' + data.message);
    });

    socket.on('hand_data', (data) => {
        handleHandData(data);
    });

    socket.on('frame', (data) => {
        // Display camera feed
        const cameraFeed = document.getElementById('camera-feed');
        const cameraOverlay = document.getElementById('camera-overlay');
        if (cameraFeed && data.image) {
            cameraFeed.src = data.image;
            if (cameraOverlay) {
                cameraOverlay.style.display = 'none';
            }
        }
    });

    socket.on('response', (data) => {
        console.log('Server response:', data);
    });
}

/**
 * Setup UI button listeners
 */
function setupUIListeners() {
    document.getElementById('start-btn').addEventListener('click', () => {
        socket.emit('start_tracking');
        document.getElementById('start-btn').disabled = true;
        document.getElementById('stop-btn').disabled = false;
    });

    document.getElementById('stop-btn').addEventListener('click', () => {
        socket.emit('stop_tracking');
        document.getElementById('start-btn').disabled = false;
        document.getElementById('stop-btn').disabled = true;
        isTrackingActive = false;
        updateStatus('tracking-status', 'Kapalı');
    });

    document.getElementById('reset-btn').addEventListener('click', () => {
        objectController.reset();
        lastAction = 'no_action';
        updateStatus('is-grabbed', 'Hayır');
        updateStatus('grab-position', '-');
    });

    // Initial state
    document.getElementById('start-btn').disabled = false;
    document.getElementById('stop-btn').disabled = true;
}

/**
 * Handle incoming hand tracking data
 */
function handleHandData(data) {
    if (!isTrackingActive) {
        isTrackingActive = true;
        updateStatus('tracking-status', 'Aktif');
    }

    // Update hand count
    updateStatus('hand-count', data.hands ? data.hands.length : 0);

    if (!data.detected || !data.hands || data.hands.length === 0) {
        updateStatus('gesture-display', 'El Tespit Edilmedi');
        handController.clearHandMarkers();

        // Release object if not grabbing
        if (objectController.isGrabbed && Date.now() - lastGestureTime > 500) {
            objectController.release();
            lastAction = 'no_action';
        }
        return;
    }

    // Process hand data
    const controlSignals = handController.updateHandData(data);

    if (controlSignals) {
        // Update gesture display
        const gesture = controlSignals.gesture || 'unknown';
        updateStatus('gesture-display', capitalizeFirstLetter(gesture));

        // Update hand position display
        const x = controlSignals.position.x.toFixed(2);
        const y = controlSignals.position.y.toFixed(2);
        const z = controlSignals.position.z.toFixed(2);
        updateStatus('hand-position', `X: ${x}, Y: ${y}, Z: ${z}`);

        // Process action
        processHandAction(controlSignals);
    }
}

/**
 * Process hand action (grab/release/hold)
 */
function processHandAction(controlSignals) {
    const action = controlSignals.action || 'no_action';
    const position = controlSignals.position;
    const gesture = controlSignals.gesture;
    const now = Date.now();

    // Store current hand position for arm movement
    currentHandPosition = position;

    // Determine if grabbing based on gesture
    isCurrentlyGrabbing = (gesture === 'pinch' || gesture === 'closed');

    // Prevent action spam
    const timeSinceLastAction = now - lastGestureTime;

    if (action === 'grab' && timeSinceLastAction > 100) {
        if (!objectController.isGrabbed) {
            const grabbed = objectController.grab(position);
            if (grabbed) {
                lastAction = 'grab';
                lastGestureTime = now;
            }
        } else {
            // Update grabbed position
            objectController.updateGrabbedPosition(position);
        }

        updateStatus('is-grabbed', 'Evet');
        updateStatus('grab-position',
            `X: ${position.x.toFixed(2)}, Y: ${position.y.toFixed(2)}, Z: ${position.z.toFixed(2)}`
        );
    }
    else if (action === 'release' && timeSinceLastAction > 100) {
        if (objectController.isGrabbed) {
            objectController.release();
            lastAction = 'release';
            lastGestureTime = now;
            updateStatus('is-grabbed', 'Hayır');
            updateStatus('grab-position', '-');
        }
    }
    else if (action === 'hold' && objectController.isGrabbed) {
        // While holding, update position
        objectController.updateGrabbedPosition(position);
    }

    // Update object status
    const objStatus = objectController.getStatus();
    if (objStatus) {
        const statusText = `Konum: (${objStatus.x}, ${objStatus.y}, ${objStatus.z})`;
        // You could update a DOM element here if desired
    }
}

/**
 * Update loop for physics and rendering
 */
function updateLoop() {
    requestAnimationFrame(updateLoop);

    // Update object physics
    objectController.updatePhysics();

    // Move arm to follow hand position
    if (currentHandPosition) {
        sceneSetup.moveArmToPosition(currentHandPosition);
        sceneSetup.controlGripper(isCurrentlyGrabbing);
    }
}

/**
 * Update status text in DOM
 */
function updateStatus(elementId, text) {
    const element = document.getElementById(elementId);
    if (element) {
        element.textContent = text;
    }
}

/**
 * Capitalize first letter of string
 */
function capitalizeFirstLetter(str) {
    if (!str) return '';
    return str.charAt(0).toUpperCase() + str.slice(1);
}
