import React, { useEffect, useRef, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import * as THREE from 'three';

const MODOS_TRANSDUTOR = {
  piezo: {
    id: 'piezo',
    categoria: 'FÍSICA → ELÉTRICA',
    nome: 'Transdutor Piezo-Cinético 3D',
    entradaLabel: 'Pressão & Vibração Mecânica (N/m²)',
    saidaLabel: 'Pulso Elétrico de Alta Tensão (V)',
    formula: 'Q = d₃₃ · F  |  V_out = G · sin(2πft + φ)',
    corEntrada: '#f59e0b',
    corSaida: '#00f0ff',
    eficiencia: 0.94,
    formaOndaEntrada: 'senoide',
    formaOndaSaida: 'pulso',
    descricao:
      'Converte deformação mecânica e ondas acústicas de alta pressão diretamente em descarga elétrica modulada.'
  },
  termo: {
    id: 'termo',
    categoria: 'FÍSICA → FÍSICA / ELÉTRICA',
    nome: 'Conversor Termo-Quântico (Seebeck/Peltier)',
    entradaLabel: 'Gradiente Térmico ΔT (Kelvin)',
    saidaLabel: 'Corrente Contínua Estabilizada (A)',
    formula: 'V = α · (T_quente − T_fria)',
    corEntrada: '#f43f5e',
    corSaida: '#38bdf8',
    eficiencia: 0.89,
    formaOndaEntrada: 'termica',
    formaOndaSaida: 'continua',
    descricao:
      'Transforma diferenciais extremos de calor em fluxo elétrico contínuo ou reverte o ciclo para resfriamento criogênico.'
  },
  opto: {
    id: 'opto',
    categoria: 'FÍSICA ↔ ELETRÔNICA',
    nome: 'Matriz Optoeletrônica & Fotônica',
    entradaLabel: 'Fluxo de Fótons / Laser (lm)',
    saidaLabel: 'Sinal Digital PWM Modulado (Hz)',
    formula: 'I_ph = η · (q · P_opt) / (h · ν)',
    corEntrada: '#a855f7',
    corSaida: '#22c55e',
    eficiencia: 0.97,
    formaOndaEntrada: 'senoide',
    formaOndaSaida: 'quadrada',
    descricao:
      'Converte feixes luminosos em sinais digitais de alta velocidade e reconverte dados eletrônicos em pulsos fotônicos.'
  },
  eletromag: {
    id: 'eletromag',
    categoria: 'ELETRÔNICA → SINAL ALTERADO',
    nome: 'Sintetizador Eletromagnético Inversor',
    entradaLabel: 'Sinal Analógico Primário (AC)',
    saidaLabel: 'Onda Dente-de-Serra / Fase Invertida',
    formula: 'ε = −N · (dΦ_B / dt) · K_eletrônico',
    corEntrada: '#ec4899',
    corSaida: '#00f0ff',
    eficiencia: 0.96,
    formaOndaEntrada: 'senoide',
    formaOndaSaida: 'serra',
    descricao:
      'Circuito eletrônico avançado que altera completamente a topologia, frequência e fase do sinal de entrada.'
  },
  acustico: {
    id: 'acustico',
    categoria: 'ACÚSTICA ↔ ELÉTRICA',
    nome: 'Transdutor Acústico-Ultrassônico 3D',
    entradaLabel: 'Pressão Acústica & Ultrassom (Pa / kHz)',
    saidaLabel: 'Sinal Elétrico Modulado em Amplitude',
    formula: 'V_ac = S_p · P_rms · cos(ωt + φ)',
    corEntrada: '#2dd4bf',
    corSaida: '#38bdf8',
    eficiencia: 0.91,
    formaOndaEntrada: 'acustica',
    formaOndaSaida: 'pulso',
    descricao:
      'Capta ondas sonoras e feixes ultrassônicos transformando-os em sinais elétricos precisos ou vice-versa.'
  },
  magnetico: {
    id: 'magnetico',
    categoria: 'MAGNÉTICA ↔ ELÉTRICA',
    nome: 'Conversor Magneto-Indutivo (Fluxo B)',
    entradaLabel: 'Densidade de Fluxo Magnético (mT)',
    saidaLabel: 'Corrente Induzida & Campo Modulado',
    formula: 'V_ind = −dΨ_m / dt  |  Ψ_m = B · A · cos(θ)',
    corEntrada: '#818cf8',
    corSaida: '#00f0ff',
    eficiencia: 0.95,
    formaOndaEntrada: 'magnetica',
    formaOndaSaida: 'serra',
    descricao:
      'Converte variações de campo magnético em corrente elétrica condicionada ou reverte o fluxo para gerar campos pulsados.'
  },
  plasma: {
    id: 'plasma',
    categoria: 'PLASMA → PULSO ELETRÔNICO',
    nome: 'Núcleo Transdutor de Plasma Ionizado',
    entradaLabel: 'Densidade de Ionização & Descarga (eV)',
    saidaLabel: 'Pulso de Alta Frequência & Harmônicos',
    formula: 'ω_p = √(n_e · e² / (ε₀ · m_e))',
    corEntrada: '#f97316',
    corSaida: '#e879f9',
    eficiencia: 0.93,
    formaOndaEntrada: 'plasma',
    formaOndaSaida: 'quadrada',
    descricao:
      'Extrai energia de um canal de plasma confinado e converte oscilações de carga em sinais eletrônicos de alta frequência.'
  }
};

/**
 * Fábrica reutilizável para incorporar o Transdutor 3D dentro de outras cenas Three.js
 * (como o pages/index.js).
 */
export function criarMapaTransdutor(opcoes = {}) {
  const modo = MODOS_TRANSDUTOR[opcoes.modoId] || MODOS_TRANSDUTOR.piezo;
  const grupo = new THREE.Group();
  grupo.name = 'MapaTransdutor3D';

  const cristal = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.2, 1),
    new THREE.MeshPhysicalMaterial({
      color: modo.corSaida,
      emissive: modo.corEntrada,
      emissiveIntensity: 0.35,
      roughness: 0.2,
      metalness: 0.8,
      transparent: true,
      opacity: 0.9
    })
  );

  const anel1 = new THREE.Mesh(
    new THREE.TorusGeometry(1.85, 0.06, 16, 48),
    new THREE.MeshBasicMaterial({ color: modo.corSaida })
  );

  const anel2 = new THREE.Mesh(
    new THREE.TorusGeometry(2.25, 0.045, 16, 48),
    new THREE.MeshBasicMaterial({ color: modo.corEntrada })
  );
  anel2.rotation.x = Math.PI / 3;

  grupo.add(cristal, anel1, anel2);

  if (opcoes.posicao) {
    grupo.position.set(...opcoes.posicao);
  }
  if (opcoes.escala) {
    grupo.scale.setScalar(opcoes.escala);
  }

  const update = (tempo = 0, vel = 0.015) => {
    cristal.rotation.y += vel;
    cristal.rotation.x += vel * 0.6;
    anel1.rotation.x += vel * 1.4;
    anel1.rotation.y += vel * 0.8;
    anel2.rotation.y -= vel * 1.2;
    const pulso = 1 + Math.sin(tempo * 3) * 0.05;
    cristal.scale.setScalar(pulso);
  };

  const dispose = () => {
    grupo.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        if (Array.isArray(obj.material)) {
          obj.material.forEach((m) => m.dispose());
        } else {
          obj.material.dispose();
        }
      }
    });
  };

  return { grupo, group: grupo, update, dispose };
}

export default function MapaTransdutor3DPage() {
  const mountRef = useRef(null);
  const oscCanvasRef = useRef(null);

  const [modoId, setModoId] = useState('piezo');
  const [robotName, setRobotName] = useState('Robotoc');
  const [intensidadeEntrada, setIntensidadeEntrada] = useState(72);
  const [frequenciaHz, setFrequenciaHz] = useState(4.5);
  const [ganhoEletronico, setGanhoEletronico] = useState(1.4);
  const [inverterFase, setInverterFase] = useState(false);
  const [modoReverso, setModoReverso] = useState(false);

  const modoAtual = MODOS_TRANSDUTOR[modoId] || MODOS_TRANSDUTOR.piezo;

  const paramsRef = useRef({
    modoAtual,
    intensidadeEntrada,
    frequenciaHz,
    ganhoEletronico,
    inverterFase,
    modoReverso
  });

  useEffect(() => {
    paramsRef.current = {
      modoAtual,
      intensidadeEntrada,
      frequenciaHz,
      ganhoEletronico,
      inverterFase,
      modoReverso
    };
  }, [modoAtual, intensidadeEntrada, frequenciaHz, ganhoEletronico, inverterFase, modoReverso]);

  useEffect(() => {
    let ativo = true;
    let unsub = null;

    import('../components/nomerobos3d')
      .then((mod) => {
        if (!ativo) return;
        const manager = mod?.roboChestNameManager;
        const atual = manager?.getName?.();
        if (atual) setRobotName(atual);
        unsub = manager?.onNameChange?.((nome) => {
          if (ativo && nome) setRobotName(nome);
        });
      })
      .catch(() => {});

    return () => {
      ativo = false;
      if (typeof unsub === 'function') unsub();
    };
  }, []);

  const alternarRobo = (nome) => {
    setRobotName(nome);
    import('../components/nomerobos3d')
      .then((mod) => {
        mod?.roboChestNameManager?.setName?.(nome);
      })
      .catch(() => {});
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return undefined;

    const getSize = () => ({
      w: container.clientWidth || window.innerWidth || 1200,
      h: container.clientHeight || 560
    });

    const { w, h } = getSize();

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#020617');
    scene.fog = new THREE.FogExp2('#020617', 0.032);

    const camera = new THREE.PerspectiveCamera(46, w / h, 0.1, 200);
    camera.position.set(0, 4.8, 13.5);
    camera.lookAt(0, 0.4, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const ambient = new THREE.AmbientLight(0x94a3b8, 1.3);
    scene.add(ambient);

    const lightEntrada = new THREE.PointLight('#f59e0b', 4.5, 25);
    lightEntrada.position.set(-6, 3, 4);
    scene.add(lightEntrada);

    const lightSaida = new THREE.PointLight('#00f0ff', 4.5, 25);
    lightSaida.position.set(6, 3, 4);
    scene.add(lightSaida);

    const grid = new THREE.GridHelper(32, 40, 0x0284c7, 0x0f172a);
    grid.position.y = -2.6;
    scene.add(grid);

    const emissorGroup = new THREE.Group();
    emissorGroup.position.set(-5.2, 0.4, 0);
    const emissorCore = new THREE.Mesh(
      new THREE.OctahedronGeometry(1.15, 1),
      new THREE.MeshStandardMaterial({
        color: '#f59e0b',
        emissive: '#f59e0b',
        emissiveIntensity: 0.5,
        wireframe: true
      })
    );
    const emissorRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.55, 0.06, 16, 48),
      new THREE.MeshBasicMaterial({ color: '#f59e0b' })
    );
    emissorRing.rotation.y = Math.PI / 2;
    emissorGroup.add(emissorCore, emissorRing);
    scene.add(emissorGroup);

    const nucleoGroup = new THREE.Group();
    nucleoGroup.position.set(0, 0.4, 0);

    const cristalCentral = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.35, 1),
      new THREE.MeshPhysicalMaterial({
        color: '#38bdf8',
        emissive: '#0284c7',
        emissiveIntensity: 0.45,
        roughness: 0.15,
        metalness: 0.85,
        transparent: true,
        opacity: 0.85
      })
    );
    nucleoGroup.add(cristalCentral);

    const anelExterno1 = new THREE.Mesh(
      new THREE.TorusGeometry(2.2, 0.07, 16, 64),
      new THREE.MeshBasicMaterial({ color: '#00f0ff' })
    );
    const anelExterno2 = new THREE.Mesh(
      new THREE.TorusGeometry(2.65, 0.05, 16, 64),
      new THREE.MeshBasicMaterial({ color: '#ec4899' })
    );
    anelExterno2.rotation.x = Math.PI / 3;
    nucleoGroup.add(anelExterno1, anelExterno2);
    scene.add(nucleoGroup);

    const receptorGroup = new THREE.Group();
    receptorGroup.position.set(5.2, 0.4, 0);
    const receptorCore = new THREE.Mesh(
      new THREE.DodecahedronGeometry(1.15, 0),
      new THREE.MeshStandardMaterial({
        color: '#00f0ff',
        emissive: '#00f0ff',
        emissiveIntensity: 0.55,
        wireframe: true
      })
    );
    const receptorRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.55, 0.06, 16, 48),
      new THREE.MeshBasicMaterial({ color: '#00f0ff' })
    );
    receptorRing.rotation.y = Math.PI / 2;
    receptorGroup.add(receptorCore, receptorRing);
    scene.add(receptorGroup);

    const tuboEsquerda = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.12, 4.2, 16),
      new THREE.MeshBasicMaterial({ color: '#334155', transparent: true, opacity: 0.55 })
    );
    tuboEsquerda.rotation.z = Math.PI / 2;
    tuboEsquerda.position.set(-2.6, 0.4, 0);
    scene.add(tuboEsquerda);

    const tuboDireita = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.12, 4.2, 16),
      new THREE.MeshBasicMaterial({ color: '#334155', transparent: true, opacity: 0.55 })
    );
    tuboDireita.rotation.z = Math.PI / 2;
    tuboDireita.position.set(2.6, 0.4, 0);
    scene.add(tuboDireita);

    const numParticulas = 48;
    const particulas = [];
    const partGeo = new THREE.SphereGeometry(0.11, 10, 10);

    for (let i = 0; i < numParticulas; i += 1) {
      const mat = new THREE.MeshBasicMaterial({ color: '#00f0ff' });
      const mesh = new THREE.Mesh(partGeo, mat);
      scene.add(mesh);
      particulas.push({
        mesh,
        offset: i / numParticulas,
        raioOrbita: 0.15 + (i % 5) * 0.07,
        angulo: (i * Math.PI * 2) / 7
      });
    }

    let isDragging = false;
    let prevX = 0;
    let camYaw = 0;

    const onMouseDown = (e) => {
      isDragging = true;
      prevX = e.clientX;
    };
    const onMouseMove = (e) => {
      if (!isDragging) return;
      camYaw -= (e.clientX - prevX) * 0.006;
      prevX = e.clientX;
    };
    const onMouseUp = () => {
      isDragging = false;
    };

    container.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);

    const handleResize = () => {
      if (!container) return;
      const { w: nw, h: nh } = getSize();
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };

    window.addEventListener('resize', handleResize);
    const resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(handleResize) : null;
    if (resizeObserver) resizeObserver.observe(container);

    let animId;
    const clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      const {
        modoAtual: m,
        intensidadeEntrada: inten,
        frequenciaHz: freq,
        ganhoEletronico: ganho,
        modoReverso: reverso
      } = paramsRef.current;

      const fatorInten = inten / 100;
      const velRot = 0.008 + freq * 0.003;

      emissorCore.material.color.set(m.corEntrada);
      emissorCore.material.emissive.set(m.corEntrada);
      emissorRing.material.color.set(m.corEntrada);
      lightEntrada.color.set(m.corEntrada);

      receptorCore.material.color.set(m.corSaida);
      receptorCore.material.emissive.set(m.corSaida);
      receptorRing.material.color.set(m.corSaida);
      lightSaida.color.set(m.corSaida);

      emissorCore.rotation.y += velRot;
      emissorCore.rotation.x += velRot * 0.6;
      emissorCore.scale.setScalar(0.85 + fatorInten * 0.35 + Math.sin(t * freq * 2) * 0.06);

      cristalCentral.rotation.y -= velRot * 1.2;
      cristalCentral.rotation.z += velRot * 0.7;
      anelExterno1.rotation.x += velRot * 1.5;
      anelExterno1.rotation.y += velRot * 0.9;
      anelExterno2.rotation.y -= velRot * 1.4;

      receptorCore.rotation.y -= velRot * 1.1;
      receptorCore.scale.setScalar(0.8 + Math.min(ganho * 0.25, 0.65) + Math.cos(t * freq * 2) * 0.06);

      particulas.forEach((p, idx) => {
        const progressoBruto = (t * (0.22 + freq * 0.04) + p.offset) % 1;
        const progresso = reverso ? 1 - progressoBruto : progressoBruto;
        const x = -5.2 + progresso * 10.4;

        const antesDoNucleo = x < 0;
        p.mesh.material.color.set(antesDoNucleo ? m.corEntrada : m.corSaida);

        const amp = antesDoNucleo ? fatorInten * 0.45 : Math.min(ganho * 0.35, 0.85);
        const y = 0.4 + Math.sin(t * freq * 2.5 + idx) * amp;
        const z = Math.cos(t * freq * 2.5 + idx) * p.raioOrbita;

        p.mesh.position.set(x, y, z);
        p.mesh.scale.setScalar(antesDoNucleo ? 0.8 + fatorInten * 0.4 : 0.8 + ganho * 0.3);
      });

      camera.position.x = Math.sin(camYaw) * 13.5;
      camera.position.z = Math.cos(camYaw) * 13.5;
      camera.position.y = 4.6;
      camera.lookAt(0, 0.4, 0);

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      container.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      window.removeEventListener('resize', handleResize);
      if (resizeObserver) resizeObserver.disconnect();
      partGeo.dispose();
      particulas.forEach((p) => p.mesh.material.dispose());
      if (renderer.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, []);

  useEffect(() => {
    const canvas = oscCanvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let animId;
    let fase = 0;

    const renderOsc = () => {
      animId = requestAnimationFrame(renderOsc);
      const {
        modoAtual: m,
        intensidadeEntrada: inten,
        frequenciaHz: freq,
        ganhoEletronico: ganho,
        inverterFase: inv,
        modoReverso: rev
      } = paramsRef.current;

      const w = canvas.width;
      const h = canvas.height;
      fase += 0.04 * freq * (rev ? -1 : 1);

      ctx.fillStyle = '#020617';
      ctx.fillRect(0, 0, w, h);

      ctx.strokeStyle = 'rgba(148, 163, 184, 0.12)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx <= w; gx += 32) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, h);
        ctx.stroke();
      }
      for (let gy = 0; gy <= h; gy += 28) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(w, gy);
        ctx.stroke();
      }

      const midY = h / 2;
      const ampIn = (inten / 100) * (h * 0.34);
      const ampOut = Math.min(ganho * ampIn * m.eficiencia, h * 0.44);

      ctx.beginPath();
      ctx.strokeStyle = m.corEntrada;
      ctx.lineWidth = 2.2;
      for (let x = 0; x < w; x += 2) {
        const angle = (x / w) * Math.PI * 2 * freq + fase;
        let yVal = Math.sin(angle) * ampIn;

        if (m.formaOndaEntrada === 'termica') {
          yVal = (Math.sin(angle * 0.5) * 0.7 + Math.sin(angle * 1.5) * 0.3) * ampIn;
        } else if (m.formaOndaEntrada === 'acustica') {
          const envelope = 0.65 + 0.35 * Math.cos((x / w) * Math.PI * 4 - fase * 0.5);
          yVal = Math.sin(angle * 1.4) * envelope * ampIn;
        } else if (m.formaOndaEntrada === 'magnetica') {
          yVal = Math.sin(angle + 0.4 * Math.sin(angle * 0.5)) * ampIn;
        } else if (m.formaOndaEntrada === 'plasma') {
          const jitter = Math.sin(x * 0.35 + fase * 3) * 0.22 + Math.cos(x * 0.13 - fase * 2) * 0.25;
          yVal = (Math.sin(angle * 1.8) * 0.78 + jitter) * ampIn;
        }

        const py = midY - yVal;
        if (x === 0) ctx.moveTo(x, py);
        else ctx.lineTo(x, py);
      }
      ctx.stroke();

      ctx.beginPath();
      ctx.strokeStyle = m.corSaida;
      ctx.lineWidth = 2.6;
      const sinalFase = inv ? -1 : 1;

      for (let x = 0; x < w; x += 2) {
        const angle = (x / w) * Math.PI * 2 * freq + fase;
        let yOut = 0;

        if (m.formaOndaSaida === 'quadrada') {
          yOut = (Math.sin(angle) >= 0 ? 1 : -1) * ampOut * 0.85;
        } else if (m.formaOndaSaida === 'pulso') {
          const s = Math.sin(angle);
          yOut = (s > 0.65 ? 1 : s < -0.65 ? -1 : 0) * ampOut;
        } else if (m.formaOndaSaida === 'serra') {
          const norm = (((angle / (Math.PI * 2)) % 1) + 1) % 1;
          yOut = (norm * 2 - 1) * ampOut * 0.85;
        } else {
          yOut = (0.78 + Math.sin(angle * 2) * 0.08) * ampOut;
        }

        const py = midY - yOut * sinalFase;
        if (x === 0) ctx.moveTo(x, py);
        else ctx.lineTo(x, py);
      }
      ctx.stroke();
    };

    renderOsc();
    return () => cancelAnimationFrame(animId);
  }, []);

  const potenciaEntradaW = Math.round(intensidadeEntrada * 12.5);
  const potenciaSaidaW = Math.round(
    potenciaEntradaW * modoAtual.eficiencia * Math.min(ganhoEletronico, 1.8)
  );

  const cardSurface = {
    backgroundColor: 'rgba(15, 23, 42, 0.78)',
    backdropFilter: 'blur(18px)',
    WebkitBackdropFilter: 'blur(18px)',
    border: '1px solid rgba(148, 163, 184, 0.18)',
    boxShadow: '0 14px 36px rgba(2, 6, 23, 0.55)'
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: '#020617',
        backgroundImage:
          'radial-gradient(circle at 50% 0%, rgba(0, 240, 255, 0.11) 0%, rgba(245, 158, 11, 0.05) 42%, #020617 78%)',
        color: '#f8fafc',
        fontFamily: 'Inter, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
        padding: '18px'
      }}
    >
      <Head>
        <title>Mapa Transdutor Quântico-Energético 3D | Emanuel.OS</title>
      </Head>

      <header
        style={{
          ...cardSurface,
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '14px',
          padding: '16px 20px',
          borderRadius: '18px',
          borderColor: 'rgba(0, 240, 255, 0.28)',
          marginBottom: '16px'
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '4px' }}>
            <span
              style={{
                fontSize: '10.5px',
                fontWeight: 700,
                color: '#67e8f9',
                letterSpacing: '0.06em',
                backgroundColor: 'rgba(0, 240, 255, 0.1)',
                border: '1px solid rgba(0, 240, 255, 0.25)',
                padding: '3px 9px',
                borderRadius: '999px'
              }}
            >
              EMANUEL.OS • ENGENHARIA FÍSICA & ELETRÔNICA
            </span>
            <span
              style={{
                fontSize: '10.5px',
                fontWeight: 700,
                color: '#fcd34d',
                backgroundColor: 'rgba(245, 158, 11, 0.12)',
                border: '1px solid rgba(245, 158, 11, 0.28)',
                padding: '3px 9px',
                borderRadius: '999px'
              }}
            >
              NÚCLEO {robotName.toUpperCase()}
            </span>
          </div>
          <h1 style={{ margin: '2px 0 0 0', fontSize: '21px', fontWeight: 800, letterSpacing: '-0.01em' }}>
            ⚡ Mapa de Transdutor Revolucionário 3D
          </h1>
          <p style={{ margin: '4px 0 0 0', fontSize: '12.5px', color: '#94a3b8', maxWidth: '780px', lineHeight: 1.45 }}>
            Conversão bidirecional entre magnitudes físicas (piezo, térmico, óptico, acústico, magnético, plasma) e sinais eletrônicos.
          </p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px' }}>
          <button
            type="button"
            onClick={() => alternarRobo('Robotoc')}
            style={{
              padding: '8px 13px',
              borderRadius: '10px',
              border: robotName === 'Robotoc' ? '1px solid rgba(125, 211, 252, 0.7)' : '1px solid rgba(148, 163, 184, 0.22)',
              backgroundColor: robotName === 'Robotoc' ? 'rgba(2, 132, 199, 0.35)' : 'rgba(2, 6, 23, 0.65)',
              color: '#f8fafc',
              fontSize: '12px',
              fontWeight: 700,
              cursor: 'pointer'
            }}
          >
            🤖 Robotoc
          </button>

          <button
            type="button"
            onClick={() => alternarRobo('Vegatocnyx')}
            style={{
              padding: '8px 13px',
              borderRadius: '10px',
              border: robotName === 'Vegatocnyx' ? '1px solid rgba(244, 114, 182, 0.75)' : '1px solid rgba(148, 163, 184, 0.22)',
              backgroundColor: robotName === 'Vegatocnyx' ? 'rgba(219, 39, 119, 0.35)' : 'rgba(2, 6, 23, 0.65)',
              color: '#f8fafc',
              fontSize: '12px',
              fontWeight: 700,
              cursor: 'pointer'
            }}
          >
            ⚡ Vegatocnyx
          </button>

          <Link
            href="/mapa-futuristico/transdutor_3d"
            style={{
              padding: '8px 13px',
              borderRadius: '10px',
              backgroundColor: 'rgba(245, 158, 11, 0.14)',
              border: '1px solid rgba(245, 158, 11, 0.42)',
              color: '#fcd34d',
              fontSize: '12px',
              fontWeight: 700,
              textDecoration: 'none'
            }}
          >
            ✨ Versão Futurística
          </Link>

          <Link
            href="/"
            style={{
              padding: '8px 14px',
              borderRadius: '10px',
              backgroundColor: 'rgba(30, 41, 59, 0.85)',
              border: '1px solid rgba(148, 163, 184, 0.28)',
              color: '#f8fafc',
              fontSize: '12px',
              fontWeight: 700,
              textDecoration: 'none'
            }}
          >
            ← Voltar ao Emanuel.OS
          </Link>
        </div>
      </header>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(225px, 1fr))',
          gap: '10px',
          marginBottom: '16px'
        }}
      >
        {Object.values(MODOS_TRANSDUTOR).map((modo) => {
          const ativo = modo.id === modoId;
          return (
            <button
              key={modo.id}
              type="button"
              onClick={() => setModoId(modo.id)}
              style={{
                textAlign: 'left',
                padding: '13px 14px',
                borderRadius: '14px',
                border: ativo ? `1.5px solid ${modo.corSaida}` : '1px solid rgba(148, 163, 184, 0.16)',
                backgroundColor: ativo ? 'rgba(15, 23, 42, 0.94)' : 'rgba(15, 23, 42, 0.62)',
                boxShadow: ativo ? `0 10px 26px ${modo.corSaida}22` : 'none',
                color: '#f8fafc',
                cursor: 'pointer',
                transition: 'border-color 0.2s ease, transform 0.2s ease'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '5px' }}>
                <span style={{ fontSize: '9.5px', fontWeight: 800, color: modo.corEntrada, letterSpacing: '0.04em' }}>
                  {modo.categoria}
                </span>
                <span style={{ fontSize: '9.5px', color: '#94a3b8', fontWeight: 600 }}>
                  {Math.round(modo.eficiencia * 100)}%
                </span>
              </div>
              <div style={{ fontSize: '13px', fontWeight: 700, marginBottom: '4px', color: '#f8fafc' }}>{modo.nome}</div>
              <div style={{ fontSize: '11px', color: '#94a3b8', lineHeight: 1.42 }}>{modo.descricao}</div>
            </button>
          );
        })}
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1.65fr) minmax(310px, 1fr)',
          gap: '16px',
          alignItems: 'stretch'
        }}
      >
        <div
          style={{
            position: 'relative',
            borderRadius: '18px',
            overflow: 'hidden',
            border: '1px solid rgba(0, 240, 255, 0.28)',
            boxShadow: '0 16px 40px rgba(2, 6, 23, 0.65)',
            minHeight: '500px',
            backgroundColor: '#020617'
          }}
        >
          <div
            style={{
              position: 'absolute',
              top: '14px',
              left: '14px',
              right: '14px',
              zIndex: 10,
              display: 'flex',
              justifyContent: 'space-between',
              gap: '8px',
              pointerEvents: 'none',
              flexWrap: 'wrap'
            }}
          >
            <div
              style={{
                backgroundColor: 'rgba(2, 6, 23, 0.82)',
                backdropFilter: 'blur(12px)',
                border: `1px solid ${modoAtual.corEntrada}88`,
                borderRadius: '11px',
                padding: '7px 12px',
                fontSize: '11px',
                color: '#e2e8f0'
              }}
            >
              <strong style={{ color: modoAtual.corEntrada }}>ENTRADA:</strong> {modoAtual.entradaLabel}
            </div>

            <div
              style={{
                backgroundColor: 'rgba(2, 6, 23, 0.82)',
                backdropFilter: 'blur(12px)',
                border: `1px solid ${modoAtual.corSaida}88`,
                borderRadius: '11px',
                padding: '7px 12px',
                fontSize: '11px',
                color: '#e2e8f0'
              }}
            >
              <strong style={{ color: modoAtual.corSaida }}>SAÍDA:</strong> {modoAtual.saidaLabel}
            </div>
          </div>

          <div ref={mountRef} style={{ width: '100%', height: '100%', minHeight: '500px', cursor: 'grab' }} />

          <div
            style={{
              position: 'absolute',
              bottom: '14px',
              left: '14px',
              right: '14px',
              zIndex: 10,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              backgroundColor: 'rgba(15, 23, 42, 0.84)',
              backdropFilter: 'blur(14px)',
              border: '1px solid rgba(148, 163, 184, 0.2)',
              borderRadius: '12px',
              padding: '9px 14px',
              fontSize: '11px',
              color: '#cbd5e1',
              flexWrap: 'wrap',
              gap: '8px'
            }}
          >
            <span>
              Equação Ativa: <strong style={{ color: '#67e8f9', fontFamily: 'monospace' }}>{modoAtual.formula}</strong>
            </span>
            <span style={{ color: '#94a3b8' }}>Arraste na cena 3D para girar o transdutor</span>
          </div>
        </div>

        <aside
          style={{
            ...cardSurface,
            borderRadius: '18px',
            padding: '16px',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px'
          }}
        >
          <div>
            <div style={{ fontSize: '10.5px', fontWeight: 800, color: '#67e8f9', letterSpacing: '0.04em', marginBottom: '7px' }}>
              OSCILOSCÓPIO DE CONVERSÃO (ENTRADA × SAÍDA)
            </div>
            <canvas
              ref={oscCanvasRef}
              width={420}
              height={165}
              style={{
                width: '100%',
                height: '165px',
                borderRadius: '12px',
                border: '1px solid rgba(148, 163, 184, 0.22)',
                display: 'block'
              }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10.5px', marginTop: '6px', fontWeight: 600 }}>
              <span style={{ color: modoAtual.corEntrada }}>● Sinal de Entrada</span>
              <span style={{ color: modoAtual.corSaida }}>● Sinal Transduzido</span>
            </div>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '8px',
              backgroundColor: 'rgba(2, 6, 23, 0.78)',
              padding: '11px',
              borderRadius: '12px',
              border: '1px solid rgba(148, 163, 184, 0.16)'
            }}
          >
            <div>
              <div style={{ fontSize: '9.5px', color: '#94a3b8', fontWeight: 600 }}>ENTRADA</div>
              <div style={{ fontSize: '14px', fontWeight: 800, color: modoAtual.corEntrada, marginTop: '2px' }}>
                {potenciaEntradaW} W
              </div>
            </div>
            <div>
              <div style={{ fontSize: '9.5px', color: '#94a3b8', fontWeight: 600 }}>SAÍDA</div>
              <div style={{ fontSize: '14px', fontWeight: 800, color: modoAtual.corSaida, marginTop: '2px' }}>
                {potenciaSaidaW} W
              </div>
            </div>
            <div>
              <div style={{ fontSize: '9.5px', color: '#94a3b8', fontWeight: 600 }}>EFICIÊNCIA</div>
              <div style={{ fontSize: '14px', fontWeight: 800, color: '#4ade80', marginTop: '2px' }}>
                {Math.round(modoAtual.eficiencia * 100)}%
              </div>
            </div>
          </div>

          <div
            style={{
              backgroundColor: 'rgba(2, 6, 23, 0.65)',
              border: '1px solid rgba(148, 163, 184, 0.14)',
              borderRadius: '12px',
              padding: '12px',
              display: 'flex',
              flexDirection: 'column',
              gap: '11px',
              fontSize: '12px'
            }}
          >
            <label style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
              <span style={{ color: '#e2e8f0' }}>
                Intensidade de Entrada: <strong style={{ color: modoAtual.corEntrada }}>{intensidadeEntrada}%</strong>
              </span>
              <input
                type="range"
                min="10"
                max="100"
                value={intensidadeEntrada}
                onChange={(e) => setIntensidadeEntrada(Number(e.target.value))}
                style={{ accentColor: modoAtual.corEntrada, cursor: 'pointer' }}
              />
            </label>

            <label style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
              <span style={{ color: '#e2e8f0' }}>
                Frequência de Oscilação: <strong style={{ color: '#67e8f9' }}>{frequenciaHz.toFixed(1)} Hz</strong>
              </span>
              <input
                type="range"
                min="1"
                max="12"
                step="0.5"
                value={frequenciaHz}
                onChange={(e) => setFrequenciaHz(Number(e.target.value))}
                style={{ accentColor: '#38bdf8', cursor: 'pointer' }}
              />
            </label>

            <label style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
              <span style={{ color: '#e2e8f0' }}>
                Ganho do Circuito Eletrônico: <strong style={{ color: modoAtual.corSaida }}>{ganhoEletronico.toFixed(1)}x</strong>
              </span>
              <input
                type="range"
                min="0.5"
                max="2.5"
                step="0.1"
                value={ganhoEletronico}
                onChange={(e) => setGanhoEletronico(Number(e.target.value))}
                style={{ accentColor: modoAtual.corSaida, cursor: 'pointer' }}
              />
            </label>
          </div>

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: 'auto' }}>
            <button
              type="button"
              onClick={() => setInverterFase((prev) => !prev)}
              style={{
                flex: 1,
                padding: '9px 11px',
                borderRadius: '10px',
                border: inverterFase ? '1px solid rgba(244, 114, 182, 0.7)' : '1px solid rgba(148, 163, 184, 0.22)',
                backgroundColor: inverterFase ? 'rgba(157, 23, 77, 0.55)' : 'rgba(2, 6, 23, 0.75)',
                color: '#f8fafc',
                fontSize: '11px',
                fontWeight: 700,
                cursor: 'pointer'
              }}
            >
              {inverterFase ? '🔄 Fase Invertida (180°)' : '〰️ Fase Normal (0°)'}
            </button>

            <button
              type="button"
              onClick={() => setModoReverso((prev) => !prev)}
              style={{
                flex: 1,
                padding: '9px 11px',
                borderRadius: '10px',
                border: modoReverso ? '1px solid rgba(0, 240, 255, 0.7)' : '1px solid rgba(148, 163, 184, 0.22)',
                backgroundColor: modoReverso ? 'rgba(3, 105, 161, 0.55)' : 'rgba(2, 6, 23, 0.75)',
                color: '#f8fafc',
                fontSize: '11px',
                fontWeight: 700,
                cursor: 'pointer'
              }}
            >
              {modoReverso ? '⇄ Modo Vice-Versa (Saída → Entrada)' : '→ Modo Direto (Entrada → Saída)'}
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}