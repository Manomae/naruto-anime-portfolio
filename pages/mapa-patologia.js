import React, { useEffect, useRef, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import * as THREE from 'three';
import { jsPDF } from "jspdf";

// Importação do Gerenciador de Janelas Futuristas
import FuturisticWindowManager from '../components/FuturisticWindowManager';

export default function MapaPatologiaLaboratorio3D() {
  const mountRef = useRef(null);
  const sceneRef = useRef(null);
  const cameraRef = useRef(null);
  const bolaHolograficaMeshRef = useRef(null);
  const avatarGroupRef = useRef(null);
  const vegatocnyxGroupRef = useRef(null);
  const esferasLinks3DRef = useRef([]);

  // Estados de Interface e Diagnóstico
  const [filtroSistema, setFiltroSistema] = useState('todos');
  const [termoBusca, setTermoBusca] = useState('');
  const [sistemaSelecionado, setSistemaSelecionado] = useState(null);

  // Estados ROBOTOC DATA CENTER & ARQUITETURA 3D (ESTILO INDEX.JS)
  const [mostrarOverlayRobotoc, setMostrarOverlayRobotoc] = useState(false);
  const [arquiteturaAberta, setArquiteturaAberta] = useState(false);
  const [nuvemSelecionada, setNuvemSelecionada] = useState('google');

  // Novos Estados Futuristas (Robotoc & Vegatocnyx 3D + Lab HUD)
  const [unidadeAtiva, setUnidadeAtiva] = useState('dupla'); // 'dupla' | 'robotoc' | 'vegatocnyx'
  const [varreduraAtiva, setVarreduraAtiva] = useState(true);
  const [focoCamera, setFocoCamera] = useState('padrao'); // 'padrao' | 'core' | 'mascotes'

  // DADOS REAIS & REDES SOCIAIS EMANUEL DA SILVA
  const meusDadosReais = {
    nome: "Emanuel da Silva (Comando Central Emanuel.OS)",
    whatsapp: "5588981493989",
    whatsappFormatado: "(88) 98149-3989",
    email: "leeheroi123@gmail.com",
    tiktok: "https://www.tiktok.com/@emanueldasilva26",
    instagram: "https://www.instagram.com/emanuelsilva432",
    threads: "https://www.threads.net/@emanuelsilva432",
    github: "https://github.com/Manomae",
    facebook: "https://www.facebook.com/leeheroi.heroi",
    youtube: "https://youtube.com/@emanuelsilva2987?si=pd7120vlBFFa-6Hg"
  };

  // Redes Sociais Integradas Emanuel da Silva
  const redesOficiais = [
    { nome: 'YouTube', url: meusDadosReais.youtube, icone: '▶️' },
    { nome: 'TikTok', url: meusDadosReais.tiktok, icone: '🎵' },
    { nome: 'Instagram', url: meusDadosReais.instagram, icone: '📸' },
    { nome: 'Threads', url: meusDadosReais.threads, icone: '🧵' },
    { nome: 'GitHub', url: meusDadosReais.github, icone: '🐙' }
  ];

  // Base de Dados de Patologia e Análise Celular Educativa
  const catalogoBiologico = [
    {
      id: 'celular',
      nome: 'Núcleo Celular & Mitocôndrias',
      sistema: 'Celular',
      status: 'Homeostase Estável (99.4%)',
      biomarcadores: 'ATP Ótimo, Integridade de Membrana Preservada',
      detalhes: 'Monitoramento da respiração celular, síntese proteica e resposta a estresse oxidativo.',
      icone: '🧬',
      corHex: 0x00f0ff
    },
    {
      id: 'imune',
      nome: 'Sistema Imunológico & Leucócitos',
      sistema: 'Imunológico',
      status: 'Resposta Ativa Vigilante',
      biomarcadores: 'Linfócitos T & B Balanceados, Citocinas Regulares',
      detalhes: 'Vigilância imunológica de tecidos epiteliais e neutralização de agentes estranhos.',
      icone: '🛡️',
      corHex: 0x22c55e
    },
    {
      id: 'neural',
      nome: 'Sinapses & Rede Neuronal',
      sistema: 'Neural',
      status: 'Condução Sináptica 100%',
      biomarcadores: 'Neurotransmissores Dopamina/GABA Estáveis',
      detalhes: 'Mapeamento elétrico dos axônios e barreira hematoencefálica.',
      icone: '🧠',
      corHex: 0xa855f7
    },
    {
      id: 'cardio',
      nome: 'Microcirculação & Tecido Vascular',
      sistema: 'Cardiovascular',
      status: 'Perfusão Adequada (80 bpm)',
      biomarcadores: 'Hemoglobina Otimizada, Pressão Microvascular Normal',
      detalhes: 'Trocas gasosas e transporte de nutrientes nos leitos capilares.',
      icone: '🫀',
      corHex: 0xff007f
    }
  ];

  // ESTADO DE LINKS 3D ÓRBITA
  const [links3D] = useState([
    { id: 1, tipo: 'youtube', titulo: 'Canal YouTube Emanuel', url: meusDadosReais.youtube, icone: '▶️', nuvem: 'google' },
    { id: 2, tipo: 'tiktok', titulo: 'TikTok Emanuel', url: meusDadosReais.tiktok, icone: '🎵', nuvem: 'custom' },
    { id: 3, tipo: 'instagram', titulo: 'Instagram Oficial', url: meusDadosReais.instagram, icone: '📸', nuvem: 'apple' },
    { id: 4, tipo: 'github', titulo: 'Repositório GitHub', url: meusDadosReais.github, icone: '🐙', nuvem: 'microsoft' },
    { id: 5, tipo: 'whatsapp', titulo: 'Contato WhatsApp Direct', url: `https://api.whatsapp.com/send?phone=${meusDadosReais.whatsapp}`, icone: '💬', nuvem: 'google' },
    { id: 6, tipo: 'facebook', titulo: 'Facebook Oficial', url: meusDadosReais.facebook, icone: '📘', nuvem: 'microsoft' },
    { id: 7, tipo: 'threads', titulo: 'Threads Oficial', url: meusDadosReais.threads, icone: '🧵', nuvem: 'apple' }
  ]);

  const abrirLinkExternoSeguro = (url) => {
    if (url && typeof window !== 'undefined') {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  };

  // Configuração e Renderização 3D Three.js com Estilo Completo do Index.js + Vegatocnyx 3D
  useEffect(() => {
    if (!mountRef.current) return;

    const width = mountRef.current.clientWidth;
    const height = mountRef.current.clientHeight;

    const scene = new THREE.Scene();
    sceneRef.current = scene;
    scene.background = new THREE.Color(0x020617);

    const camera = new THREE.PerspectiveCamera(55, width / height, 0.1, 1000);
    camera.position.set(0, 0, 7.0);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    mountRef.current.appendChild(renderer.domElement);

    // Iluminação Holográfica e Data Center Cyberpunk
    const ambientLight = new THREE.AmbientLight(0x0f172a, 2.2);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.6);
    keyLight.position.set(-5, 8, 5);
    scene.add(keyLight);

    const pointCyan = new THREE.PointLight(0x00f0ff, 4.5, 50);
    pointCyan.position.set(-8, 8, 8);
    scene.add(pointCyan);

    const pointMagenta = new THREE.PointLight(0xff007f, 4.5, 50);
    pointMagenta.position.set(8, -6, 6);
    scene.add(pointMagenta);

    const pointBlue = new THREE.PointLight(0x38bdf8, 3.5, 40);
    pointBlue.position.set(-4, 4, 6);
    scene.add(pointBlue);

    // 🏬 ESTRUTURA 3D DO DATA CENTER GIGANTESCO DE DADOS (IGUAL AO INDEX.JS)
    const dataCenterGroup = new THREE.Group();

    // Piso Tátil com Grid Holográfico
    const floorGrid = new THREE.GridHelper(30, 30, 0x00f0ff, 0x1e293b);
    floorGrid.position.y = -2.5;
    dataCenterGroup.add(floorGrid);

    // Torres de Servidores (Racks 3D de Data Center)
    const rackGeo = new THREE.BoxGeometry(0.8, 4.5, 1.2);
    const rackMat = new THREE.MeshStandardMaterial({ color: 0x09090b, metalness: 0.9, roughness: 0.2 });
    const ledCyanMat = new THREE.MeshBasicMaterial({ color: 0x00f0ff });
    const ledMagentaMat = new THREE.MeshBasicMaterial({ color: 0xff007f });

    for (let row = -3; row <= 3; row += 2) {
      if (row === 0) continue;
      [-5, -8, 5, 8].forEach((zPos) => {
        const rackMesh = new THREE.Mesh(rackGeo, rackMat);
        rackMesh.position.set(row * 1.8, -0.25, zPos);
        dataCenterGroup.add(rackMesh);

        for (let l = -1.8; l <= 1.8; l += 0.4) {
          const ledGeo = new THREE.BoxGeometry(0.65, 0.05, 0.05);
          const ledMesh = new THREE.Mesh(ledGeo, (row + l) % 2 === 0 ? ledCyanMat : ledMagentaMat);
          ledMesh.position.set(row * 1.8, l, zPos + 0.61);
          dataCenterGroup.add(ledMesh);
        }
      });
    }
    scene.add(dataCenterGroup);

    // Partículas holográficas sutis ao redor do laboratório 3D
    const particleCount = 140;
    const particlePositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount * 3; i += 3) {
      particlePositions[i] = (Math.random() - 0.5) * 14;
      particlePositions[i + 1] = (Math.random() - 0.5) * 8;
      particlePositions[i + 2] = (Math.random() - 0.5) * 10;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: 0x38bdf8,
      size: 0.06,
      transparent: true,
      opacity: 0.7
    });
    const particlesMesh = new THREE.Points(particleGeo, particleMat);
    scene.add(particlesMesh);

    // 🧬 BOLA HOLOGRÁFICA PRINCIPAL DO CORE HISTOPATOLÓGICO
    const bolaGeometry = new THREE.IcosahedronGeometry(1.2, 4);
    const bolaMaterial = new THREE.MeshStandardMaterial({
      color: 0x00f0ff,
      wireframe: true,
      emissive: 0x00f0ff,
      emissiveIntensity: 0.65,
      transparent: true,
      opacity: 0.88
    });
    const bolaMesh = new THREE.Mesh(bolaGeometry, bolaMaterial);
    bolaMesh.position.set(2.2, 0, 0);
    scene.add(bolaMesh);
    bolaHolograficaMeshRef.current = bolaMesh;

    // Núcleo interno luminoso para dar profundidade futurista sem alterar o wireframe
    const innerCoreGeo = new THREE.OctahedronGeometry(0.55, 1);
    const innerCoreMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x00f0ff,
      emissiveIntensity: 0.5,
      metalness: 0.8,
      roughness: 0.2,
      transparent: true,
      opacity: 0.45
    });
    const innerCoreMesh = new THREE.Mesh(innerCoreGeo, innerCoreMat);
    innerCoreMesh.position.set(2.2, 0, 0);
    scene.add(innerCoreMesh);

    // Anéis de Escaneamento Microscópico
    const ringGeo = new THREE.TorusGeometry(1.8, 0.03, 16, 100);
    const ringMesh1 = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: 0xff007f, transparent: true, opacity: 0.55 }));
    ringMesh1.position.set(2.2, 0, 0);
    ringMesh1.rotation.x = Math.PI / 2.5;
    scene.add(ringMesh1);

    const ringMesh2 = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: 0x22c55e, transparent: true, opacity: 0.45 }));
    ringMesh2.position.set(2.2, 0, 0);
    ringMesh2.rotation.y = Math.PI / 3;
    scene.add(ringMesh2);

    // Esferas de Links 3D / Redes Sociais Órbita
    const linksGroup = new THREE.Group();
    esferasLinks3DRef.current = [];
    links3D.forEach((linkItem) => {
      const orbGeo = new THREE.SphereGeometry(0.22, 16, 16);
      const colorHex = linkItem.nuvem === 'google' ? 0x4285f4 :
                       linkItem.nuvem === 'apple' ? 0xffffff :
                       linkItem.nuvem === 'microsoft' ? 0x00a4ef : 0xff007f;

      const orbMat = new THREE.MeshStandardMaterial({ color: colorHex, emissive: colorHex, emissiveIntensity: 0.85 });
      const orbMesh = new THREE.Mesh(orbGeo, orbMat);
      orbMesh.userData = { url: linkItem.url, titulo: linkItem.titulo };
      linksGroup.add(orbMesh);
      esferasLinks3DRef.current.push(orbMesh);
    });
    scene.add(linksGroup);

    // 🤖 AVATAR ROBOTOC HUMANOIDE 3D (COMPLETO DO INDEX.JS)
    const avatarGroup = new THREE.Group();
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xd4a373, roughness: 0.4, metalness: 0.1 });
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.8 });
    const suitMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.2, metalness: 0.8 });
    const armorMat = new THREE.MeshStandardMaterial({ color: 0x00f0ff, roughness: 0.1, metalness: 0.9, emissive: 0x00f0ff, emissiveIntensity: 0.2 });
    const eyeMat = new THREE.MeshStandardMaterial({ color: 0x00f0ff, emissive: 0x00f0ff, emissiveIntensity: 0.9 });

    const headGeo = new THREE.SphereGeometry(0.42, 32, 32);
    headGeo.scale(1, 1.25, 1);
    const headMesh = new THREE.Mesh(headGeo, skinMat);
    headMesh.position.set(0, 2.3, 0);
    avatarGroup.add(headMesh);

    const hairGeo = new THREE.SphereGeometry(0.45, 16, 16);
    hairGeo.scale(1.02, 0.9, 1.05);
    const hairMesh = new THREE.Mesh(hairGeo, hairMat);
    hairMesh.position.set(0, 2.45, -0.05);
    avatarGroup.add(hairMesh);

    const eyeGeo = new THREE.SphereGeometry(0.05, 16, 16);
    const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
    leftEye.position.set(-0.14, 2.32, 0.38);
    const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
    rightEye.position.set(0.14, 2.32, 0.38);
    avatarGroup.add(leftEye);
    avatarGroup.add(rightEye);

    const neckGeo = new THREE.CylinderGeometry(0.15, 0.18, 0.3, 16);
    const neckMesh = new THREE.Mesh(neckGeo, suitMat);
    neckMesh.position.set(0, 1.95, 0);
    avatarGroup.add(neckMesh);

    const chestGeo = new THREE.BoxGeometry(0.9, 0.8, 0.5);
    const chestMesh = new THREE.Mesh(chestGeo, suitMat);
    chestMesh.position.set(0, 1.45, 0);
    avatarGroup.add(chestMesh);

    const plateGeo = new THREE.BoxGeometry(0.7, 0.5, 0.08);
    const plateMesh = new THREE.Mesh(plateGeo, armorMat);
    plateMesh.position.set(0, 1.5, 0.24);
    avatarGroup.add(plateMesh);

    const shoulderGeo = new THREE.SphereGeometry(0.22, 16, 16);
    const leftShoulder = new THREE.Mesh(shoulderGeo, armorMat);
    leftShoulder.position.set(-0.55, 1.7, 0);
    const rightShoulder = new THREE.Mesh(shoulderGeo, armorMat);
    rightShoulder.position.set(0.55, 1.7, 0);
    avatarGroup.add(leftShoulder);
    avatarGroup.add(rightShoulder);

    const armGeo = new THREE.CylinderGeometry(0.12, 0.1, 0.8, 16);
    const leftArm = new THREE.Mesh(armGeo, suitMat);
    leftArm.position.set(-0.55, 1.2, 0);
    const rightArm = new THREE.Mesh(armGeo, suitMat);
    rightArm.position.set(0.55, 1.2, 0);
    avatarGroup.add(leftArm);
    avatarGroup.add(rightArm);

    avatarGroup.position.set(-2.6, -1.2, 0);
    scene.add(avatarGroup);
    avatarGroupRef.current = avatarGroup;

    // ✨ MASCOTE VEGATOCNYX 3D FUTURISTA (BRANCO, NÍQUEL E AZUL)
    const vegatocnyxGroup = new THREE.Group();
    const vWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.2, metalness: 0.35 });
    const vNickelMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.18, metalness: 0.88 });
    const vBlueMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.15, metalness: 0.6, emissive: 0x0284c7, emissiveIntensity: 0.45 });
    const vVisorEyeMat = new THREE.MeshStandardMaterial({ color: 0x7dd3fc, emissive: 0x38bdf8, emissiveIntensity: 1.0 });

    // Cabeça arredondada futurista + coroa/antenas de níquel e azul
    const vHeadGeo = new THREE.SphereGeometry(0.38, 28, 28);
    vHeadGeo.scale(1.04, 1.12, 0.98);
    const vHeadMesh = new THREE.Mesh(vHeadGeo, vWhiteMat);
    vHeadMesh.position.set(0, 2.22, 0);
    vegatocnyxGroup.add(vHeadMesh);

    const vCrownGeo = new THREE.TorusGeometry(0.28, 0.03, 12, 40);
    const vCrownMesh = new THREE.Mesh(vCrownGeo, vNickelMat);
    vCrownMesh.position.set(0, 2.52, 0);
    vCrownMesh.rotation.x = Math.PI / 2.2;
    vegatocnyxGroup.add(vCrownMesh);

    const vEarGeo = new THREE.ConeGeometry(0.11, 0.34, 16);
    const vLeftEar = new THREE.Mesh(vEarGeo, vNickelMat);
    vLeftEar.position.set(-0.32, 2.48, 0);
    vLeftEar.rotation.z = 0.35;
    const vRightEar = new THREE.Mesh(vEarGeo, vNickelMat);
    vRightEar.position.set(0.32, 2.48, 0);
    vRightEar.rotation.z = -0.35;
    vegatocnyxGroup.add(vLeftEar);
    vegatocnyxGroup.add(vRightEar);

    const vEyeGeo = new THREE.SphereGeometry(0.055, 16, 16);
    const vLeftEye = new THREE.Mesh(vEyeGeo, vVisorEyeMat);
    vLeftEye.position.set(-0.13, 2.24, 0.34);
    const vRightEye = new THREE.Mesh(vEyeGeo, vVisorEyeMat);
    vRightEye.position.set(0.13, 2.24, 0.34);
    vegatocnyxGroup.add(vLeftEye);
    vegatocnyxGroup.add(vRightEye);

    // Pescoço e tronco elegante com núcleo azul
    const vNeckGeo = new THREE.CylinderGeometry(0.12, 0.15, 0.25, 16);
    const vNeckMesh = new THREE.Mesh(vNeckGeo, vNickelMat);
    vNeckMesh.position.set(0, 1.88, 0);
    vegatocnyxGroup.add(vNeckMesh);

    const vTorsoGeo = new THREE.CylinderGeometry(0.32, 0.44, 0.85, 24);
    const vTorsoMesh = new THREE.Mesh(vTorsoGeo, vWhiteMat);
    vTorsoMesh.position.set(0, 1.4, 0);
    vegatocnyxGroup.add(vTorsoMesh);

    const vCoreGeo = new THREE.OctahedronGeometry(0.15, 1);
    const vCoreMesh = new THREE.Mesh(vCoreGeo, vBlueMat);
    vCoreMesh.position.set(0, 1.52, 0.28);
    vegatocnyxGroup.add(vCoreMesh);

    // Ombros e braços estilizados
    const vShoulderGeo = new THREE.SphereGeometry(0.16, 16, 16);
    const vLeftShoulder = new THREE.Mesh(vShoulderGeo, vBlueMat);
    vLeftShoulder.position.set(-0.46, 1.68, 0);
    const vRightShoulder = new THREE.Mesh(vShoulderGeo, vBlueMat);
    vRightShoulder.position.set(0.46, 1.68, 0);
    vegatocnyxGroup.add(vLeftShoulder);
    vegatocnyxGroup.add(vRightShoulder);

    const vArmGeo = new THREE.CylinderGeometry(0.09, 0.07, 0.72, 16);
    const vLeftArm = new THREE.Mesh(vArmGeo, vNickelMat);
    vLeftArm.position.set(-0.48, 1.24, 0);
    vLeftArm.rotation.z = 0.08;
    const vRightArm = new THREE.Mesh(vArmGeo, vNickelMat);
    vRightArm.position.set(0.48, 1.24, 0);
    vRightArm.rotation.z = -0.08;
    vegatocnyxGroup.add(vLeftArm);
    vegatocnyxGroup.add(vRightArm);

    // Anel holográfico de suporte embaixo da Vegatocnyx
    const vHaloGeo = new THREE.TorusGeometry(0.55, 0.02, 12, 50);
    const vHaloMesh = new THREE.Mesh(vHaloGeo, vBlueMat);
    vHaloMesh.position.set(0, 0.92, 0);
    vHaloMesh.rotation.x = Math.PI / 2;
    vegatocnyxGroup.add(vHaloMesh);

    vegatocnyxGroup.position.set(-0.75, -1.15, 0.35);
    scene.add(vegatocnyxGroup);
    vegatocnyxGroupRef.current = vegatocnyxGroup;

    // Clique e Interação nos Elementos 3D
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    const handleClick = (event) => {
      if (!mountRef.current) return;
      const rect = mountRef.current.getBoundingClientRect();
      mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(mouse, camera);

      const intersectsOrbs = raycaster.intersectObjects(esferasLinks3DRef.current);
      const intersectsAvatar = avatarGroupRef.current ? raycaster.intersectObjects(avatarGroupRef.current.children, true) : [];
      const intersectsVegatocnyx = vegatocnyxGroupRef.current ? raycaster.intersectObjects(vegatocnyxGroupRef.current.children, true) : [];

      if (intersectsOrbs.length > 0) {
        const hitOrb = intersectsOrbs[0].object;
        if (hitOrb.userData && hitOrb.userData.url) {
          abrirLinkExternoSeguro(hitOrb.userData.url);
        }
      } else if (intersectsAvatar.length > 0) {
        setUnidadeAtiva('robotoc');
        setArquiteturaAberta(true);
        setMostrarOverlayRobotoc(false);
      } else if (intersectsVegatocnyx.length > 0) {
        setUnidadeAtiva('vegatocnyx');
        setMostrarOverlayRobotoc(true);
        setArquiteturaAberta(false);
      }
    };

    const domContainer = mountRef.current;
    domContainer.addEventListener('click', handleClick);

    let frameId;
    const clock = new THREE.Clock();

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const elapsedTime = clock.getElapsedTime();
      const velocidade = varreduraAtiva ? 1.45 : 1.0;

      // Suavização de câmera conforme o foco selecionado
      const targetCamPos =
        focoCamera === 'core'
          ? new THREE.Vector3(1.6, 0.3, 5.6)
          : focoCamera === 'mascotes'
          ? new THREE.Vector3(-1.5, 0.2, 5.2)
          : new THREE.Vector3(0, 0, 7.0);
      camera.position.lerp(targetCamPos, 0.05);

      particlesMesh.rotation.y = elapsedTime * 0.03 * velocidade;

      if (bolaHolograficaMeshRef.current) {
        bolaHolograficaMeshRef.current.rotation.y += 0.008 * velocidade;
        bolaHolograficaMeshRef.current.rotation.x += 0.004 * velocidade;
        bolaHolograficaMeshRef.current.position.y = Math.sin(elapsedTime * 2) * 0.15;

        innerCoreMesh.position.y = bolaHolograficaMeshRef.current.position.y;
        innerCoreMesh.rotation.y -= 0.015 * velocidade;
        innerCoreMesh.rotation.z += 0.01 * velocidade;

        ringMesh1.position.y = bolaHolograficaMeshRef.current.position.y;
        ringMesh2.position.y = bolaHolograficaMeshRef.current.position.y;
        ringMesh1.rotation.z = elapsedTime * 0.2 * velocidade;
        ringMesh2.rotation.x = elapsedTime * 0.25 * velocidade;

        esferasLinks3DRef.current.forEach((m, idx) => {
          const angle = elapsedTime * 0.8 * velocidade + (idx * (Math.PI * 2 / esferasLinks3DRef.current.length));
          m.position.x = bolaHolograficaMeshRef.current.position.x + Math.cos(angle) * 2.2;
          m.position.z = bolaHolograficaMeshRef.current.position.z + Math.sin(angle) * 2.2;
          m.position.y = bolaHolograficaMeshRef.current.position.y + Math.sin(elapsedTime * 2 + idx) * 0.4;
        });
      }

      if (avatarGroupRef.current) {
        avatarGroupRef.current.position.y = -1.2 + Math.sin(elapsedTime * 1.5) * 0.05;
        avatarGroupRef.current.rotation.y = Math.sin(elapsedTime * 0.6) * 0.12;
      }

      if (vegatocnyxGroupRef.current) {
        vegatocnyxGroupRef.current.position.y = -1.15 + Math.cos(elapsedTime * 1.8) * 0.07;
        vegatocnyxGroupRef.current.rotation.y = -Math.sin(elapsedTime * 0.7) * 0.16;
        vCoreMesh.rotation.y += 0.025 * velocidade;
        vCrownMesh.rotation.z = elapsedTime * 0.5;
      }

      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!mountRef.current) return;
      const w = mountRef.current.clientWidth;
      const h = mountRef.current.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('resize', handleResize);
      domContainer.removeEventListener('click', handleClick);
      if (mountRef.current && renderer.domElement) {
        mountRef.current.removeChild(renderer.domElement);
      }
    };
  }, [links3D, varreduraAtiva, focoCamera]);

  // Exportar Laudo Laboratorial em PDF
  const exportarLaudoPDF = () => {
    const doc = new jsPDF();

    doc.setFillColor(8, 15, 30);
    doc.rect(0, 0, 210, 32, 'F');

    doc.setTextColor(0, 240, 255);
    doc.setFontSize(16);
    doc.setFont(undefined, 'bold');
    doc.text("LABORATÓRIO DIGITAL & MAPA DE PATOLOGIA 3D", 14, 18);

    doc.setFontSize(9);
    doc.setTextColor(255, 255, 255);
    doc.text("SISTEMA DE ANÁLISE INTEGRADO AO MAPA DE RESSONÂNCIA | EMANUEL.OS", 14, 26);

    doc.setTextColor(30, 41, 59);
    doc.setFontSize(12);
    doc.text("DIAGNÓSTICO E MONITORAMENTO DE SISTEMAS BIOLÓGICOS", 14, 44);

    let yPos = 54;
    catalogoBiologico.forEach((item, index) => {
      doc.setFontSize(10);
      doc.setFont(undefined, 'bold');
      doc.setTextColor(15, 23, 42);
      doc.text(`${index + 1}. ${item.nome} (${item.sistema})`, 14, yPos);

      doc.setFontSize(9);
      doc.setFont(undefined, 'normal');
      doc.setTextColor(51, 65, 85);
      doc.text(`Status: ${item.status}`, 14, yPos + 6);
      doc.text(`Biomarcadores: ${item.biomarcadores}`, 14, yPos + 12);
      const detalhesLinhas = doc.splitTextToSize(`Observações: ${item.detalhes}`, 180);
      doc.text(detalhesLinhas, 14, yPos + 18);

      yPos += 28 + (detalhesLinhas.length * 4);
    });

    doc.save("EmanuelOS_Laudo_Patologia_Laboratorio.pdf");
  };

  const itensFiltrados = catalogoBiologico.filter(item => {
    const correspondeFiltro = filtroSistema === 'todos' || item.sistema.toLowerCase() === filtroSistema.toLowerCase();
    const correspondeBusca = item.nome.toLowerCase().includes(termoBusca.toLowerCase()) || item.biomarcadores.toLowerCase().includes(termoBusca.toLowerCase());
    return correspondeFiltro && correspondeBusca;
  });

  return (
    <div style={{
      width: '100vw',
      height: '100vh',
      backgroundColor: '#030712',
      backgroundImage: 'radial-gradient(circle at top, #0f172a 0%, #030712 65%, #010409 100%)',
      color: '#fff',
      fontFamily: 'system-ui, -apple-system, sans-serif',
      position: 'relative',
      overflow: 'hidden'
    }}>
      <Head>
        <title>Mapa de Patologia & Laboratório 3D | Emanuel.OS & ROBOTOC DATA CENTER</title>
      </Head>

      {/* HEADER PRINCIPAL COM NAVEGAÇÃO, ROBOTOC, VEGATOCNYX E REDES */}
      <header style={{ position: 'absolute', top: '15px', left: '20px', right: '20px', zIndex: 100, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <Link href="/" style={{
            padding: '8px 14px', backgroundColor: 'rgba(15, 23, 42, 0.85)',
            border: '1px solid #00f0ff', color: '#00f0ff', borderRadius: '10px',
            textDecoration: 'none', fontWeight: 'bold', fontSize: '11px',
            boxShadow: '0 0 15px rgba(0, 240, 255, 0.25)'
          }}>
            ⬅ Voltar ao Core
          </Link>

          <Link href="/mapa-ressonancia" style={{
            padding: '8px 14px', backgroundColor: 'rgba(16, 185, 129, 0.2)',
            border: '1px solid #10b981', color: '#34d399', borderRadius: '10px',
            textDecoration: 'none', fontWeight: 'bold', fontSize: '11px',
            boxShadow: '0 0 15px rgba(16, 185, 129, 0.3)'
          }}>
            🧠 Conectar à RM 3D
          </Link>

          <button onClick={() => setMostrarOverlayRobotoc(!mostrarOverlayRobotoc)} style={{ padding: '8px 14px', backgroundColor: '#00f0ff', color: '#000', border: 'none', borderRadius: '10px', fontWeight: 'bold', fontSize: '11px', cursor: 'pointer', boxShadow: '0 0 14px rgba(0,240,255,0.35)' }}>
            🤖 ROBOTOC HUD
          </button>

          <button
            onClick={() => {
              setUnidadeAtiva(prev => prev === 'vegatocnyx' ? 'dupla' : 'vegatocnyx');
              setFocoCamera(prev => prev === 'mascotes' ? 'padrao' : 'mascotes');
            }}
            style={{
              padding: '8px 14px',
              background: 'linear-gradient(90deg, rgba(248,250,252,0.95), rgba(56,189,248,0.95))',
              color: '#020617',
              border: '1px solid #7dd3fc',
              borderRadius: '10px',
              fontWeight: 'bold',
              fontSize: '11px',
              cursor: 'pointer',
              boxShadow: '0 0 14px rgba(56,189,248,0.4)'
            }}
          >
            ✨ VEGATOCNYX 3D
          </button>

          <button onClick={() => setArquiteturaAberta(!arquiteturaAberta)} style={{ padding: '8px 14px', backgroundColor: '#ff007f', color: '#fff', border: 'none', borderRadius: '10px', fontWeight: 'bold', fontSize: '11px', cursor: 'pointer', boxShadow: '0 0 14px rgba(255,0,127,0.35)' }}>
            🏛️ DATA CENTER 3D
          </button>
        </div>

        {/* REDES SOCIAIS INTEGRADAS EMANUEL DA SILVA */}
        <div style={{ display: 'flex', gap: '6px', overflowX: 'auto' }}>
          {redesOficiais.map((r, i) => (
            <a key={i} href={r.url} target="_blank" rel="noreferrer" style={{ padding: '6px 10px', backgroundColor: 'rgba(15, 23, 42, 0.9)', border: '1px solid #334155', color: '#fff', borderRadius: '8px', textDecoration: 'none', fontSize: '10px', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <span>{r.icone}</span> {r.nome}
            </a>
          ))}
        </div>
      </header>

      {/* THREE.JS CANVAS */}
      <div ref={mountRef} style={{ width: '100%', height: '100%', position: 'absolute', top: 0, left: 0 }} />

      {/* PAINEL ESQUERDO: FILTROS, PESQUISA E CONTROLES FUTURISTAS */}
      <div style={{
        position: 'absolute', top: '75px', left: '20px', width: '325px',
        backgroundColor: 'rgba(8, 15, 30, 0.88)', backdropFilter: 'blur(20px)',
        border: '1px solid rgba(56, 189, 248, 0.45)', borderRadius: '16px', padding: '16px',
        boxShadow: '0 0 32px rgba(0, 240, 255, 0.18)', zIndex: 10
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
          <span style={{ fontSize: '11px', color: '#00f0ff', fontWeight: 'bold' }}>
            🔍 PESQUISA & FILTRO DE SISTEMAS
          </span>
          <span style={{ fontSize: '9px', color: '#7dd3fc', fontFamily: 'monospace' }}>
            {unidadeAtiva.toUpperCase()}
          </span>
        </div>

        <input
          type="text"
          placeholder="Pesquisar tecido, célula, biomarcador..."
          value={termoBusca}
          onChange={(e) => setTermoBusca(e.target.value)}
          style={{
            width: '100%', padding: '9px 12px', backgroundColor: '#020617',
            border: '1px solid #334155', borderRadius: '8px', color: '#fff',
            fontSize: '11px', outline: 'none', marginBottom: '10px', boxSizing: 'border-box'
          }}
        />

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px', marginBottom: '12px' }}>
          {['todos', 'celular', 'imunológico', 'neural', 'cardiovascular'].map(filtro => (
            <button
              key={filtro}
              onClick={() => setFiltroSistema(filtro)}
              style={{
                padding: '6px', borderRadius: '6px', border: '1px solid #00f0ff',
                backgroundColor: filtroSistema === filtro ? '#00f0ff' : 'transparent',
                color: filtroSistema === filtro ? '#000' : '#00f0ff',
                fontSize: '9px', fontWeight: 'bold', cursor: 'pointer', textTransform: 'capitalize'
              }}
            >
              {filtro}
            </button>
          ))}
        </div>

        {/* BARRA DE FUNÇÕES FUTURISTAS (CÂMERA & VARREDURA) */}
        <div style={{
          backgroundColor: 'rgba(2, 6, 23, 0.85)',
          border: '1px solid rgba(148, 163, 184, 0.25)',
          borderRadius: '10px',
          padding: '10px',
          marginBottom: '12px'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <span style={{ fontSize: '9px', color: '#cbd5e1', fontWeight: 'bold' }}>⚡ CÂMERA & VARREDURA 3D</span>
            <button
              onClick={() => setVarreduraAtiva(!varreduraAtiva)}
              style={{
                padding: '3px 8px',
                borderRadius: '999px',
                border: '1px solid #38bdf8',
                backgroundColor: varreduraAtiva ? 'rgba(56, 189, 248, 0.22)' : 'transparent',
                color: varreduraAtiva ? '#7dd3fc' : '#94a3b8',
                fontSize: '8px',
                fontWeight: 'bold',
                cursor: 'pointer'
              }}
            >
              {varreduraAtiva ? 'PULSO ATIVO' : 'PULSO NORMAL'}
            </button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '5px' }}>
            {[
              { id: 'padrao', label: 'Lab Geral' },
              { id: 'core', label: 'Core 3D' },
              { id: 'mascotes', label: 'Mascotes' }
            ].map((cam) => (
              <button
                key={cam.id}
                onClick={() => setFocoCamera(cam.id)}
                style={{
                  padding: '5px 4px',
                  borderRadius: '6px',
                  border: '1px solid #334155',
                  backgroundColor: focoCamera === cam.id ? '#1e293b' : 'transparent',
                  color: focoCamera === cam.id ? '#38bdf8' : '#94a3b8',
                  fontSize: '9px',
                  fontWeight: 'bold',
                  cursor: 'pointer'
                }}
              >
                {cam.label}
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={exportarLaudoPDF}
          style={{
            width: '100%', padding: '10px', backgroundColor: '#ff007f', color: '#fff',
            border: 'none', borderRadius: '8px', fontWeight: 'bold', fontSize: '10px',
            cursor: 'pointer', boxShadow: '0 0 15px rgba(255, 0, 127, 0.4)'
          }}
        >
          📄 Exportar Laudo de Laboratório (.PDF)
        </button>
      </div>

      {/* PAINEL DIREITO: MONITORAMENTO DE TECIDOS, DETALHE E PATOLOGIA */}
      <div style={{
        position: 'absolute', top: '75px', right: '20px', width: '365px',
        maxHeight: 'calc(100vh - 120px)', overflowY: 'auto',
        backgroundColor: 'rgba(8, 15, 30, 0.88)', backdropFilter: 'blur(20px)',
        border: '1px solid rgba(255, 0, 127, 0.45)', borderRadius: '16px', padding: '16px',
        boxShadow: '0 0 32px rgba(255, 0, 127, 0.18)', zIndex: 10
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
          <h3 style={{ margin: 0, fontSize: '13px', color: '#ff007f', fontWeight: 'bold' }}>
            📊 MONITORAMENTO HISTOPATOLÓGICO
          </h3>
          <span style={{ fontSize: '9px', color: '#22c55e', fontFamily: 'monospace' }}>ONLINE</span>
        </div>

        {sistemaSelecionado && (
          <div style={{
            background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.95), rgba(30, 41, 59, 0.75))',
            border: '1px solid #38bdf8',
            borderRadius: '12px',
            padding: '12px',
            marginBottom: '12px'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
              <strong style={{ fontSize: '11px', color: '#7dd3fc' }}>
                {sistemaSelecionado.icone} Foco: {sistemaSelecionado.nome}
              </strong>
              <button
                onClick={() => setSistemaSelecionado(null)}
                style={{ background: 'none', border: 'none', color: '#94a3b8', fontSize: '12px', cursor: 'pointer' }}
              >
                ✕
              </button>
            </div>
            <div style={{ fontSize: '10px', color: '#e2e8f0', marginBottom: '4px' }}>
              <b>Biomarcadores:</b> {sistemaSelecionado.biomarcadores}
            </div>
            <div style={{ fontSize: '9px', color: '#34d399' }}>
              <b>Estado Clínico:</b> {sistemaSelecionado.status}
            </div>
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {itensFiltrados.map((item) => {
            const estaSelecionado = sistemaSelecionado?.id === item.id;
            return (
              <div
                key={item.id}
                onClick={() => setSistemaSelecionado(item)}
                style={{
                  backgroundColor: estaSelecionado ? '#0f172a' : '#020617',
                  border: estaSelecionado ? '1px solid #38bdf8' : '1px solid #1e293b',
                  borderRadius: '10px', padding: '12px', cursor: 'pointer',
                  transition: 'border-color 0.2s'
                }}
                onMouseEnter={(e) => e.currentTarget.style.borderColor = '#00f0ff'}
                onMouseLeave={(e) => e.currentTarget.style.borderColor = estaSelecionado ? '#38bdf8' : '#1e293b'}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                  <strong style={{ fontSize: '11px', color: '#fff' }}>{item.icone} {item.nome}</strong>
                  <span style={{ fontSize: '9px', color: '#38bdf8' }}>{item.sistema}</span>
                </div>
                <span style={{ fontSize: '9px', color: '#22c55e', display: 'block', marginBottom: '4px' }}>
                  ● {item.status}
                </span>
                <p style={{ margin: 0, fontSize: '10px', color: '#94a3b8', lineHeight: '1.3' }}>
                  {item.detalhes}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* 🤖 OVERLAY ROBOTOC & VEGATOCNYX DATA CENTER (IGUAL AO INDEX.JS) */}
      {mostrarOverlayRobotoc && (
        <div style={{ position: 'fixed', top: '15%', left: '50%', transform: 'translateX(-50%)', backgroundColor: 'rgba(8,15,30,0.96)', border: '2px solid #00f0ff', borderRadius: '16px', padding: '18px', zIndex: 1000, width: '390px', color: '#fff', boxShadow: '0 0 30px rgba(0,240,255,0.4)', backdropFilter: 'blur(20px)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #00f0ff', paddingBottom: '8px', marginBottom: '10px' }}>
            <h3 style={{ margin: 0, fontSize: '13px', color: '#00f0ff', fontWeight: 'bold' }}>🤖 ROBOTOC & VEGATOCNYX DATA CENTER</h3>
            <button onClick={() => setMostrarOverlayRobotoc(false)} style={{ background: 'none', border: 'none', color: '#ff007f', fontSize: '16px', cursor: 'pointer' }}>✕</button>
          </div>
          <div style={{ display: 'flex', gap: '6px', marginBottom: '10px' }}>
            <button onClick={() => setNuvemSelecionada('google')} style={{ flex: 1, padding: '6px', borderRadius: '6px', border: 'none', backgroundColor: nuvemSelecionada === 'google' ? '#4285f4' : '#1e293b', color: '#fff', fontSize: '9px', fontWeight: 'bold', cursor: 'pointer' }}>Google Drive</button>
            <button onClick={() => setNuvemSelecionada('apple')} style={{ flex: 1, padding: '6px', borderRadius: '6px', border: 'none', backgroundColor: nuvemSelecionada === 'apple' ? '#fff' : '#1e293b', color: nuvemSelecionada === 'apple' ? '#000' : '#fff', fontSize: '9px', fontWeight: 'bold', cursor: 'pointer' }}>iCloud</button>
            <button onClick={() => setNuvemSelecionada('microsoft')} style={{ flex: 1, padding: '6px', borderRadius: '6px', border: 'none', backgroundColor: nuvemSelecionada === 'microsoft' ? '#00a4ef' : '#1e293b', color: '#fff', fontSize: '9px', fontWeight: 'bold', cursor: 'pointer' }}>OneDrive</button>
          </div>
          <p style={{ fontSize: '10px', color: '#cbd5e1', marginBottom: '6px' }}>
            <b>Robotoc</b> (núcleo tático/analítico) e <b>Vegatocnyx</b> (suporte biomolecular branco, níquel e azul) em sincronia com a nuvem <b>{nuvemSelecionada.toUpperCase()}</b>.
          </p>
          <p style={{ fontSize: '10px', color: '#94a3b8', margin: 0 }}>
            Sincronização histopatológica e biomarcadores integrados aos servidores de Emanuel da Silva.
          </p>
        </div>
      )}

      {/* 🏛️ ARQUITETURA DATA CENTER 3D & REDES SOCIAIS (IGUAL AO INDEX.JS) */}
      {arquiteturaAberta && (
        <div style={{ position: 'fixed', bottom: '20px', right: '20px', backgroundColor: 'rgba(7,12,28,0.96)', border: '2px solid #ff007f', borderRadius: '16px', padding: '16px', zIndex: 1000, width: '340px', color: '#fff', boxShadow: '0 0 25px rgba(255,0,127,0.4)', backdropFilter: 'blur(20px)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
            <h3 style={{ margin: 0, fontSize: '12px', color: '#ff007f', fontWeight: 'bold' }}>🏛️ ARQUITETURA DATA CENTER 3D</h3>
            <button onClick={() => setArquiteturaAberta(false)} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}>✕</button>
          </div>

          <div style={{ fontSize: '10px', color: '#cbd5e1', display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '12px' }}>
            <div>• <b>Nó Patologia & Lab:</b> Ativo (Histopatologia + Vegatocnyx)</div>
            <div>• <b>Nó Ressonância 3D:</b> Conectado (3.0 Tesla)</div>
            <div>• <b>Nó Orkut Social 3D:</b> Conectado (Rede Unificada)</div>
          </div>

          <span style={{ fontSize: '10px', color: '#00f0ff', fontWeight: 'bold', display: 'block', marginBottom: '6px' }}>
            🔗 REDES SOCIAIS MESTRES (EMANUEL DA SILVA):
          </span>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', maxHeight: '140px', overflowY: 'auto' }}>
            <a href={meusDadosReais.youtube} target="_blank" rel="noreferrer" style={{ padding: '6px 8px', backgroundColor: 'rgba(255, 0, 0, 0.15)', border: '1px solid #ff0000', color: '#ff4d4d', borderRadius: '6px', textDecoration: 'none', fontSize: '10px', fontWeight: 'bold' }}>▶️ Canal YouTube Oficial</a>
            <a href={meusDadosReais.tiktok} target="_blank" rel="noreferrer" style={{ padding: '6px 8px', backgroundColor: 'rgba(0, 0, 0, 0.4)', border: '1px solid #00f0ff', color: '#00f0ff', borderRadius: '6px', textDecoration: 'none', fontSize: '10px', fontWeight: 'bold' }}>🎵 TikTok Oficial</a>
            <a href={meusDadosReais.instagram} target="_blank" rel="noreferrer" style={{ padding: '6px 8px', backgroundColor: 'rgba(255, 0, 150, 0.1)', border: '1px solid #ff0099', color: '#ff0099', borderRadius: '6px', textDecoration: 'none', fontSize: '10px', fontWeight: 'bold' }}>📸 Instagram Oficial</a>
            <a href={`https://api.whatsapp.com/send?phone=${meusDadosReais.whatsapp}`} target="_blank" rel="noreferrer" style={{ padding: '6px 8px', backgroundColor: 'rgba(0, 255, 102, 0.1)', border: '1px solid #00ff66', color: '#00ff66', borderRadius: '6px', textDecoration: 'none', fontSize: '10px', fontWeight: 'bold' }}>💬 WhatsApp Direct</a>
            <a href={meusDadosReais.github} target="_blank" rel="noreferrer" style={{ padding: '6px 8px', backgroundColor: '#18181b', border: '1px solid rgba(255,255,255,0.2)', color: '#fff', borderRadius: '6px', textDecoration: 'none', fontSize: '10px', fontWeight: 'bold' }}>🐙 GitHub Principal</a>
          </div>
        </div>
      )}

      <FuturisticWindowManager />
    </div>
  );
}