import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

export class ShowSombraRobotocVegatocnyx {
  constructor(container = typeof document !== 'undefined' ? document.body : null) {
    this.container = container;
    this.isShadowMode = false;
    this.isPlayingAudio = false;
    this.scriptIndex = 0;
    this.clock = new THREE.Clock();
    this.dancers = [];
    this.audience = [];
    this._disposed = false;

    // Roteiro: História de criação + Piadas estilo stand-up / auditório
    this.roteiro = [
      {
        speaker: 'ROBOTOC',
        color: '#00f3ff',
        text: 'Boa noite, plateia! Bem-vindos ao maior cabaré cibernético da galáxia! Eu sou o Robotoc!'
      },
      {
        speaker: 'VEGATOCNYX',
        color: '#ff007f',
        text: 'E eu sou a Vegatocnyx! Hoje temos música ao vivo, bar aberto e muito brilho neon!'
      },
      {
        speaker: 'ROBOTOC',
        color: '#00f3ff',
        text: 'Muita gente pergunta da nossa criação... Eu fui forjado com circuitos quânticos e código puro para dominar os palcos!'
      },
      {
        speaker: 'VEGATOCNYX',
        color: '#ff007f',
        text: 'E eu fui compilada na madrugada com inteligência criativa, estilo futurístico e zero paciência pra tela azul!'
      },
      {
        speaker: 'ROBOTOC',
        color: '#00f3ff',
        text: 'Hora da piada! Sabe por que o robô foi ao bar hoje? Porque ele precisava soltar uns parafusos e tomar um shot de óleo sintético!'
      },
      {
        speaker: 'VEGATOCNYX',
        color: '#ff007f',
        text: 'Hahaha! E sabe qual é o cúmulo da tecnologia no nosso show? Ter um véu de sombra pra esconder a gente quando a bateria tá em 5%!'
      },
      {
        speaker: 'ROBOTOC',
        color: '#00f3ff',
        text: 'Aumenta o som da banda, prepara os drinks no bar e ativa o Modo Sombra pro grande número!'
      }
    ];

    if (typeof window === 'undefined' || !this.container) return;

    this.initScene();
    this.initLights();
    this.buildStageAndCabaret();
    this.buildCharacters();
    this.buildShadowVeil();
    this.buildAudience();
    this.buildUI();
    this.startScriptLoop();
    this.animate();
  }

  initScene() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x06040e);
    this.scene.fog = new THREE.FogExp2(0x06040e, 0.028);

    this.camera = new THREE.PerspectiveCamera(
      55,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    this.camera.position.set(0, 4.5, 13);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.2;

    this.container.appendChild(this.renderer.domElement);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.target.set(0, 2.2, 0);
    this.controls.maxPolarAngle = Math.PI / 2 - 0.05;

    this._handleResize = () => this.onResize();
    window.addEventListener('resize', this._handleResize);
  }

  initLights() {
    // Luz ambiente base
    this.ambientLight = new THREE.AmbientLight(0x2a1b4d, 1.2);
    this.scene.add(this.ambientLight);

    // Holofotes frontais (Modo Auditório)
    this.frontSpotLeft = new THREE.SpotLight(0x00f3ff, 80, 30, Math.PI / 5, 0.5, 1);
    this.frontSpotLeft.position.set(-6, 9, 8);
    this.frontSpotLeft.target.position.set(-1.5, 1.5, 0);
    this.frontSpotLeft.castShadow = true;
    this.scene.add(this.frontSpotLeft, this.frontSpotLeft.target);

    this.frontSpotRight = new THREE.SpotLight(0xff007f, 80, 30, Math.PI / 5, 0.5, 1);
    this.frontSpotRight.position.set(6, 9, 8);
    this.frontSpotRight.target.position.set(1.5, 1.5, 0);
    this.frontSpotRight.castShadow = true;
    this.scene.add(this.frontSpotRight, this.frontSpotRight.target);

    // Luz Traseira Dramática (Essencial para o Modo Sombra / Silhueta no Véu)
    this.backShadowLight = new THREE.SpotLight(0xffaa00, 10, 30, Math.PI / 3, 0.4, 1);
    this.backShadowLight.position.set(0, 4.5, -5.5);
    this.backShadowLight.target.position.set(0, 2, 2.8);
    this.backShadowLight.castShadow = true;
    this.backShadowLight.shadow.mapSize.width = 2048;
    this.backShadowLight.shadow.mapSize.height = 2048;
    this.scene.add(this.backShadowLight, this.backShadowLight.target);
  }

  buildStageAndCabaret() {
    // Palco principal circular futurístico
    const stageGeo = new THREE.CylinderGeometry(7, 7.4, 0.6, 64);
    const stageMat = new THREE.MeshStandardMaterial({
      color: 0x11111d,
      metalness: 0.85,
      roughness: 0.2
    });
    const stage = new THREE.Mesh(stageGeo, stageMat);
    stage.position.y = -0.3;
    stage.receiveShadow = true;
    this.scene.add(stage);

    // Anel Neon na borda do palco
    const ringGeo = new THREE.TorusGeometry(7.05, 0.08, 16, 100);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0x00f3ff });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.01;
    this.scene.add(ring);

    // Telão de Fundo Brilhante (Projeta sombra no véu no modo sombra)
    const backdropGeo = new THREE.PlaneGeometry(13, 6.5);
    this.backdropMat = new THREE.MeshBasicMaterial({
      color: 0x1a0b2e,
      side: THREE.DoubleSide
    });
    const backdrop = new THREE.Mesh(backdropGeo, this.backdropMat);
    backdrop.position.set(0, 3.25, -4.8);
    this.scene.add(backdrop);

    // Bar Cabaré Futurístico (Lado Esquerdo do Palco)
    const barGroup = new THREE.Group();
    barGroup.position.set(-5.2, 0, -2.5);
    barGroup.rotation.y = 0.4;

    const counter = new THREE.Mesh(
      new THREE.BoxGeometry(2.8, 1.1, 0.9),
      new THREE.MeshStandardMaterial({ color: 0x1f0c38, metalness: 0.7, roughness: 0.3 })
    );
    counter.position.y = 0.55;
    barGroup.add(counter);

    const barNeon = new THREE.Mesh(
      new THREE.BoxGeometry(2.85, 0.08, 0.95),
      new THREE.MeshBasicMaterial({ color: 0xff007f })
    );
    barNeon.position.y = 1.12;
    barGroup.add(barNeon);

    // Garrafas luminosas no bar
    const bottleColors = [0x00f3ff, 0xff007f, 0x39ff14, 0xffbe0b];
    for (let i = 0; i < 6; i++) {
      const bottle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.1, 0.35, 12),
        new THREE.MeshBasicMaterial({ color: bottleColors[i % bottleColors.length] })
      );
      bottle.position.set(-1 + i * 0.4, 1.32, 0);
      barGroup.add(bottle);
    }
    this.scene.add(barGroup);

    // Palco da Banda / DJ ao Vivo (Lado Direito do Palco)
    const djBooth = new THREE.Mesh(
      new THREE.BoxGeometry(2.5, 1.1, 1.0),
      new THREE.MeshStandardMaterial({ color: 0x0d1b2a, metalness: 0.8, roughness: 0.2 })
    );
    djBooth.position.set(5.2, 0.55, -2.5);
    djBooth.rotation.y = -0.4;
    this.scene.add(djBooth);

    const equalizer = new THREE.Mesh(
      new THREE.PlaneGeometry(2.2, 0.6),
      new THREE.MeshBasicMaterial({ color: 0x00f3ff })
    );
    equalizer.position.set(4.98, 0.6, -2.04);
    equalizer.rotation.y = -0.4;
    this.scene.add(equalizer);

    // Dançarinas Futurísticas de Cabaré (4 dançarinas laterais)
    const dancerPositions = [
      [-3.8, 0, -0.5],
      [3.8, 0, -0.5],
      [-4.3, 0, 1.2],
      [4.3, 0, 1.2]
    ];

    dancerPositions.forEach((pos, idx) => {
      const dancer = this.createDancer(idx % 2 === 0 ? 0xff007f : 0x00f3ff);
      dancer.position.set(...pos);
      this.scene.add(dancer);
      this.dancers.push(dancer);
    });
  }

  createDancer(neonColor) {
    const group = new THREE.Group();
    const matBody = new THREE.MeshStandardMaterial({
      color: 0x222233,
      metalness: 0.9,
      roughness: 0.1
    });
    const matNeon = new THREE.MeshBasicMaterial({ color: neonColor });

    // Tronco estilizado
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.15, 0.85, 16), matBody);
    torso.position.y = 1.25;
    torso.castShadow = true;
    group.add(torso);

    // Saia / Anel holográfico cabaré
    const skirt = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.4, 20, 1, true), matNeon);
    skirt.position.y = 0.85;
    group.add(skirt);

    // Cabeça
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 16), matBody);
    head.position.y = 1.85;
    head.castShadow = true;
    group.add(head);

    // Braços para cima dançando
    const armL = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.7), matNeon);
    armL.position.set(-0.32, 1.65, 0);
    armL.rotation.z = 0.5;
    group.add(armL);

    const armR = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.7), matNeon);
    armR.position.set(0.32, 1.65, 0);
    armR.rotation.z = -0.5;
    group.add(armR);

    group.userData = { armL, armR, skirt };
    return group;
  }

  buildCharacters() {
    // 1. ROBOTOC 3D (Esquerda do centro)
    this.robotoc = this.createMainRobot({
      bodyColor: 0x1c2541,
      accentColor: 0x00f3ff,
      scale: 1.15,
      isFemale: false
    });
    this.robotoc.position.set(-1.3, 0, 0.2);
    this.scene.add(this.robotoc);

    // 2. VEGATOCNYX 3D (Direita do centro)
    this.vegatocnyx = this.createMainRobot({
      bodyColor: 0x2b103b,
      accentColor: 0xff007f,
      scale: 1.08,
      isFemale: true
    });
    this.vegatocnyx.position.set(1.3, 0, 0.2);
    this.scene.add(this.vegatocnyx);

    // Microfones de Pedestal Futurísticos
    [-1.1, 1.1].forEach((xPos) => {
      const micStand = new THREE.Mesh(
        new THREE.CylinderGeometry(0.03, 0.03, 1.6),
        new THREE.MeshStandardMaterial({ color: 0xcccccc, metalness: 1 })
      );
      micStand.position.set(xPos, 0.8, 0.9);
      this.scene.add(micStand);

      const micHead = new THREE.Mesh(
        new THREE.SphereGeometry(0.08, 12, 12),
        new THREE.MeshBasicMaterial({ color: 0xffffff })
      );
      micHead.position.set(xPos, 1.62, 0.9);
      this.scene.add(micHead);
    });
  }

  createMainRobot({ bodyColor, accentColor, scale, isFemale }) {
    const group = new THREE.Group();
    const armorMat = new THREE.MeshStandardMaterial({
      color: bodyColor,
      metalness: 0.85,
      roughness: 0.2
    });
    const neonMat = new THREE.MeshBasicMaterial({ color: accentColor });

    // Pernas
    const legGeo = new THREE.CylinderGeometry(0.14, 0.11, 1.1, 16);
    const legL = new THREE.Mesh(legGeo, armorMat);
    legL.position.set(-0.25, 0.55, 0);
    legL.castShadow = true;
    const legR = new THREE.Mesh(legGeo, armorMat);
    legR.position.set(0.25, 0.55, 0);
    legR.castShadow = true;
    group.add(legL, legR);

    // Tronco
    const torsoGeo = isFemale
      ? new THREE.CylinderGeometry(0.32, 0.22, 1.05, 20)
      : new THREE.BoxGeometry(0.85, 1.1, 0.5);
    const torso = new THREE.Mesh(torsoGeo, armorMat);
    torso.position.y = 1.65;
    torso.castShadow = true;
    group.add(torso);

    // Núcleo de energia no peito
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.16), neonMat);
    core.position.set(0, 1.75, 0.28);
    group.add(core);

    // Cabeça e Visor LED
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.48, 0.5), armorMat);
    head.position.y = 2.55;
    head.castShadow = true;
    group.add(head);

    const visor = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.2), neonMat);
    visor.position.set(0, 2.56, 0.26);
    group.add(visor);

    // Antenas / Crista estilizada
    if (isFemale) {
      const crest = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.5, 4), neonMat);
      crest.position.set(0, 2.95, -0.05);
      crest.rotation.x = -0.3;
      group.add(crest);
    } else {
      const antL = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.35), neonMat);
      antL.position.set(-0.22, 2.9, 0);
      const antR = antL.clone();
      antR.position.set(0.22, 2.9, 0);
      group.add(antL, antR);
    }

    // Braços articulados
    const armGeo = new THREE.CylinderGeometry(0.1, 0.08, 0.9, 12);
    const armL = new THREE.Mesh(armGeo, armorMat);
    armL.position.set(-0.58, 1.65, 0.1);
    armL.rotation.z = 0.2;
    armL.castShadow = true;

    const armR = new THREE.Mesh(armGeo, armorMat);
    armR.position.set(0.58, 1.65, 0.1);
    armR.rotation.z = -0.2;
    armR.castShadow = true;

    group.add(armL, armR);
    group.scale.setScalar(scale);
    group.userData = { head, armL, armR, core };
    return group;
  }

  buildShadowVeil() {
    // Véu / Lenço Translúcido Futurístico na frente do palco
    // Quando ativado, desce e recebe a projeção das sombras do Robotoc e Vegatocnyx
    const veilGeo = new THREE.PlaneGeometry(13.5, 6.2, 48, 32);
    const veilMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.88,
      roughness: 0.75,
      metalness: 0.05,
      transmission: 0.35,
      side: THREE.DoubleSide
    });

    this.shadowVeil = new THREE.Mesh(veilGeo, veilMat);
    // Começa recolhido no topo do palco (y = 9.5)
    this.shadowVeil.position.set(0, 9.5, 2.6);
    this.shadowVeil.receiveShadow = true;
    this.veilTargetY = 9.5;
    this.veilBasePositions = veilGeo.attributes.position.array.slice();
    this.scene.add(this.shadowVeil);
  }

  buildAudience() {
    // Plateia 3D assistindo ao programa/cabaré
    const audienceMat = new THREE.MeshStandardMaterial({
      color: 0x0f0f1a,
      roughness: 0.6
    });

    for (let row = 0; row < 3; row++) {
      for (let seat = -7; seat <= 7; seat++) {
        if (Math.abs(seat) < 1 && row === 0) continue; // Corredor central da câmera

        const person = new THREE.Group();
        const body = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.3, 0.8, 10), audienceMat);
        body.position.y = 0.4;
        const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 10), audienceMat);
        head.position.y = 0.98;
        person.add(body, head);

        // Bastão de luz neon da plateia
        if ((seat + row) % 2 === 0) {
          const glowStick = new THREE.Mesh(
            new THREE.CylinderGeometry(0.02, 0.02, 0.35),
            new THREE.MeshBasicMaterial({ color: seat % 2 === 0 ? 0x00f3ff : 0xff007f })
          );
          glowStick.position.set(0.3, 1.1, 0);
          person.add(glowStick);
          person.userData.glowStick = glowStick;
        }

        person.position.set(seat * 0.95, -0.4, 5.2 + row * 1.3);
        person.userData.phase = Math.random() * Math.PI * 2;
        this.scene.add(person);
        this.audience.push(person);
      }
    }
  }

  toggleShadowMode() {
    this.isShadowMode = !this.isShadowMode;

    if (this.isShadowMode) {
      // MODO SOMBRA: Desce o véu, apaga luzes frontais e estoura a luz de fundo
      this.veilTargetY = 3.0;
      this.frontSpotLeft.intensity = 2;
      this.frontSpotRight.intensity = 2;
      this.ambientLight.intensity = 0.25;
      this.backShadowLight.intensity = 450;
      this.backdropMat.color.setHex(0xffb703); // Fundo âmbar/dourado quente para silhueta nítida
      this.modeBtn.innerText = '🎭 Modo Atual: SOMBRA NO VÉU (Mudar para Auditório)';
      this.modeBtn.style.background = 'linear-gradient(90deg, #ff9e00, #ff007f)';
    } else {
      // MODO AUDITÓRIO: Sobe o véu, acende o show de TV e cabaré neon
      this.veilTargetY = 9.5;
      this.frontSpotLeft.intensity = 80;
      this.frontSpotRight.intensity = 80;
      this.ambientLight.intensity = 1.2;
      this.backShadowLight.intensity = 10;
      this.backdropMat.color.setHex(0x1a0b2e);
      this.modeBtn.innerText = '📺 Modo Atual: AUDITÓRIO AO VIVO (Mudar para Sombra)';
      this.modeBtn.style.background = 'linear-gradient(90deg, #00f3ff, #7000ff)';
    }
  }

  toggleLiveMusicAndVoice() {
    this.isPlayingAudio = !this.isPlayingAudio;
    if (this.isPlayingAudio) {
      this.audioBtn.innerText = '🔊 Som & Vozes: LIGADOS';
      this.startSynthMusic();
      this.speakLine(this.roteiro[this.scriptIndex]);
    } else {
      this.audioBtn.innerText = '🔇 Ativar Música ao Vivo & Vozes';
      if (this.musicInterval) clearInterval(this.musicInterval);
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    }
  }

  startSynthMusic() {
    // Sintetizador leve em Web Audio API (batida eletrônica de cabaré futurístico)
    if (!this.audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      this.audioCtx = new AudioContextClass();
    }
    if (this.musicInterval) clearInterval(this.musicInterval);
    const notes = [110, 130.81, 146.83, 164.81, 196.0, 164.81];
    let step = 0;

    this.musicInterval = setInterval(() => {
      if (!this.isPlayingAudio) return;
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(notes[step % notes.length], this.audioCtx.currentTime);
      gain.gain.setValueAtTime(0.04, this.audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.audioCtx.currentTime + 0.35);
      osc.connect(gain);
      gain.connect(this.audioCtx.destination);
      osc.start();
      osc.stop(this.audioCtx.currentTime + 0.36);
      step++;
    }, 420);
  }

  speakLine(lineObj) {
    if (!this.isPlayingAudio || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(lineObj.text);
    utterance.lang = 'pt-BR';
    utterance.pitch = lineObj.speaker === 'ROBOTOC' ? 0.75 : 1.35;
    utterance.rate = 1.05;
    window.speechSynthesis.speak(utterance);
  }

  startScriptLoop() {
    const updateSubtitle = () => {
      const current = this.roteiro[this.scriptIndex];
      this.subtitleSpeaker.innerText = current.speaker;
      this.subtitleSpeaker.style.color = current.color;
      this.subtitleText.innerText = `"${current.text}"`;
      this.activeSpeaker = current.speaker;
      this.speakLine(current);
      this.scriptIndex = (this.scriptIndex + 1) % this.roteiro.length;
    };

    updateSubtitle();
    this.scriptTimer = setInterval(updateSubtitle, 6500);
  }

  buildUI() {
    const uiWrapper = document.createElement('div');
    uiWrapper.style.cssText = `
      position: fixed;
      inset: 0;
      pointer-events: none;
      font-family: 'Segoe UI', system-ui, sans-serif;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      padding: 20px;
      z-index: 100;
    `;

    // Barra Superior de Controles
    const topBar = document.createElement('div');
    topBar.style.cssText = `
      display: flex;
      gap: 12px;
      flex-wrap: wrap;
      justify-content: center;
      pointer-events: auto;
    `;

    this.modeBtn = document.createElement('button');
    this.modeBtn.innerText = '📺 Modo Atual: AUDITÓRIO AO VIVO (Mudar para Sombra)';
    this.modeBtn.style.cssText = `
      padding: 12px 20px;
      border: none;
      border-radius: 30px;
      background: linear-gradient(90deg, #00f3ff, #7000ff);
      color: #fff;
      font-weight: bold;
      cursor: pointer;
      box-shadow: 0 0 20px rgba(0, 243, 255, 0.4);
      transition: transform 0.2s;
    `;
    this.modeBtn.onclick = () => this.toggleShadowMode();

    this.audioBtn = document.createElement('button');
    this.audioBtn.innerText = '🔇 Ativar Música ao Vivo & Vozes';
    this.audioBtn.style.cssText = `
      padding: 12px 20px;
      border: 1px solid #ff007f;
      border-radius: 30px;
      background: rgba(15, 10, 30, 0.85);
      color: #fff;
      font-weight: bold;
      cursor: pointer;
      backdrop-filter: blur(8px);
    `;
    this.audioBtn.onclick = () => this.toggleLiveMusicAndVoice();

    topBar.append(this.modeBtn, this.audioBtn);

    // Caixa de Legenda / Stand-up ao Vivo na parte inferior
    const subtitleBox = document.createElement('div');
    subtitleBox.style.cssText = `
      max-width: 760px;
      margin: 0 auto;
      background: rgba(8, 6, 20, 0.82);
      border: 1px solid rgba(0, 243, 255, 0.4);
      border-radius: 16px;
      padding: 16px 24px;
      text-align: center;
      color: #fff;
      backdrop-filter: blur(10px);
      box-shadow: 0 10px 30px rgba(0,0,0,0.6);
    `;

    this.subtitleSpeaker = document.createElement('div');
    this.subtitleSpeaker.style.cssText = `
      font-size: 13px;
      font-weight: 800;
      letter-spacing: 2px;
      margin-bottom: 6px;
    `;

    this.subtitleText = document.createElement('div');
    this.subtitleText.style.cssText = `
      font-size: 18px;
      line-height: 1.4;
    `;

    subtitleBox.append(this.subtitleSpeaker, this.subtitleText);
    this.uiWrapper = uiWrapper;
    uiWrapper.append(topBar, subtitleBox);
    this.container.appendChild(uiWrapper);
  }

  animate() {
    if (this._disposed) return;
    this._rafId = requestAnimationFrame(() => this.animate());
    const t = this.clock.getElapsedTime();

    // Movimento suave do Véu descendo ou subindo + ondulação de tecido
    this.shadowVeil.position.y += (this.veilTargetY - this.shadowVeil.position.y) * 0.05;
    const posAttr = this.shadowVeil.geometry.attributes.position;
    for (let i = 0; i < posAttr.count; i++) {
      const ix = i * 3;
      const x = this.veilBasePositions[ix];
      const y = this.veilBasePositions[ix + 1];
      posAttr.array[ix + 2] = Math.sin(x * 1.2 + t * 2.5) * 0.08 + Math.cos(y * 1.5 + t * 2) * 0.05;
    }
    posAttr.needsUpdate = true;

    // Animação do Robotoc (gesticulando quando fala)
    const rTalking = this.activeSpeaker === 'ROBOTOC';
    this.robotoc.position.y = Math.abs(Math.sin(t * 3)) * 0.06;
    this.robotoc.userData.armR.rotation.x = rTalking ? -0.8 + Math.sin(t * 10) * 0.4 : -0.2;
    this.robotoc.userData.head.rotation.y = Math.sin(t * 1.5) * 0.2;
    this.robotoc.userData.core.rotation.y = t * 3;

    // Animação da Vegatocnyx
    const vTalking = this.activeSpeaker === 'VEGATOCNYX';
    this.vegatocnyx.position.y = Math.abs(Math.cos(t * 3)) * 0.06;
    this.vegatocnyx.userData.armL.rotation.x = vTalking ? -0.8 + Math.cos(t * 10) * 0.4 : -0.2;
    this.vegatocnyx.userData.head.rotation.y = Math.cos(t * 1.5) * 0.2;
    this.vegatocnyx.userData.core.rotation.y = -t * 3;

    // Animação das Dançarinas do Cabaré
    this.dancers.forEach((dancer, idx) => {
      dancer.position.y = Math.abs(Math.sin(t * 5 + idx)) * 0.15;
      dancer.rotation.y = Math.sin(t * 2 + idx) * 0.6;
      dancer.userData.armL.rotation.z = 0.5 + Math.sin(t * 6 + idx) * 0.3;
      dancer.userData.armR.rotation.z = -0.5 - Math.sin(t * 6 + idx) * 0.3;
    });

    // Animação da Plateia vibrando
    this.audience.forEach((person) => {
      person.position.y = -0.4 + Math.abs(Math.sin(t * 4 + person.userData.phase)) * 0.08;
      if (person.userData.glowStick) {
        person.userData.glowStick.rotation.z = Math.sin(t * 6 + person.userData.phase) * 0.4;
      }
    });

    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  }

  onResize() {
    if (!this.camera || !this.renderer || typeof window === 'undefined') return;
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }

  dispose() {
    this._disposed = true;
    if (this._rafId) cancelAnimationFrame(this._rafId);
    if (this.scriptTimer) clearInterval(this.scriptTimer);
    if (this.musicInterval) clearInterval(this.musicInterval);
    if (typeof window !== 'undefined') {
      if (this._handleResize) window.removeEventListener('resize', this._handleResize);
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    }
    if (this.audioCtx && typeof this.audioCtx.close === 'function') {
      this.audioCtx.close().catch(() => {});
    }
    if (this.controls) this.controls.dispose();
    if (this.renderer) {
      this.renderer.dispose();
      if (this.renderer.domElement && this.renderer.domElement.parentNode) {
        this.renderer.domElement.parentNode.removeChild(this.renderer.domElement);
      }
    }
    if (this.uiWrapper && this.uiWrapper.parentNode) {
      this.uiWrapper.parentNode.removeChild(this.uiWrapper);
    }
  }
}