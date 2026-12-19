import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import * as THREE from 'three';

// =========================================================================================
// 🏷️ HELPER: PLACA DE NOME HOLOGRÁFICA NEON EM 3D
// =========================================================================================
function criarPlacaNome3D(texto, corBrilho = '#00f0ff', corFundo = 'rgba(2,6,23,0.75)') {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = corFundo;
  ctx.fillRect(10, 14, 492, 100);
  ctx.strokeStyle = corBrilho;
  ctx.lineWidth = 6;
  ctx.strokeRect(10, 14, 492, 100);

  ctx.shadowColor = corBrilho;
  ctx.shadowBlur = 18;
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 42px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(texto, 256, 64);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;

  const spriteMat = new THREE.SpriteMaterial({ map: tex, transparent: true });
  const sprite = new THREE.Sprite(spriteMat);
  sprite.scale.set(1.9, 0.48, 1);
  return sprite;
}

// =========================================================================================
// 🎅 HELPER: GORRO DE NATAL 3D (REUTILIZÁVEL)
// =========================================================================================
function criarGorroNatalMini(escala = 1) {
  const cap = new THREE.Group();
  const red = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.45 });
  const white = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85 });

  const brim = new THREE.Mesh(new THREE.TorusGeometry(0.26 * escala, 0.06 * escala, 12, 24), white);
  brim.rotation.x = Math.PI / 2;

  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.26 * escala, 0.50 * escala, 20), red);
  cone.position.set(0.04 * escala, 0.24 * escala, -0.04 * escala);
  cone.rotation.z = -0.22;

  const pom = new THREE.Mesh(new THREE.SphereGeometry(0.08 * escala, 14, 14), white);
  pom.position.set(0.16 * escala, 0.46 * escala, -0.10 * escala);

  cap.add(brim, cone, pom);
  return cap;
}

// =========================================================================================
// 👤 HELPER: PERSONAGEM 3D ESTILIZADO (COM ÓCULOS/DETALHES & BASE HOLOGRÁFICA)
// =========================================================================================
function criarLiderTech3D({ nome, corRoupa, corBrilho, corPele = 0xfde68a, temOculos = false, corCabelo = 0x1e293b }) {
  const group = new THREE.Group();

  const corpoMat = new THREE.MeshPhysicalMaterial({ color: corRoupa, roughness: 0.28, metalness: 0.35, clearcoat: 0.8 });
  const peleMat = new THREE.MeshStandardMaterial({ color: corPele, roughness: 0.6 });
  const cabeloMat = new THREE.MeshStandardMaterial({ color: corCabelo, roughness: 0.7 });
  const glowMat = new THREE.MeshStandardMaterial({ color: corBrilho, emissive: corBrilho, emissiveIntensity: 1.8 });

  // Base holográfica flutuante
  const baseRing = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.025, 12, 32), glowMat);
  baseRing.rotation.x = Math.PI / 2;
  baseRing.position.y = -0.68;
  group.add(baseRing);

  // Corpo
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.30, 0.72, 20), corpoMat);
  torso.position.y = -0.18;
  group.add(torso);

  // Cabeça
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.26, 24, 24), peleMat);
  head.position.y = 0.40;
  group.add(head);

  // Cabelo
  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.27, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.55),
    cabeloMat
  );
  hair.position.y = 0.44;
  group.add(hair);

  // Olhos
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 10), eyeMat);
  eyeL.position.set(-0.08, 0.40, 0.23);
  const eyeR = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 10), eyeMat);
  eyeR.position.set(0.08, 0.40, 0.23);
  group.add(eyeL, eyeR);

  // Óculos opcionais (Steve Jobs, Larry Page, Sergey Brin, etc.)
  if (temOculos) {
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x00f0ff, metalness: 0.9, roughness: 0.1 });
    const rimL = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.012, 8, 20), glassMat);
    rimL.position.set(-0.08, 0.40, 0.25);
    const rimR = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.012, 8, 20), glassMat);
    rimR.position.set(0.08, 0.40, 0.25);
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.012, 0.012), glassMat);
    bridge.position.set(0, 0.40, 0.25);
    group.add(rimL, rimR, bridge);
  }

  // Gorro de Natal
  const hat = criarGorroNatalMini(0.85);
  hat.position.set(0, 0.62, 0);
  group.add(hat);

  // Braços
  const armL = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.05, 0.46, 12), corpoMat);
  armL.position.set(-0.34, -0.14, 0);
  armL.rotation.z = 0.25;
  const armR = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.05, 0.46, 12), corpoMat);
  armR.position.set(0.34, -0.14, 0);
  armR.rotation.z = -0.25;
  group.add(armL, armR);

  // Placa com Nome
  const plaque = criarPlacaNome3D(nome, `#${corBrilho.toString(16).padStart(6, '0')}`);
  plaque.position.set(0, 1.15, 0);
  group.add(plaque);

  return { group, armL, armR };
}

// =========================================================================================
// 🚗🚀 HELPER: ELON MUSK 3D COM CARRO VOADOR FUTURISTA (CYBER-FLY)
// =========================================================================================
function criarElonMuskComCarroVoador3D() {
  const root = new THREE.Group();

  const carBodyMat = new THREE.MeshPhysicalMaterial({ color: 0x334155, metalness: 0.9, roughness: 0.18, clearcoat: 1.0 });
  const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.45, roughness: 0.05 });
  const neonMat = new THREE.MeshStandardMaterial({ color: 0x00f0ff, emissive: 0x00f0ff, emissiveIntensity: 3.0 });

  // Chassi angular do carro voador
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.36, 0.88), carBodyMat);
  chassis.position.y = -0.1;
  root.add(chassis);

  // Cabine de vidro
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.38, 0.74), glassMat);
  cabin.position.set(0, 0.25, 0);
  root.add(cabin);

  // Farol neon frontal e traseiro
  const frontLight = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.1, 0.80), neonMat);
  frontLight.position.set(0.86, -0.02, 0);
  const rearLight = new THREE.Mesh(
    new THREE.BoxGeometry(0.06, 0.1, 0.80),
    new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 2.8 })
  );
  rearLight.position.set(-0.86, -0.02, 0);
  root.add(frontLight, rearLight);

  // 4 Turbinas / Propulsores Antigravidade
  const thrusters = [];
  [[-0.58, 0.50], [0.58, 0.50], [-0.58, -0.50], [0.58, -0.50]].forEach(([tx, tz]) => {
    const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.16, 16), carBodyMat);
    pod.position.set(tx, -0.22, tz);
    const glow = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.03, 10, 20), neonMat);
    glow.rotation.x = Math.PI / 2;
    glow.position.set(tx, -0.30, tz);
    root.add(pod, glow);
    thrusters.push(glow);
  });

  // Elon Musk 3D pilotando no topo/cabine
  const elon = criarLiderTech3D({
    nome: 'ELON MUSK 3D',
    corRoupa: 0x0f172a,
    corBrilho: 0x00f0ff,
    corCabelo: 0x3f2e21
  });
  elon.group.scale.set(0.68, 0.68, 0.68);
  elon.group.position.set(0.05, 0.42, 0);
  root.add(elon.group);

  return { root, thrusters };
}

// =========================================================================================
// 🎮🎄 HELPER: LETREIRO 3D "GAME ON NATAL"
// =========================================================================================
function criarLetreiroGameOnNatal3D() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  // Moldura de vidro neon natalina
  const grad = ctx.createLinearGradient(0, 0, 1024, 256);
  grad.addColorStop(0, 'rgba(220, 38, 38, 0.88)');
  grad.addColorStop(0.5, 'rgba(15, 23, 42, 0.90)');
  grad.addColorStop(1, 'rgba(22, 163, 74, 0.88)');
  ctx.fillStyle = grad;
  ctx.fillRect(18, 22, 988, 212);

  ctx.strokeStyle = '#fde047';
  ctx.lineWidth = 10;
  ctx.strokeRect(18, 22, 988, 212);

  ctx.shadowColor = '#00f0ff';
  ctx.shadowBlur = 32;
  ctx.fillStyle = '#fef08a';
  ctx.font = '900 92px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('🎄 GAME ON NATAL 🎮', 512, 130);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;

  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 1.4), mat);
  return mesh;
}

// =========================================================================================
// 🌟 COMPONENTE PRINCIPAL: EXPANSÃO CONECTADA AO INDEX.JS (SEM ALTERAR A LÓGICA DO INDEX)
// =========================================================================================
export default function ExpansaoTechLeadersNatal3D() {
  const mountRef = useRef(null);
  const [visivel, setVisivel] = useState(true);
  const [painelLinksAberto, setPainelLinksAberto] = useState(true);

  useEffect(() => {
    if (!visivel || !mountRef.current) return;

    const width = window.innerWidth;
    const height = window.innerHeight;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 1000);
    camera.position.set(0, 0.4, 10.5);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.domElement.style.pointerEvents = 'none';
    mountRef.current.appendChild(renderer.domElement);

    const amb = new THREE.AmbientLight(0xffffff, 2.2);
    scene.add(amb);
    const dirCyan = new THREE.DirectionalLight(0x00f0ff, 2.8);
    dirCyan.position.set(6, 8, 6);
    scene.add(dirCyan);
    const dirGold = new THREE.PointLight(0xfde047, 2.5, 20);
    dirGold.position.set(-5, 4, 4);
    scene.add(dirGold);

    // 1. Letreiro 3D "GAME ON NATAL"
    const letreiro = criarLetreiroGameOnNatal3D();
    letreiro.position.set(0, 2.8, 0);
    scene.add(letreiro);

    // 2. Elon Musk 3D no Carro Voador 3D
    const elonCar = criarElonMuskComCarroVoador3D();
    elonCar.root.position.set(-4.2, 1.35, 0.8);
    scene.add(elonCar.root);

    // 3. Demais Líderes Tech 3D flutuando em arco
    const markZuck = criarLiderTech3D({ nome: 'MARK ZUCKERBERG 3D', corRoupa: 0x2563eb, corBrilho: 0x38bdf8, corCabelo: 0x5c4033 });
    const jeffBezos = criarLiderTech3D({ nome: 'JEFF BEZOS 3D', corRoupa: 0x1e293b, corBrilho: 0xf59e0b, corCabelo: 0xe2e8f0 });
    const larryPage = criarLiderTech3D({ nome: 'LARRY PAGE 3D', corRoupa: 0x16a34a, corBrilho: 0x4ade80, temOculos: true, corCabelo: 0x475569 });
    const sergeyBrin = criarLiderTech3D({ nome: 'SERGEY BRIN 3D', corRoupa: 0xdc2626, corBrilho: 0xf87171, temOculos: true, corCabelo: 0x1e293b });
    const steveWoz = criarLiderTech3D({ nome: 'STEVE WOZNIAK 3D', corRoupa: 0x7c3aed, corBrilho: 0xc084fc, temOculos: true, corCabelo: 0x64748b });
    const steveJobs = criarLiderTech3D({ nome: 'STEVE JOBS 3D', corRoupa: 0x0f172a, corBrilho: 0xf8fafc, temOculos: true, corCabelo: 0x334155 });

    const lideres = [
      { obj: markZuck, x: -5.2, y: -1.8, z: -0.5 },
      { obj: jeffBezos, x: -3.1, y: -2.0, z: -0.2 },
      { obj: larryPage, x: -1.0, y: -2.15, z: -0.4 },
      { obj: sergeyBrin, x: 1.0, y: -2.15, z: -0.4 },
      { obj: steveWoz, x: 3.1, y: -2.0, z: -0.2 },
      { obj: steveJobs, x: 5.2, y: -1.8, z: -0.5 }
    ];

    lideres.forEach(({ obj, x, y, z }) => {
      obj.group.scale.set(0.82, 0.82, 0.82);
      obj.group.position.set(x, y, z);
      scene.add(obj.group);
    });

    const handleResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    const clock = new THREE.Clock();
    let animId;

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      // Letreiro "GAME ON NATAL" se movendo horizontalmente e oscilando
      letreiro.position.x = Math.sin(t * 0.65) * 3.8;
      letreiro.position.y = 2.65 + Math.cos(t * 1.6) * 0.18;
      letreiro.rotation.y = Math.sin(t * 0.9) * 0.16;

      // Elon Musk + Carro Voador 3D patrulhando o cenário
      elonCar.root.position.x = Math.cos(t * 0.55) * 5.2;
      elonCar.root.position.y = 1.0 + Math.sin(t * 2.1) * 0.28;
      elonCar.root.rotation.y = Math.sin(t * 0.55) * 0.4;
      elonCar.root.rotation.z = Math.cos(t * 0.55) * 0.08;
      elonCar.thrusters.forEach((th, idx) => {
        th.scale.setScalar(1 + Math.sin(t * 10 + idx) * 0.08);
      });

      // Animação suave dos 6 líderes 3D
      lideres.forEach((item, idx) => {
        item.obj.group.position.y = item.y + Math.sin(t * 1.9 + idx) * 0.14;
        item.obj.group.rotation.y = Math.sin(t * 0.9 + idx) * 0.25;
        item.obj.armL.rotation.z = 0.25 + Math.sin(t * 2.8 + idx) * 0.12;
        item.obj.armR.rotation.z = -0.25 - Math.cos(t * 2.8 + idx) * 0.12;
      });

      renderer.render(scene, camera);
    };
    animate();

    const mountNode = mountRef.current;
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      if (mountNode && renderer.domElement && mountNode.contains(renderer.domElement)) {
        mountNode.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, [visivel]);

  return (
    <>
      {/* Camada 3D Transparente sobreposta ao index.js sem bloquear cliques */}
      {visivel && (
        <div
          ref={mountRef}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            pointerEvents: 'none',
            zIndex: 420
          }}
        />
      )}

      {/* Barra Flutuante Compacta: Controles da Expansão + Links Diretos para Mapas em /pages */}
      <div
        style={{
          position: 'fixed',
          bottom: '14px',
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 560,
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          flexWrap: 'wrap',
          justifyContent: 'center',
          backgroundColor: 'rgba(15, 23, 42, 0.86)',
          backdropFilter: 'blur(18px) saturate(160%)',
          border: '1.5px solid #00f0ff',
          borderRadius: '16px',
          padding: '8px 14px',
          boxShadow: '0 8px 28px rgba(0, 240, 255, 0.25)',
          fontFamily: 'sans-serif'
        }}
      >
        <button
          type="button"
          onClick={() => setVisivel((v) => !v)}
          style={{
            padding: '5px 10px',
            borderRadius: '8px',
            border: '1px solid #fde047',
            backgroundColor: visivel ? '#16a34a' : '#475569',
            color: '#fff',
            fontSize: '10px',
            fontWeight: 'bold',
            cursor: 'pointer'
          }}
        >
          🎄 Tech Leaders 3D & Game On Natal: {visivel ? 'ON' : 'OFF'}
        </button>

        <button
          type="button"
          onClick={() => setPainelLinksAberto((p) => !p)}
          style={{
            padding: '5px 9px',
            borderRadius: '8px',
            border: '1px solid #38bdf8',
            backgroundColor: 'rgba(2,132,199,0.25)',
            color: '#e0f2fe',
            fontSize: '10px',
            fontWeight: 'bold',
            cursor: 'pointer'
          }}
        >
          {painelLinksAberto ? 'Ocultar Mapas' : 'Abrir Mapas Futurísticos'}
        </button>

        {painelLinksAberto && (
          <>
            <Link
              href="/mapa-transdutor"
              style={{
                padding: '5px 10px',
                borderRadius: '8px',
                backgroundColor: '#0284c7',
                color: '#fff',
                textDecoration: 'none',
                fontSize: '10px',
                fontWeight: 'bold',
                border: '1px solid #7dd3fc'
              }}
            >
              ⚡ Mapa Transdutor 3D
            </Link>

            <Link
              href="/mapa-ressonancia"
              style={{
                padding: '5px 10px',
                borderRadius: '8px',
                backgroundColor: '#7c3aed',
                color: '#fff',
                textDecoration: 'none',
                fontSize: '10px',
                fontWeight: 'bold',
                border: '1px solid #d8b4fe'
              }}
            >
              💓 Mapa Ressonância 3D
            </Link>

            <Link
              href="/mapa-patologia"
              style={{
                padding: '5px 10px',
                borderRadius: '8px',
                backgroundColor: '#dc2626',
                color: '#fff',
                textDecoration: 'none',
                fontSize: '10px',
                fontWeight: 'bold',
                border: '1px solid #fca5a5'
              }}
            >
              🦠 Mapa Patologia 3D
            </Link>
          </>
        )}
      </div>
    </>
  );
}