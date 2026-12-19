import React, { useEffect, useRef, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import * as THREE from 'three';
import {
  MAPAS_15_ROBOS,
  RoboChestNameManager,
  roboChestNameManager
} from '../../components/nomerobos3d';

const TEMAS_MAPA = {
  terrestre: { corPrimaria: '#0ea5e9', corSecundaria: '#22c55e', geometria: 'sphere' },
  orkut: { corPrimaria: '#ec4899', corSecundaria: '#f472b6', geometria: 'torusKnot' },
  espacial: { corPrimaria: '#38bdf8', corSecundaria: '#818cf8', geometria: 'octahedron' },
  ressonancia: { corPrimaria: '#06b6d4', corSecundaria: '#2dd4bf', geometria: 'torus' },
  patologia: { corPrimaria: '#f43f5e', corSecundaria: '#fb7185', geometria: 'icosahedron' },
  ia3d: { corPrimaria: '#00f0ff', corSecundaria: '#3b82f6', geometria: 'dodecahedron' },
  antiguidades: { corPrimaria: '#f59e0b', corSecundaria: '#d97706', geometria: 'cone' },
  quantico: { corPrimaria: '#a855f7', corSecundaria: '#22d3ee', geometria: 'torusKnot' },
  aeroespacial: { corPrimaria: '#60a5fa', corSecundaria: '#e2e8f0', geometria: 'octahedron' },
  eleicoes: { corPrimaria: '#10b981', corSecundaria: '#facc15', geometria: 'box' },
  pg_matematico: { corPrimaria: '#6366f1', corSecundaria: '#38bdf8', geometria: 'icosahedron' },
  agroflorestal: { corPrimaria: '#22c55e', corSecundaria: '#84cc16', geometria: 'dodecahedron' },
  cidades_inteligentes: { corPrimaria: '#0284c7', corSecundaria: '#00f0ff', geometria: 'box' },
  conserto_equipamentos: { corPrimaria: '#f97316', corSecundaria: '#38bdf8', geometria: 'torus' },
  projeto_primos_esmola: { corPrimaria: '#eab308', corSecundaria: '#22c55e', geometria: 'sphere' },
  transdutor_3d: { corPrimaria: '#00f0ff', corSecundaria: '#f59e0b', geometria: 'icosahedron' }
};

function criarMalhaFuturista(tipo, corHex) {
  let geometry;
  switch (tipo) {
    case 'torusKnot':
      geometry = new THREE.TorusKnotGeometry(0.65, 0.2, 96, 16);
      break;
    case 'octahedron':
      geometry = new THREE.OctahedronGeometry(0.95, 0);
      break;
    case 'torus':
      geometry = new THREE.TorusGeometry(0.75, 0.24, 16, 48);
      break;
    case 'icosahedron':
      geometry = new THREE.IcosahedronGeometry(0.95, 1);
      break;
    case 'dodecahedron':
      geometry = new THREE.DodecahedronGeometry(0.95, 0);
      break;
    case 'cone':
      geometry = new THREE.ConeGeometry(0.85, 1.4, 24);
      break;
    case 'box':
      geometry = new THREE.BoxGeometry(1.2, 1.2, 1.2);
      break;
    case 'sphere':
    default:
      geometry = new THREE.SphereGeometry(0.9, 32, 32);
      break;
  }

  const material = new THREE.MeshStandardMaterial({
    color: corHex,
    wireframe: true,
    emissive: corHex,
    emissiveIntensity: 0.35,
    roughness: 0.25,
    metalness: 0.85
  });

  return new THREE.Mesh(geometry, material);
}

export default function MapaFuturisticoPage({ mapaInicial }) {
  const router = useRouter();
  const mountRef = useRef(null);

  const mapaIdAtual = typeof router.query.mapaId === 'string'
    ? router.query.mapaId
    : mapaInicial?.id;

  const mapaAtual =
    MAPAS_15_ROBOS.find((m) => m.id === mapaIdAtual) ||
    mapaInicial ||
    MAPAS_15_ROBOS[0];

  const [robotName, setRobotName] = useState(
    mapaAtual?.robotName || roboChestNameManager.getName() || 'Robotoc'
  );

  useEffect(() => {
    if (!mapaAtual) return;
    const nomeAlvo = mapaAtual.robotName || 'Robotoc';
    setRobotName(nomeAlvo);
    roboChestNameManager.setName(nomeAlvo);
  }, [mapaAtual?.id]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container || !mapaAtual) return;

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 420;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#020617');
    scene.fog = new THREE.FogExp2('#020617', 0.08);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 0.5, 4.2);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    const ambient = new THREE.AmbientLight(0xffffff, 1.8);
    scene.add(ambient);

    const pointLight = new THREE.PointLight(0x00f0ff, 2.5, 20);
    pointLight.position.set(3, 4, 4);
    scene.add(pointLight);

    const grid = new THREE.GridHelper(16, 24, 0x0284c7, 0x0f172a);
    grid.position.y = -1.35;
    scene.add(grid);

    const tema = TEMAS_MAPA[mapaAtual.id] || TEMAS_MAPA.terrestre;
    const nucleoMesh = criarMalhaFuturista(tema.geometria, tema.corPrimaria);
    nucleoMesh.position.set(0, 0.25, 0);
    scene.add(nucleoMesh);

    const manager = new RoboChestNameManager(robotName, { openMode: 'none', autoAttachDom: false });
    const chestMat = new THREE.MeshStandardMaterial({
      name: 'chest_white',
      color: 0xf8fafc,
      roughness: 0.2,
      metalness: 0.8,
      side: THREE.DoubleSide
    });

    const chestGroup = new THREE.Group();
    const plateMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.1), chestMat);
    plateMesh.position.set(0, -0.75, 1.15);
    chestGroup.add(plateMesh);
    manager.applyToModel(chestGroup, robotName);
    scene.add(chestGroup);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 800;
      const h = container.clientHeight || 420;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    let animId;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      nucleoMesh.rotation.y += 0.008;
      nucleoMesh.rotation.x += 0.004;
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      manager.destroy();
      if (container && renderer.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, [mapaAtual?.id, robotName]);

  const trocarRobo = (novoNome) => {
    setRobotName(novoNome);
    roboChestNameManager.setName(novoNome);
  };

  const rotaOficial = mapaAtual.hrefOficial || mapaAtual.href;

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#020617', color: '#f8fafc', padding: '16px', fontFamily: 'system-ui, sans-serif' }}>
      <Head>
        <title>{mapaAtual.label} (Futurístico) | Emanuel.OS 3D</title>
      </Head>

      <header style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '12px', marginBottom: '14px', padding: '12px 16px', backgroundColor: '#0f172a', borderRadius: '12px', border: '1px solid #1e293b' }}>
        <div>
          <div style={{ fontSize: '11px', color: '#38bdf8', fontWeight: 'bold' }}>
            EMANUEL.OS • VERSÃO FUTURÍSTICA 3D
          </div>
          <h1 style={{ margin: '2px 0 0 0', fontSize: '20px' }}>{mapaAtual.label}</h1>
          <p style={{ margin: '4px 0 0 0', fontSize: '12px', color: '#94a3b8' }}>
            {mapaAtual.resumo}
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <Link
            href={rotaOficial}
            style={{
              padding: '6px 12px',
              borderRadius: '8px',
              border: '1px solid #38bdf8',
              backgroundColor: '#0284c7',
              color: '#fff',
              fontSize: '12px',
              fontWeight: 'bold',
              textDecoration: 'none'
            }}
          >
            🗺️ Mapa Oficial ({rotaOficial})
          </Link>
          <button
            type="button"
            onClick={() => trocarRobo('Robotoc')}
            style={{
              padding: '6px 12px',
              borderRadius: '8px',
              border: '1px solid #0284c7',
              backgroundColor: robotName === 'Robotoc' ? '#0284c7' : '#0f172a',
              color: '#fff',
              fontSize: '12px',
              fontWeight: 'bold',
              cursor: 'pointer'
            }}
          >
            🤖 Robotoc
          </button>
          <button
            type="button"
            onClick={() => trocarRobo('Vegatocnyx')}
            style={{
              padding: '6px 12px',
              borderRadius: '8px',
              border: '1px solid #ec4899',
              backgroundColor: robotName === 'Vegatocnyx' ? '#ec4899' : '#0f172a',
              color: '#fff',
              fontSize: '12px',
              fontWeight: 'bold',
              cursor: 'pointer'
            }}
          >
            ⚡ Vegatocnyx
          </button>
          <Link
            href="/"
            style={{
              padding: '6px 14px',
              borderRadius: '8px',
              backgroundColor: '#1e293b',
              border: '1px solid #334155',
              color: '#f8fafc',
              fontSize: '12px',
              fontWeight: 'bold',
              textDecoration: 'none'
            }}
          >
            ← Voltar ao Emanuel.OS
          </Link>
        </div>
      </header>

      <div
        ref={mountRef}
        style={{
          width: '100%',
          height: '440px',
          borderRadius: '14px',
          overflow: 'hidden',
          border: '1px solid rgba(0, 240, 255, 0.35)',
          marginBottom: '16px'
        }}
      />

      <nav style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '12px', border: '1px solid #1e293b' }}>
        <div style={{ fontSize: '11px', color: '#94a3b8', fontWeight: 'bold', marginBottom: '8px' }}>
          VERSÕES FUTURÍSTICAS DOS 15 MAPAS:
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
          {MAPAS_15_ROBOS.map((m) => {
            const ativo = m.id === mapaAtual.id;
            return (
              <Link
                key={m.id}
                href={m.hrefFuturistico}
                style={{
                  padding: '6px 10px',
                  borderRadius: '8px',
                  border: ativo ? '1px solid #00f0ff' : '1px solid #334155',
                  backgroundColor: ativo ? '#0284c7' : '#1e293b',
                  color: '#f8fafc',
                  fontSize: '11px',
                  fontWeight: 'bold',
                  textDecoration: 'none'
                }}
              >
                {m.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

export async function getStaticPaths() {
  const paths = MAPAS_15_ROBOS.map((mapa) => ({
    params: { mapaId: mapa.id }
  }));

  return {
    paths,
    fallback: false
  };
}

export async function getStaticProps({ params }) {
  const mapaInicial = MAPAS_15_ROBOS.find((m) => m.id === params.mapaId) || null;

  if (!mapaInicial) {
    return { notFound: true };
  }

  return {
    props: {
      mapaInicial
    }
  };
}