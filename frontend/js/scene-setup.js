// 3D scene & arm model for EEZYbotARM MK2

class SceneSetup {
    constructor(containerElement) {
        this.container = containerElement;
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.arm = null;
        this.grabTarget = null;

        this.baseAngle = 0;
        this.shoulderAngle = 0.3;
        this.elbowAngle = -0.5;
        this.wristAngle = 0;

        this.gripperOpen = 1;
        this.isHolding = false;

        this.initScene();
    }

    initScene() {
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x1a1a2e);

        this.camera = new THREE.PerspectiveCamera(
            50,
            this.container.clientWidth / this.container.clientHeight,
            0.1, 100
        );
        this.camera.position.set(4, 3.5, 5);
        this.camera.lookAt(0, 1.2, 0);

        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
        this.renderer.setPixelRatio(window.devicePixelRatio);
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.container.appendChild(this.renderer.domElement);

        this.setupLighting();
        this.createGround();
        this.createRoboticArm();
        this.createGrabbableObject();

        window.addEventListener('resize', () => this.onWindowResize());
        this.animate();
    }

    setupLighting() {
        this.scene.add(new THREE.AmbientLight(0xffffff, 0.45));

        const sun = new THREE.DirectionalLight(0xfff5e0, 0.85);
        sun.position.set(6, 10, 8);
        sun.castShadow = true;
        sun.shadow.mapSize.set(2048, 2048);
        sun.shadow.camera.left = -6;
        sun.shadow.camera.right = 6;
        sun.shadow.camera.top = 6;
        sun.shadow.camera.bottom = -6;
        this.scene.add(sun);

        const fill = new THREE.DirectionalLight(0x88aaff, 0.25);
        fill.position.set(-4, 5, -3);
        this.scene.add(fill);

        const rim = new THREE.DirectionalLight(0xffffff, 0.15);
        rim.position.set(-2, 3, 8);
        this.scene.add(rim);
    }

    createGround() {
        const ground = new THREE.Mesh(
            new THREE.PlaneGeometry(16, 16),
            new THREE.MeshStandardMaterial({ color: 0x2a2a35, roughness: 0.85 })
        );
        ground.rotation.x = -Math.PI / 2;
        ground.receiveShadow = true;
        this.scene.add(ground);

        const grid = new THREE.GridHelper(16, 32, 0x444455, 0x333344);
        grid.position.y = 0.001;
        this.scene.add(grid);
    }

    createRoboticArm() {
        const arm = new THREE.Group();
        arm.name = 'RoboticArm';

        // malzemeler
        const orange = new THREE.MeshStandardMaterial({
            color: 0xff6a00, roughness: 0.5, metalness: 0.1
        });
        const orangeDark = new THREE.MeshStandardMaterial({
            color: 0xe55d00, roughness: 0.55, metalness: 0.12
        });
        const black = new THREE.MeshStandardMaterial({
            color: 0x1a1a1a, roughness: 0.35, metalness: 0.6
        });
        const servo = new THREE.MeshStandardMaterial({
            color: 0x111111, roughness: 0.4, metalness: 0.5
        });
        const servoLabel = new THREE.MeshStandardMaterial({
            color: 0x222288, roughness: 0.5, metalness: 0.3
        });
        const metal = new THREE.MeshStandardMaterial({
            color: 0xbbbbbb, roughness: 0.15, metalness: 0.9
        });
        const darkGrey = new THREE.MeshStandardMaterial({
            color: 0x333333, roughness: 0.4, metalness: 0.5
        });

        // taban plakası
        const basePlate = new THREE.Mesh(
            new THREE.BoxGeometry(1.6, 0.08, 1.1),
            orange
        );
        basePlate.position.y = 0.04;
        basePlate.castShadow = true;
        basePlate.receiveShadow = true;
        arm.add(basePlate);

        const baseEdge = new THREE.Mesh(
            new THREE.BoxGeometry(1.65, 0.03, 1.15),
            orangeDark
        );
        baseEdge.position.y = 0.095;
        arm.add(baseEdge);

        // montaj delikleri
        const holeMat = new THREE.MeshStandardMaterial({ color: 0x111111 });
        [[-0.65, 0.04, -0.4], [-0.65, 0.04, 0.4], [0.65, 0.04, -0.4], [0.65, 0.04, 0.4]].forEach(p => {
            const hole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.09, 8), holeMat);
            hole.position.set(p[0], p[1], p[2]);
            arm.add(hole);
        });

        // taban servosu (995/946)
        const baseServoBody = new THREE.Mesh(
            new THREE.BoxGeometry(0.42, 0.22, 0.20),
            servo
        );
        baseServoBody.position.set(0.35, 0.22, 0);
        baseServoBody.castShadow = true;
        arm.add(baseServoBody);

        const baseServoLabel = new THREE.Mesh(
            new THREE.BoxGeometry(0.30, 0.18, 0.001),
            servoLabel
        );
        baseServoLabel.position.set(0.35, 0.22, 0.101);
        arm.add(baseServoLabel);

        const servoTab = new THREE.Mesh(
            new THREE.BoxGeometry(0.06, 0.025, 0.22),
            servo
        );
        servoTab.position.set(0.55, 0.15, 0);
        arm.add(servoTab);
        const servoTab2 = servoTab.clone();
        servoTab2.position.set(0.15, 0.15, 0);
        arm.add(servoTab2);

        const gearHub = new THREE.Mesh(
            new THREE.CylinderGeometry(0.04, 0.04, 0.05, 16),
            metal
        );
        gearHub.position.set(0.2, 0.35, 0);
        arm.add(gearHub);

        // döner tabla - bilyalı rulman
        const bearingOuter = new THREE.Mesh(
            new THREE.TorusGeometry(0.22, 0.025, 8, 32),
            darkGrey
        );
        bearingOuter.rotation.x = Math.PI / 2;
        bearingOuter.position.set(-0.1, 0.10, 0);
        arm.add(bearingOuter);

        for (let i = 0; i < 12; i++) {
            const angle = (i / 12) * Math.PI * 2;
            const ball = new THREE.Mesh(
                new THREE.SphereGeometry(0.018, 8, 8),
                metal
            );
            ball.position.set(
                -0.1 + Math.cos(angle) * 0.20,
                0.10,
                Math.sin(angle) * 0.20
            );
            arm.add(ball);
        }

        const turntable = new THREE.Mesh(
            new THREE.CylinderGeometry(0.25, 0.27, 0.06, 32),
            orangeDark
        );
        turntable.position.set(-0.1, 0.14, 0);
        arm.add(turntable);

        // dönen gövde (Y ekseni)
        const rotBase = new THREE.Group();
        rotBase.name = 'RotatingBase';
        rotBase.position.set(-0.1, 0.17, 0);
        arm.add(rotBase);

        const towerBase = new THREE.Mesh(
            new THREE.BoxGeometry(0.38, 0.12, 0.28),
            orange
        );
        towerBase.position.y = 0.06;
        towerBase.castShadow = true;
        rotBase.add(towerBase);

        const towerUpper = new THREE.Mesh(
            new THREE.BoxGeometry(0.30, 0.25, 0.24),
            orange
        );
        towerUpper.position.y = 0.245;
        towerUpper.castShadow = true;
        rotBase.add(towerUpper);

        const sidePlate = new THREE.Mesh(
            new THREE.BoxGeometry(0.04, 0.30, 0.28),
            orangeDark
        );
        sidePlate.position.set(-0.15, 0.22, 0);
        rotBase.add(sidePlate);
        const sidePlate2 = sidePlate.clone();
        sidePlate2.position.set(0.15, 0.22, 0);
        rotBase.add(sidePlate2);

        // omuz servosu
        const shServo = new THREE.Mesh(
            new THREE.BoxGeometry(0.20, 0.18, 0.14),
            servo
        );
        shServo.position.set(0.22, 0.30, 0);
        shServo.castShadow = true;
        rotBase.add(shServo);

        const shLabel = new THREE.Mesh(
            new THREE.BoxGeometry(0.001, 0.14, 0.10),
            servoLabel
        );
        shLabel.position.set(0.321, 0.30, 0);
        rotBase.add(shLabel);

        // omuz eklemi (Z ekseni)
        const shoulder = new THREE.Group();
        shoulder.name = 'Joint1';
        shoulder.position.set(0, 0.37, 0);
        rotBase.add(shoulder);

        const shPin = new THREE.Mesh(
            new THREE.CylinderGeometry(0.055, 0.055, 0.32, 16),
            black
        );
        shPin.rotation.x = Math.PI / 2;
        shoulder.add(shPin);

        const capGeo = new THREE.CylinderGeometry(0.04, 0.04, 0.02, 12);
        const cap1 = new THREE.Mesh(capGeo, metal);
        cap1.rotation.x = Math.PI / 2;
        cap1.position.z = 0.17;
        shoulder.add(cap1);
        const cap2 = cap1.clone();
        cap2.position.z = -0.17;
        shoulder.add(cap2);

        // üst kol
        const upperLen = 1.5;

        const mainBeamGeo = new THREE.BoxGeometry(0.055, upperLen, 0.04);
        const mainLeft = new THREE.Mesh(mainBeamGeo, orange);
        mainLeft.position.set(-0.09, upperLen / 2, 0);
        mainLeft.castShadow = true;
        shoulder.add(mainLeft);

        const mainRight = new THREE.Mesh(mainBeamGeo, orange);
        mainRight.position.set(0.09, upperLen / 2, 0);
        mainRight.castShadow = true;
        shoulder.add(mainRight);

        const crossGeo = new THREE.BoxGeometry(0.24, 0.045, 0.04);
        const crossTop = new THREE.Mesh(crossGeo, orange);
        crossTop.position.set(0, upperLen - 0.03, 0);
        shoulder.add(crossTop);

        const crossBottom = new THREE.Mesh(crossGeo, orange);
        crossBottom.position.set(0, 0.06, 0);
        shoulder.add(crossBottom);

        // çapraz destekler
        const diagGeo = new THREE.BoxGeometry(0.035, 0.65, 0.025);
        const diagL = new THREE.Mesh(diagGeo, orangeDark);
        diagL.position.set(-0.04, 0.45, 0);
        diagL.rotation.z = 0.12;
        shoulder.add(diagL);

        const diagR = new THREE.Mesh(diagGeo, orangeDark);
        diagR.position.set(0.04, 0.45, 0);
        diagR.rotation.z = -0.12;
        shoulder.add(diagR);

        const cableChannel = new THREE.Mesh(
            new THREE.BoxGeometry(0.03, upperLen * 0.7, 0.015),
            darkGrey
        );
        cableChannel.position.set(0, upperLen * 0.45, 0.025);
        shoulder.add(cableChannel);

        // paralel bağlantı mekanizması (4-bar linkage, ABB IRB460 kinematiğinden)
        const linkage = new THREE.Group();
        linkage.name = 'ParallelLinkage';
        linkage.position.set(0.18, 0.08, 0);
        shoulder.add(linkage);

        const linkBarGeo = new THREE.BoxGeometry(0.03, upperLen * 0.82, 0.025);
        const linkL = new THREE.Mesh(linkBarGeo, orange);
        linkL.position.set(-0.04, upperLen * 0.38, 0);
        linkage.add(linkL);

        const linkR = new THREE.Mesh(linkBarGeo, orange);
        linkR.position.set(0.04, upperLen * 0.38, 0);
        linkage.add(linkR);

        const linkPivGeo = new THREE.CylinderGeometry(0.02, 0.02, 0.12, 8);
        const linkPiv1 = new THREE.Mesh(linkPivGeo, black);
        linkPiv1.rotation.x = Math.PI / 2;
        linkPiv1.position.set(0, 0, 0);
        linkage.add(linkPiv1);

        const linkPiv2 = new THREE.Mesh(linkPivGeo, black);
        linkPiv2.rotation.x = Math.PI / 2;
        linkPiv2.position.set(0, upperLen * 0.76, 0);
        linkage.add(linkPiv2);

        // vida detayları
        const screwGeo = new THREE.CylinderGeometry(0.012, 0.012, 0.05, 8);
        [
            [-0.09, 0.04, 0.025], [0.09, 0.04, 0.025],
            [-0.09, upperLen - 0.04, 0.025], [0.09, upperLen - 0.04, 0.025],
            [-0.09, upperLen * 0.5, 0.025], [0.09, upperLen * 0.5, 0.025]
        ].forEach(p => {
            const s = new THREE.Mesh(screwGeo, metal);
            s.position.set(p[0], p[1], p[2]);
            s.rotation.x = Math.PI / 2;
            shoulder.add(s);
        });

        // dirsek eklemi
        const elbow = new THREE.Group();
        elbow.name = 'Joint2';
        elbow.position.set(0, upperLen, 0);
        shoulder.add(elbow);

        const elbPin = new THREE.Mesh(
            new THREE.CylinderGeometry(0.05, 0.05, 0.28, 16),
            black
        );
        elbPin.rotation.x = Math.PI / 2;
        elbow.add(elbPin);

        const eCap1 = new THREE.Mesh(capGeo, metal);
        eCap1.rotation.x = Math.PI / 2;
        eCap1.position.z = 0.15;
        elbow.add(eCap1);
        const eCap2 = eCap1.clone();
        eCap2.position.z = -0.15;
        elbow.add(eCap2);

        // ön kol
        const foreLen = 1.2;

        const fBeamGeo = new THREE.BoxGeometry(0.045, foreLen, 0.032);
        const fLeft = new THREE.Mesh(fBeamGeo, orange);
        fLeft.position.set(-0.065, foreLen / 2, 0);
        fLeft.castShadow = true;
        elbow.add(fLeft);

        const fRight = new THREE.Mesh(fBeamGeo, orange);
        fRight.position.set(0.065, foreLen / 2, 0);
        fRight.castShadow = true;
        elbow.add(fRight);

        const fCrossGeo = new THREE.BoxGeometry(0.18, 0.035, 0.03);
        const fCTop = new THREE.Mesh(fCrossGeo, orange);
        fCTop.position.set(0, foreLen - 0.03, 0);
        elbow.add(fCTop);

        const fCBot = new THREE.Mesh(fCrossGeo, orange);
        fCBot.position.set(0, 0.04, 0);
        elbow.add(fCBot);

        const fCable = new THREE.Mesh(
            new THREE.BoxGeometry(0.025, foreLen * 0.6, 0.012),
            darkGrey
        );
        fCable.position.set(0, foreLen * 0.45, 0.02);
        elbow.add(fCable);

        [
            [-0.065, 0.03, 0.02], [0.065, 0.03, 0.02],
            [-0.065, foreLen - 0.03, 0.02], [0.065, foreLen - 0.03, 0.02]
        ].forEach(p => {
            const s = new THREE.Mesh(screwGeo, metal);
            s.position.set(p[0], p[1], p[2]);
            s.rotation.x = Math.PI / 2;
            elbow.add(s);
        });

        // bilek
        const wrist = new THREE.Group();
        wrist.name = 'Wrist';
        wrist.position.set(0, foreLen, 0);
        elbow.add(wrist);

        const wPin = new THREE.Mesh(
            new THREE.CylinderGeometry(0.03, 0.03, 0.16, 12),
            black
        );
        wPin.rotation.x = Math.PI / 2;
        wrist.add(wPin);

        // gripper (SG90 servo ile)
        const gripper = new THREE.Group();
        gripper.name = 'Gripper';
        wrist.add(gripper);

        const couplerBase = new THREE.Mesh(
            new THREE.BoxGeometry(0.12, 0.04, 0.08),
            orange
        );
        couplerBase.position.set(0, 0.02, 0);
        gripper.add(couplerBase);

        // SG90
        const sg90Mat = new THREE.MeshStandardMaterial({ color: 0x1144aa, roughness: 0.4, metalness: 0.3 });
        const sg90Body = new THREE.Mesh(
            new THREE.BoxGeometry(0.055, 0.065, 0.045),
            sg90Mat
        );
        sg90Body.position.set(0, 0.065, 0);
        gripper.add(sg90Body);

        const sg90Tab = new THREE.Mesh(
            new THREE.BoxGeometry(0.08, 0.008, 0.045),
            sg90Mat
        );
        sg90Tab.position.set(0, 0.045, 0);
        gripper.add(sg90Tab);

        const sg90Gear = new THREE.Mesh(
            new THREE.CylinderGeometry(0.015, 0.015, 0.01, 12),
            metal
        );
        sg90Gear.position.set(0, 0.10, 0);
        gripper.add(sg90Gear);

        const jawBase = new THREE.Mesh(
            new THREE.BoxGeometry(0.10, 0.025, 0.07),
            orange
        );
        jawBase.position.set(0, 0.11, 0);
        gripper.add(jawBase);

        // parmaklar
        const fingerGeo = new THREE.BoxGeometry(0.02, 0.10, 0.025);
        const lFinger = new THREE.Mesh(fingerGeo, orange);
        lFinger.position.set(-0.035, 0.17, 0);
        lFinger.name = 'LeftFinger';
        gripper.add(lFinger);

        const rFinger = new THREE.Mesh(fingerGeo, orange);
        rFinger.position.set(0.035, 0.17, 0);
        rFinger.name = 'RightFinger';
        gripper.add(rFinger);

        // parmak uçları (içe açılı)
        const tipGeo = new THREE.BoxGeometry(0.025, 0.03, 0.02);
        const lTip = new THREE.Mesh(tipGeo, orangeDark);
        lTip.position.set(-0.03, 0.23, 0);
        lTip.rotation.z = -0.3;
        gripper.add(lTip);

        const rTip = new THREE.Mesh(tipGeo, orangeDark);
        rTip.position.set(0.03, 0.23, 0);
        rTip.rotation.z = 0.3;
        gripper.add(rTip);

        // effector noktası
        const effector = new THREE.Mesh(
            new THREE.SphereGeometry(0.015, 10, 10),
            new THREE.MeshStandardMaterial({
                color: 0x00ff00, emissive: 0x00ff00, emissiveIntensity: 0.6,
                metalness: 0.8, roughness: 0.1
            })
        );
        effector.position.set(0, 0.24, 0);
        effector.name = 'Effector';
        gripper.add(effector);

        arm.position.set(0, 0, 0);
        this.scene.add(arm);
        this.arm = arm;

        this.applyJointAngles();
    }

    createGrabbableObject() {
        const ball = new THREE.Mesh(
            new THREE.SphereGeometry(0.12, 24, 24),
            new THREE.MeshStandardMaterial({
                color: 0xff2266, roughness: 0.4, metalness: 0.3, emissive: 0x440011
            })
        );
        ball.position.set(1.2, 0.12, 0.8);
        ball.castShadow = true;
        ball.receiveShadow = true;
        ball.userData = {
            isGrabbed: false,
            originalPosition: ball.position.clone(),
            velocity: new THREE.Vector3(),
            isDynamic: true
        };
        ball.name = 'GrabbableObject';
        this.scene.add(ball);
        this.grabTarget = ball;
    }

    applyJointAngles() {
        if (!this.arm) return;
        const rotBase = this.arm.getObjectByName('RotatingBase');
        const j1 = this.arm.getObjectByName('Joint1');
        const j2 = this.arm.getObjectByName('Joint2');
        const wrist = this.arm.getObjectByName('Wrist');

        if (rotBase) rotBase.rotation.y = this.baseAngle;
        if (j1) j1.rotation.z = this.shoulderAngle;
        if (j2) j2.rotation.z = this.elbowAngle;
        if (wrist) wrist.rotation.z = this.wristAngle;
    }

    moveArmToPosition(input) {
        const targetBase = -input.x * 1.2;
        const targetShoulder = input.y * 0.9;
        const elbowInput = input.elbow !== undefined ? input.elbow : 0;
        const targetElbow = elbowInput * 0.9 - 0.4;
        const wristInput = input.wrist !== undefined ? input.wrist : 0;
        const targetWrist = wristInput * 1.0;

        const lerp = 0.08;
        this.baseAngle += (targetBase - this.baseAngle) * lerp;
        this.shoulderAngle += (targetShoulder - this.shoulderAngle) * lerp;
        this.elbowAngle += (targetElbow - this.elbowAngle) * lerp;
        this.wristAngle += (targetWrist - this.wristAngle) * lerp;

        // eklem limitleri
        this.baseAngle = Math.max(-1.4, Math.min(1.4, this.baseAngle));
        this.shoulderAngle = Math.max(-0.9, Math.min(1.0, this.shoulderAngle));
        this.elbowAngle = Math.max(-1.5, Math.min(0.3, this.elbowAngle));
        this.wristAngle = Math.max(-1.2, Math.min(1.2, this.wristAngle));

        this.applyJointAngles();
    }

    controlGripper(grabbing) {
        if (!this.arm) return;
        const gripper = this.arm.getObjectByName('Gripper');
        if (!gripper) return;

        const lf = gripper.getObjectByName('LeftFinger');
        const rf = gripper.getObjectByName('RightFinger');

        const targetOpen = grabbing ? 0 : 1;
        this.gripperOpen += (targetOpen - this.gripperOpen) * 0.15;

        if (lf && rf) {
            const open = 0.035, closed = 0.006;
            const x = closed + (open - closed) * this.gripperOpen;
            lf.position.x = -x;
            rf.position.x = x;
        }

        const eff = gripper.getObjectByName('Effector');
        if (eff) {
            const c = grabbing ? 0xff2200 : 0x00ff00;
            eff.material.color.setHex(c);
            eff.material.emissive.setHex(c);
        }
    }

    getEffectorPosition() {
        if (!this.arm) return new THREE.Vector3();
        const eff = this.arm.getObjectByName('Effector');
        if (!eff) return new THREE.Vector3();
        this.scene.updateMatrixWorld(true);
        const pos = new THREE.Vector3();
        eff.getWorldPosition(pos);
        return pos;
    }

    tryGrab() {
        if (!this.grabTarget || this.isHolding) return false;
        const effPos = this.getEffectorPosition();
        const objPos = this.grabTarget.position.clone();
        const dist = effPos.distanceTo(objPos);
        console.log('Grab dist:', dist.toFixed(3));

        if (dist < 1.0) {
            this.isHolding = true;
            this.grabTarget.userData.isGrabbed = true;
            this.grabTarget.material.emissive.setHex(0x004400);
            this.grabTarget.material.color.setHex(0x22ff66);
            return true;
        }
        return false;
    }

    releaseGrab() {
        if (!this.grabTarget || !this.isHolding) return;
        this.isHolding = false;
        this.grabTarget.userData.isGrabbed = false;
        this.grabTarget.material.emissive.setHex(0x440011);
        this.grabTarget.material.color.setHex(0xff2266);
        this.grabTarget.userData.velocity.set(0, 0, 0);
    }

    updateGrabbedObject() {
        if (!this.isHolding || !this.grabTarget) return;
        const effPos = this.getEffectorPosition();
        this.grabTarget.position.lerp(effPos, 0.4);
    }

    animate() {
        requestAnimationFrame(() => this.animate());
        this.updateGrabbedObject();

        // yerçekimi
        if (this.grabTarget && !this.grabTarget.userData.isGrabbed) {
            const obj = this.grabTarget;
            obj.userData.velocity.y -= 0.008;
            obj.position.add(obj.userData.velocity);
            if (obj.position.y < 0.12) {
                obj.position.y = 0.12;
                obj.userData.velocity.y *= -0.3;
                obj.userData.velocity.multiplyScalar(0.9);
            }
        }

        this.renderer.render(this.scene, this.camera);
    }

    onWindowResize() {
        const w = this.container.clientWidth;
        const h = this.container.clientHeight;
        this.camera.aspect = w / h;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(w, h);
    }

    resetAll() {
        this.baseAngle = 0;
        this.shoulderAngle = 0.3;
        this.elbowAngle = -0.5;
        this.wristAngle = 0;
        this.gripperOpen = 1;
        this.isHolding = false;
        this.applyJointAngles();
        if (this.grabTarget) {
            this.grabTarget.position.set(1.2, 0.12, 0.8);
            this.grabTarget.userData.isGrabbed = false;
            this.grabTarget.userData.velocity.set(0, 0, 0);
            this.grabTarget.material.emissive.setHex(0x440011);
            this.grabTarget.material.color.setHex(0xff2266);
        }
    }
}
