import React, { useEffect, useRef, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import * as THREE from 'three';

// =========================================================================================
// 🌍 DADOS DOS PAÍSES (MAIORES E MENORES VALORES DA LISTA FORNECIDA)
// =========================================================================================
const PAISES_LISTA = [
  // Top 30 - Maiores valores
  { id: 'monaco', nome: 'Mônaco', valor: 288002, obs: '(BM)', continente: 'Europa', grupo: 'topo', lat: 43.7384, lng: 7.4246 },
  { id: 'liechtenstein', nome: 'Liechtenstein', valor: 230417, obs: '', continente: 'Europa', grupo: 'topo', lat: 47.166, lng: 9.5554 },
  { id: 'luxemburgo', nome: 'Luxemburgo', valor: 155733, obs: '', continente: 'Europa', grupo: 'topo', lat: 49.8153, lng: 6.1296 },
  { id: 'irlanda', nome: 'Irlanda', valor: 127837, obs: '', continente: 'Europa', grupo: 'topo', lat: 53.1424, lng: -7.6921 },
  { id: 'suica', nome: 'Suíça', valor: 124478, obs: '', continente: 'Europa', grupo: 'topo', lat: 46.8182, lng: 8.2275 },
  { id: 'noruega', nome: 'Noruega', valor: 115188, obs: '', continente: 'Europa', grupo: 'topo', lat: 60.472, lng: 8.4689 },
  { id: 'singapura', nome: 'Singapura', valor: 109117, obs: '', continente: 'Ásia', grupo: 'topo', lat: 1.3521, lng: 103.8198 },
  { id: 'islandia', nome: 'Islândia', valor: 107464, obs: '', continente: 'Europa', grupo: 'topo', lat: 64.9631, lng: -19.0208 },
  { id: 'eua', nome: 'Estados Unidos', valor: 95212, obs: '', continente: 'América do Norte', grupo: 'topo', lat: 37.0902, lng: -95.7129 },
  { id: 'dinamarca', nome: 'Dinamarca', valor: 82714, obs: '', continente: 'Europa', grupo: 'topo', lat: 56.2639, lng: 9.5018 },
  { id: 'paises-baixos', nome: 'Países Baixos', valor: 78535, obs: '', continente: 'Europa', grupo: 'topo', lat: 52.1326, lng: 5.2913 },
  { id: 'australia', nome: 'Austrália', valor: 75172, obs: '', continente: 'Oceania', grupo: 'topo', lat: -25.2744, lng: 133.7751 },
  { id: 'israel', nome: 'Israel', valor: 72441, obs: '', continente: 'Ásia', grupo: 'topo', lat: 31.0461, lng: 34.8516 },
  { id: 'san-marino', nome: 'San Marino', valor: 70662, obs: '', continente: 'Europa', grupo: 'topo', lat: 43.9424, lng: 12.4578 },
  { id: 'suecia', nome: 'Suécia', valor: 69244, obs: '', continente: 'Europa', grupo: 'topo', lat: 60.1282, lng: 18.6435 },
  { id: 'austria', nome: 'Áustria', valor: 67020, obs: '', continente: 'Europa', grupo: 'topo', lat: 47.5162, lng: 14.5501 },
  { id: 'alemanha', nome: 'Alemanha', valor: 65699, obs: '', continente: 'Europa', grupo: 'topo', lat: 51.1657, lng: 10.4515 },
  { id: 'belgica', nome: 'Bélgica', valor: 64774, obs: '', continente: 'Europa', grupo: 'topo', lat: 50.5039, lng: 4.4699 },
  { id: 'catar', nome: 'Catar', valor: 63634, obs: '', continente: 'Ásia', grupo: 'topo', lat: 25.3548, lng: 51.1839 },
  { id: 'reino-unido', nome: 'Reino Unido', valor: 61108, obs: '', continente: 'Europa', grupo: 'topo', lat: 55.3781, lng: -3.436 },
  { id: 'finlandia', nome: 'Finlândia', valor: 60156, obs: '', continente: 'Europa', grupo: 'topo', lat: 61.9241, lng: 25.7482 },
  { id: 'canada', nome: 'Canadá', valor: 60105, obs: '', continente: 'América do Norte', grupo: 'topo', lat: 56.1304, lng: -106.3468 },
  { id: 'emirados-arabes', nome: 'Emirados Árabes Unidos', valor: 57109, obs: '', continente: 'Ásia', grupo: 'topo', lat: 23.4241, lng: 53.8478 },
  { id: 'andorra', nome: 'Andorra', valor: 53988, obs: '', continente: 'Europa', grupo: 'topo', lat: 42.5063, lng: 1.5218 },
  { id: 'malta', nome: 'Malta', valor: 52149, obs: '', continente: 'Europa', grupo: 'topo', lat: 35.9375, lng: 14.3754 },
  { id: 'franca', nome: 'França', valor: 51448, obs: '', continente: 'Europa', grupo: 'topo', lat: 46.2276, lng: 2.2137 },
  { id: 'nova-zelandia', nome: 'Nova Zelândia', valor: 51043, obs: '', continente: 'Oceania', grupo: 'topo', lat: -40.9006, lng: 174.886 },
  { id: 'italia', nome: 'Itália', valor: 45886, obs: '', continente: 'Europa', grupo: 'topo', lat: 41.8719, lng: 12.5674 },
  { id: 'chipre', nome: 'Chipre', valor: 44477, obs: '', continente: 'Europa / Ásia', grupo: 'topo', lat: 35.1264, lng: 33.4299 },
  { id: 'bahamas', nome: 'Bahamas', valor: 43858, obs: '', continente: 'América do Norte', grupo: 'topo', lat: 25.0343, lng: -77.3963 },

  // Base - Menores valores
  { id: 'afeganistao', nome: 'Afeganistão', valor: 450, obs: '', continente: 'Ásia', grupo: 'base', lat: 33.9391, lng: 67.71 },
  { id: 'burundi', nome: 'Burundi', valor: 510, obs: '', continente: 'África', grupo: 'base', lat: -3.3731, lng: 29.9189 },
  { id: 'iemen', nome: 'Iêmen', valor: 567, obs: '', continente: 'Ásia', grupo: 'base', lat: 15.5527, lng: 48.5164 },
  { id: 'sudao', nome: 'Sudão', valor: 597, obs: '', continente: 'África', grupo: 'base', lat: 12.8628, lng: 30.2176 },
  { id: 'coreia-do-norte', nome: 'Coreia do Norte', valor: 640, obs: '(ONU)', continente: 'Ásia', grupo: 'base', lat: 40.3399, lng: 127.5101 },
  { id: 'sudao-do-sul', nome: 'Sudão do Sul', valor: 642, obs: '', continente: 'África', grupo: 'base', lat: 6.877, lng: 31.307 },
  { id: 'madagascar', nome: 'Madagascar', valor: 649, obs: '', continente: 'África', grupo: 'base', lat: -18.7669, lng: 46.8691 },
  { id: 'eritreia', nome: 'Eritreia', valor: 656, obs: '(ONU)', continente: 'África', grupo: 'base', lat: 15.1794, lng: 39.7823 },
  { id: 'mocambique', nome: 'Moçambique', valor: 673, obs: '', continente: 'África', grupo: 'base', lat: -18.6657, lng: 35.5296 },
  { id: 'malaui', nome: 'Malaui', valor: 740, obs: '', continente: 'África', grupo: 'base', lat: -13.2543, lng: 34.3015 },
  { id: 'niger', nome: 'Níger', valor: 774, obs: '', continente: 'África', grupo: 'base', lat: 17.6078, lng: 8.0817 },
  { id: 'siria', nome: 'Síria', valor: 847, obs: '(BM)', continente: 'Ásia', grupo: 'base', lat: 34.8021, lng: 38.9968 },
  { id: 'somalia', nome: 'Somália', valor: 850, obs: '', continente: 'África', grupo: 'base', lat: 5.1521, lng: 46.1996 },
  { id: 'rca', nome: 'República Centro-Africana', valor: 891, obs: '', continente: 'África', grupo: 'base', lat: 6.6111, lng: 20.9394 },
  { id: 'serra-leoa', nome: 'Serra Leoa', valor: 946, obs: '', continente: 'África', grupo: 'base', lat: 8.4606, lng: -11.7799 },
  { id: 'liberia', nome: 'Libéria', valor: 976, obs: '', continente: 'África', grupo: 'base', lat: 6.4281, lng: -9.4295 },
  { id: 'gambia', nome: 'Gâmbia', valor: 1030, obs: '', continente: 'África', grupo: 'base', lat: 13.4432, lng: -15.3101 },
  { id: 'rdc', nome: 'República Democrática do Congo', valor: 1111, obs: '', continente: 'África', grupo: 'base', lat: -4.0383, lng: 21.7587 },
  { id: 'etiopia', nome: 'Etiópia', valor: 1131, obs: '', continente: 'África', grupo: 'base', lat: 9.145, lng: 40.4897 },
  { id: 'ruanda', nome: 'Ruanda', valor: 1290, obs: '', continente: 'África', grupo: 'base', lat: -1.9403, lng: 29.8739 },
  { id: 'chade', nome: 'Chade', valor: 1295, obs: '', continente: 'África', grupo: 'base', lat: 15.4542, lng: 18.7322 },
  { id: 'lesoto', nome: 'Lesoto', valor: 1298, obs: '', continente: 'África', grupo: 'base', lat: -29.61, lng: 28.2336 },
  { id: 'burkina-faso', nome: 'Burkina Faso', valor: 1316, obs: '', continente: 'África', grupo: 'base', lat: 12.2383, lng: -1.5616 },
  { id: 'tanzania', nome: 'Tanzânia', valor: 1325, obs: '', continente: 'África', grupo: 'base', lat: -6.369, lng: 34.8888 },
  { id: 'mali', nome: 'Mali', valor: 1343, obs: '', continente: 'África', grupo: 'base', lat: 17.5707, lng: -3.9962 },
  { id: 'guine-bissau', nome: 'Guiné-Bissau', valor: 1429, obs: '', continente: 'África', grupo: 'base', lat: 11.8037, lng: -15.1804 },
  { id: 'uganda', nome: 'Uganda', valor: 1453, obs: '', continente: 'África', grupo: 'base', lat: 1.3733, lng: 32.2903 },
  { id: 'togo', nome: 'Togo', valor: 1480, obs: '', continente: 'África', grupo: 'base', lat: 8.6195, lng: 0.8248 },
  { id: 'mianmar', nome: 'Mianmar', valor: 1507, obs: '', continente: 'Ásia', grupo: 'base', lat: 21.9162, lng: 95.956 },
  { id: 'timor-leste', nome: 'Timor-Leste', valor: 1520, obs: '', continente: 'Ásia', grupo: 'base', lat: -8.8742, lng: 125.7275 }
];

// =========================================================================================
// 🤖 PERSONAGENS 3D VERSÃO ESMOLA (ROBOTOC, VEGATOCNYX, EMOJI MASCULINO E FEMININO)
// =========================================================================================
function criarPersonagemEsmola3D({ nome, corPrincipal, corDestaque, tipoEmoji, totalDoacoes = 257 }) {
  const grupo = new THREE.Group();

  const corpoMat = new THREE.MeshStandardMaterial({
    color: corPrincipal,
    roughness: 0.28,
    metalness: tipoEmoji ? 0.12 : 0.82
  });
  const detalheMat = new THREE.MeshStandardMaterial({
    color: corDestaque,
    emissive: corDestaque,
    emissiveIntensity: 1.45,
    roughness: 0.2
  });
  const tigelaMat = new THREE.MeshStandardMaterial({
    color: tipoEmoji === 'masculino' ? 0x94a3b8 : 0xfacc15,
    emissive: tipoEmoji === 'masculino' ? 0x334155 : 0xb45309,
    emissiveIntensity: 0.55,
    metalness: 0.85,
    roughness: 0.25,
    side: THREE.DoubleSide
  });

  // Se for robô (Robotoc / Vegatocnyx): visor digital estilo imagens 11729 / 11735 + caixa coletora no peito
  if (!tipoEmoji) {
    const cabeca = new THREE.Mesh(
      new THREE.BoxGeometry(0.76, 0.56, 0.56),
      corpoMat
    );
    cabeca.position.y = 0.86;
    grupo.add(cabeca);

    // Antena / câmera superior
    const antena = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.24, 10), detalheMat);
    antena.position.set(0.28, 1.24, 0);
    const pontaAntena = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 12), detalheMat);
    pontaAntena.position.set(0.28, 1.37, 0);
    grupo.add(antena, pontaAntena);

    // Tela iluminada com pulso/coração e contador de doações
    const visorCanvas = document.createElement('canvas');
    visorCanvas.width = 512;
    visorCanvas.height = 256;
    const vctx = visorCanvas.getContext('2d');
    vctx.fillStyle = '#04131c';
    vctx.fillRect(0, 0, 512, 256);
    vctx.strokeStyle = '#00f0ff';
    vctx.lineWidth = 8;
    vctx.strokeRect(8, 8, 496, 240);

    // Linha de pulso + coração
    vctx.strokeStyle = '#38bdf8';
    vctx.lineWidth = 6;
    vctx.beginPath();
    vctx.moveTo(28, 128);
    vctx.lineTo(66, 128);
    vctx.lineTo(82, 78);
    vctx.lineTo(100, 178);
    vctx.lineTo(118, 128);
    vctx.lineTo(145, 128);
    vctx.stroke();

    vctx.fillStyle = '#f43f5e';
    vctx.beginPath();
    vctx.arc(172, 114, 18, 0, Math.PI * 2);
    vctx.arc(204, 114, 18, 0, Math.PI * 2);
    vctx.lineTo(188, 152);
    vctx.closePath();
    vctx.fill();

    vctx.fillStyle = '#ffffff';
    vctx.font = 'bold 34px sans-serif';
    vctx.fillText('OBRIGADO!', 234, 84);
    vctx.font = 'bold 26px sans-serif';
    vctx.fillStyle = '#bae6fd';
    vctx.fillText('AJUDE A CAUSA', 234, 126);
    vctx.font = 'bold 32px sans-serif';
    vctx.fillStyle = '#facc15';
    vctx.fillText(`DOAÇÕES: ${totalDoacoes}`, 234, 176);

    const visorTela = new THREE.Mesh(
      new THREE.PlaneGeometry(0.62, 0.36),
      new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(visorCanvas) })
    );
    visorTela.position.set(0, 0.87, 0.286);
    grupo.add(visorTela);

    // Tronco metálico + caixa coletora frontal ("DOE COM AMOR")
    const tronco = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.28, 0.56, 24),
      corpoMat
    );
    tronco.position.y = 0.28;
    grupo.add(tronco);

    const caixaCanvas = document.createElement('canvas');
    caixaCanvas.width = 512;
    caixaCanvas.height = 256;
    const cctx = caixaCanvas.getContext('2d');
    cctx.fillStyle = '#e2e8f0';
    cctx.fillRect(0, 0, 512, 256);
    cctx.strokeStyle = '#475569';
    cctx.lineWidth = 10;
    cctx.strokeRect(6, 6, 500, 244);
    cctx.fillStyle = '#0f172a';
    cctx.font = 'bold 42px sans-serif';
    cctx.textAlign = 'center';
    cctx.fillText('DOE COM AMOR', 256, 86);
    cctx.font = 'bold 34px sans-serif';
    cctx.fillStyle = '#be123c';
    cctx.fillText('❤ AJUDE O PRÓXIMO', 256, 152);
    cctx.font = 'bold 24px sans-serif';
    cctx.fillStyle = '#334155';
    cctx.fillText('$0,10/DIA • META IGUALITÁRIA', 256, 206);

    const caixaPeito = new THREE.Mesh(
      new THREE.BoxGeometry(0.54, 0.34, 0.28),
      [
        corpoMat,
        corpoMat,
        detalheMat,
        corpoMat,
        new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(caixaCanvas) }),
        corpoMat
      ]
    );
    caixaPeito.position.set(0, 0.32, 0.24);
    grupo.add(caixaPeito);

    // Braço esquerdo estendido para receber doação (estilo imagem 11729 / 11735)
    const bracoE = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.055, 0.44, 16), corpoMat);
    bracoE.position.set(-0.42, 0.42, 0.14);
    bracoE.rotation.z = 0.85;
    bracoE.rotation.x = 0.35;
    const maoE = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 16), detalheMat);
    maoE.position.set(-0.6, 0.54, 0.25);
    grupo.add(bracoE, maoE);

    // Esteiras / base inferior
    const esteiraE = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.22, 0.52), detalheMat);
    esteiraE.position.set(-0.22, -0.04, 0);
    const esteiraD = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.22, 0.52), detalheMat);
    esteiraD.position.set(0.22, -0.04, 0);
    grupo.add(esteiraE, esteiraD);
  } else {
    // Personagens Emoji 3D versão esmola (masculino estilo lata/gorro 11731 e feminino estilo tigela/laço 11734)
    const cabeca = new THREE.Mesh(
      new THREE.SphereGeometry(0.36, 28, 28),
      corpoMat
    );
    cabeca.position.y = 0.78;
    grupo.add(cabeca);

    // Olhos expressivos solidários
    const olhoGeo = new THREE.SphereGeometry(0.055, 16, 16);
    const olhoE = new THREE.Mesh(olhoGeo, detalheMat);
    olhoE.position.set(-0.12, 0.82, 0.32);
    const olhoD = new THREE.Mesh(olhoGeo, detalheMat);
    olhoD.position.set(0.12, 0.82, 0.32);
    grupo.add(olhoE, olhoD);

    if (tipoEmoji === 'masculino') {
      const gorro = new THREE.Mesh(
        new THREE.CylinderGeometry(0.28, 0.37, 0.22, 24),
        detalheMat
      );
      gorro.position.set(0, 1.08, 0.02);
      gorro.rotation.x = 0.12;
      grupo.add(gorro);
    } else if (tipoEmoji === 'feminino') {
      const lacoE = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.24, 14), detalheMat);
      lacoE.position.set(-0.22, 1.14, 0);
      lacoE.rotation.z = 0.6;
      const lacoD = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.24, 14), detalheMat);
      lacoD.position.set(0.22, 1.14, 0);
      lacoD.rotation.z = -0.6;
      grupo.add(lacoE, lacoD);
    }

    // Tronco em postura sentada/acolhedora
    const tronco = new THREE.Mesh(
      new THREE.CylinderGeometry(0.25, 0.28, 0.5, 24),
      corpoMat
    );
    tronco.position.y = 0.24;
    grupo.add(tronco);

    // Pernas cruzadas / base de apoio
    const pernaE = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.28, 8, 12), corpoMat);
    pernaE.position.set(-0.16, -0.02, 0.16);
    pernaE.rotation.z = Math.PI / 2.2;
    const pernaD = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.28, 8, 12), corpoMat);
    pernaD.position.set(0.16, -0.02, 0.16);
    pernaD.rotation.z = -Math.PI / 2.2;
    grupo.add(pernaE, pernaD);
  }

  // Placa com nome na frente
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = 'rgba(2, 6, 23, 0.88)';
  ctx.fillRect(0, 0, 256, 64);
  ctx.strokeStyle = '#00f0ff';
  ctx.lineWidth = 3;
  ctx.strokeRect(2, 2, 252, 60);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 21px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(nome, 128, 32);

  const placa = new THREE.Mesh(
    new THREE.PlaneGeometry(0.48, 0.12),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(canvas), transparent: true })
  );
  placa.position.set(0, tipoEmoji ? 0.34 : 0.08, tipoEmoji ? 0.26 : 0.38);
  grupo.add(placa);

  // Tigela / Lata Solidária ($0.10/dia) estendida à frente
  const tigela = new THREE.Mesh(
    tipoEmoji === 'masculino'
      ? new THREE.CylinderGeometry(0.15, 0.15, 0.24, 24, 1, false)
      : new THREE.CylinderGeometry(0.22, 0.12, 0.18, 24, 1, true),
    tigelaMat
  );
  tigela.position.set(0, 0.06, 0.48);
  tigela.rotation.x = tipoEmoji === 'masculino' ? 0.08 : 0.25;
  grupo.add(tigela);

  const moedaBrilho = new THREE.Mesh(
    new THREE.CylinderGeometry(0.09, 0.09, 0.025, 20),
    new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfacc15, emissiveIntensity: 1.5 })
  );
  moedaBrilho.position.set(0, 0.2, 0.52);
  grupo.add(moedaBrilho);

  // Base de apoio
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(0.34, 0.38, 0.07, 24),
    detalheMat
  );
  base.position.y = -0.16;
  grupo.add(base);

  return { grupo, moedaBrilho };
}

export default function ProjetoPrimos2EsmolaConjunto() {
  const mountRef = useRef(null);

  // Estado solidário ($0.10/dia por pessoa, sem saque individual, divisão igualitária na meta recorde)
  const [saldoColetivoUSD, setSaldoColetivoUSD] = useState(142.80);
  const [metaRecordeUSD, setMetaRecordeUSD] = useState(1000.00);
  const [participantesApoiados, setParticipantesApoiados] = useState(1428);
  const [metodoPagamento, setMetodoPagamento] = useState('PIX');
  const [paisOrigem, setPaisOrigem] = useState('Brasil');
  const [nomeApoiador, setNomeApoiador] = useState('');
  const [necessidadeFoco, setNecessidadeFoco] = useState('Saúde & Tratamentos Médicos');
  const [doouHoje, setDoouHoje] = useState(false);
  const [mensagemStatus, setMensagemStatus] = useState('');
  const [paisSelecionado, setPaisSelecionado] = useState(PAISES_LISTA[0]);
  const [filtroGrupo, setFiltroGrupo] = useState('todos');

  const cotacaoBRL = 5.65;
  const doacaoDiariaUSD = 0.10;
  const doacaoDiariaBRL = (doacaoDiariaUSD * cotacaoBRL).toFixed(2);
  const progressoPercent = Math.min(100, (saldoColetivoUSD / metaRecordeUSD) * 100);
  const cotaIgualitariaEstimadaUSD = (saldoColetivoUSD / Math.max(1, participantesApoiados)).toFixed(4);

  useEffect(() => {
    if (!mountRef.current) return;

    const width = mountRef.current.clientWidth || 900;
    const height = mountRef.current.clientHeight || 520;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x030712);

    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 1000);
    camera.position.set(0, 1.2, 8.2);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    mountRef.current.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xffffff, 1.8));
    const dirLight = new THREE.DirectionalLight(0x00f0ff, 3.0);
    dirLight.position.set(5, 8, 6);
    scene.add(dirLight);

    const goldLight = new THREE.PointLight(0xfacc15, 4.2, 20);
    goldLight.position.set(0, 2, 4);
    scene.add(goldLight);

    // Globo 3D Central com marcadores dos países da lista
    const globoGroup = new THREE.Group();
    const globoMesh = new THREE.Mesh(
      new THREE.SphereGeometry(1.75, 48, 48),
      new THREE.MeshStandardMaterial({
        color: 0x0f172a,
        emissive: 0x082f49,
        emissiveIntensity: 0.5,
        roughness: 0.35,
        metalness: 0.65,
        wireframe: false
      })
    );
    globoGroup.add(globoMesh);

    const gradeMesh = new THREE.Mesh(
      new THREE.SphereGeometry(1.77, 24, 24),
      new THREE.MeshBasicMaterial({ color: 0x00f0ff, wireframe: true, transparent: true, opacity: 0.22 })
    );
    globoGroup.add(gradeMesh);

    PAISES_LISTA.forEach((p) => {
      const phi = (90 - p.lat) * (Math.PI / 180);
      const theta = (p.lng + 180) * (Math.PI / 180);
      const r = 1.8;
      const x = -(r * Math.sin(phi) * Math.cos(theta));
      const z = r * Math.sin(phi) * Math.sin(theta);
      const y = r * Math.cos(phi);

      const marcador = new THREE.Mesh(
        new THREE.SphereGeometry(0.032, 10, 10),
        new THREE.MeshBasicMaterial({ color: p.grupo === 'topo' ? 0x00f0ff : 0xfacc15 })
      );
      marcador.position.set(x, y, z);
      globoGroup.add(marcador);
    });

    globoGroup.position.set(0, 0.35, -0.4);
    scene.add(globoGroup);

    // 1. Robotoc 3D Versão Esmola
    const robotocEsmola = criarPersonagemEsmola3D({
      nome: 'ROBOTOC ESMOLA',
      corPrincipal: 0xe2e8f0,
      corDestaque: 0x00f0ff,
      tipoEmoji: null,
      totalDoacoes: 257
    });
    robotocEsmola.grupo.position.set(-3.4, -0.4, 1.4);
    robotocEsmola.grupo.rotation.y = 0.45;
    scene.add(robotocEsmola.grupo);

    // 2. Vegatocnyx 3D Versão Esmola
    const vegatocEsmola = criarPersonagemEsmola3D({
      nome: 'VEGATOCNYX ESMOLA',
      corPrincipal: 0xf8fafc,
      corDestaque: 0xec4899,
      tipoEmoji: null,
      totalDoacoes: 257
    });
    vegatocEsmola.grupo.position.set(3.4, -0.4, 1.4);
    vegatocEsmola.grupo.rotation.y = -0.45;
    scene.add(vegatocEsmola.grupo);

    // 3. Emoji Masculino 3D Versão Esmola
    const emojiMascEsmola = criarPersonagemEsmola3D({
      nome: 'EMOJI MASC ESMOLA',
      corPrincipal: 0x64748b,
      corDestaque: 0x78350f,
      tipoEmoji: 'masculino'
    });
    emojiMascEsmola.grupo.position.set(-1.75, -0.75, 2.2);
    emojiMascEsmola.grupo.scale.set(0.82, 0.82, 0.82);
    emojiMascEsmola.grupo.rotation.y = 0.25;
    scene.add(emojiMascEsmola.grupo);

    // 4. Emoji Feminino 3D Versão Esmola
    const emojiFemEsmola = criarPersonagemEsmola3D({
      nome: 'EMOJI FEM ESMOLA',
      corPrincipal: 0xf5cba7,
      corDestaque: 0x92400e,
      tipoEmoji: 'feminino'
    });
    emojiFemEsmola.grupo.position.set(1.75, -0.75, 2.2);
    emojiFemEsmola.grupo.scale.set(0.82, 0.82, 0.82);
    emojiFemEsmola.grupo.rotation.y = -0.25;
    scene.add(emojiFemEsmola.grupo);

    const clock = new THREE.Clock();
    let animId;

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      globoGroup.rotation.y = t * 0.14;
      robotocEsmola.grupo.position.y = -0.4 + Math.sin(t * 2.1) * 0.08;
      vegatocEsmola.grupo.position.y = -0.4 + Math.cos(t * 2.1) * 0.08;
      emojiMascEsmola.grupo.position.y = -0.75 + Math.sin(t * 2.6 + 1) * 0.07;
      emojiFemEsmola.grupo.position.y = -0.75 + Math.cos(t * 2.6 + 1) * 0.07;

      robotocEsmola.moedaBrilho.rotation.y = t * 2.5;
      vegatocEsmola.moedaBrilho.rotation.y = -t * 2.5;

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      if (mountRef.current && renderer.domElement) {
        mountRef.current.removeChild(renderer.domElement);
      }
    };
  }, []);

  const handleDoarHoje = (e) => {
    e.preventDefault();
    if (doouHoje) {
      setMensagemStatus('⏳ Limite diário de US$ 0,10 já registrado hoje para este apoiador. Volte amanhã para somar mais US$ 0,10!');
      return;
    }
    const novoSaldo = Number((saldoColetivoUSD + doacaoDiariaUSD).toFixed(2));
    const novoTotalPessoas = participantesApoiados + 1;
    setSaldoColetivoUSD(novoSaldo);
    setParticipantesApoiados(novoTotalPessoas);
    setDoouHoje(true);

    if (novoSaldo >= metaRecordeUSD) {
      const parteIgual = (novoSaldo / novoTotalPessoas).toFixed(2);
      setMensagemStatus(
        `🏆 META RECORDE ATINGIDA (US$ ${novoSaldo.toFixed(2)})! Sem saque individual: valor dividido igualmente (US$ ${parteIgual} por pessoa cadastrada) para saúde, moradia, alimentação e apoio!`
      );
    } else {
      setMensagemStatus(
        `✅ +US$ 0,10 (≈ R$ ${doacaoDiariaBRL}) adicionados via ${metodoPagamento} (${paisOrigem}). Dinheiro bloqueado para saque individual e acumulando para divisão igualitária na meta recorde!`
      );
    }
  };

  const paisesFiltrados = PAISES_LISTA.filter((p) => {
    if (filtroGrupo === 'todos') return true;
    return p.grupo === filtroGrupo;
  });

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#030712', color: '#f8fafc', fontFamily: 'system-ui, sans-serif', padding: '16px', boxSizing: 'border-box' }}>
      <Head>
        <title>Mapa Projeto Primos 2 Esmola Conjunto | Emanuel ART & Jef primos</title>
      </Head>

      {/* Cabeçalho com Créditos Oficiais */}
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '12px', backgroundColor: 'rgba(15, 23, 42, 0.9)', border: '1.5px solid #00f0ff', borderRadius: '16px', padding: '14px 18px', marginBottom: '16px' }}>
        <div>
          <span style={{ fontSize: '10px', color: '#facc15', fontWeight: 'bold', letterSpacing: '0.8px', display: 'block' }}>
            💡 IDEIA & CRIAÇÃO: CRIADO POR EMANUEL ART E JEF PRIMOS
          </span>
          <h1 style={{ margin: '4px 0 0 0', fontSize: '18px', color: '#00f0ff', fontWeight: '900' }}>
            🌍 MAPA PROJETO PRIMOS 2 ESMOLA CONJUNTO (3D)
          </h1>
          <p style={{ margin: '3px 0 0 0', fontSize: '11px', color: '#cbd5e1' }}>
            Doação máxima de <strong>US$ 0,10/dia</strong> por pessoa (PIX, PayPal ou GiftCards) • Saque bloqueado • Divisão igualitária ao atingir a meta recorde
          </p>
        </div>
        <Link href="/" style={{ padding: '8px 14px', backgroundColor: '#0284c7', color: '#fff', borderRadius: '10px', textDecoration: 'none', fontSize: '11px', fontWeight: 'bold' }}>
          ⬅ Voltar ao Núcleo Emanuel.OS
        </Link>
      </div>

      {/* Layout Principal: Cena 3D + Painel Solidário */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '16px', marginBottom: '16px' }}>
        {/* Cena 3D */}
        <div style={{ position: 'relative', minHeight: '440px', borderRadius: '18px', overflow: 'hidden', border: '2px solid #00f0ff', backgroundColor: '#020617' }}>
          <div ref={mountRef} style={{ width: '100%', height: '440px' }} />
          <div style={{ position: 'absolute', bottom: '10px', left: '10px', right: '10px', display: 'flex', flexWrap: 'wrap', gap: '6px', justifyContent: 'center', backgroundColor: 'rgba(2, 6, 23, 0.8)', padding: '8px', borderRadius: '12px', border: '1px solid rgba(0, 240, 255, 0.35)' }}>
            <span style={{ fontSize: '10px', color: '#00f0ff', fontWeight: 'bold' }}>🤖 Robotoc Esmola</span>
            <span style={{ fontSize: '10px', color: '#f472b6', fontWeight: 'bold' }}>🤖 Vegatocnyx Esmola</span>
            <span style={{ fontSize: '10px', color: '#fbbf24', fontWeight: 'bold' }}>🙋‍♂️ Emoji Masc Esmola</span>
            <span style={{ fontSize: '10px', color: '#fb7185', fontWeight: 'bold' }}>🙋‍♀️ Emoji Fem Esmola</span>
          </div>
        </div>

        {/* Painel de Doação Diária de $0.10 & Regra de Divisão Igualitária */}
        <div style={{ backgroundColor: '#0f172a', border: '1.5px solid #facc15', borderRadius: '18px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <strong style={{ fontSize: '13px', color: '#facc15' }}>💰 COFRE SOLIDÁRIO ACUMULATIVO ($0,10 / DIA)</strong>
            <span style={{ fontSize: '10px', backgroundColor: 'rgba(239, 68, 68, 0.2)', color: '#fca5a5', border: '1px solid #ef4444', padding: '3px 8px', borderRadius: '8px', fontWeight: 'bold' }}>
              🔒 SAQUE BLOQUEADO
            </span>
          </div>

          <div style={{ backgroundColor: '#020617', padding: '12px', borderRadius: '12px', border: '1px solid #1e293b' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '6px' }}>
              <span>Acumulado: <strong style={{ color: '#00f0ff' }}>US$ {saldoColetivoUSD.toFixed(2)}</strong></span>
              <span>Meta Recorde: <strong style={{ color: '#facc15' }}>US$ {metaRecordeUSD.toFixed(2)}</strong></span>
            </div>
            <div style={{ width: '100%', height: '10px', backgroundColor: '#1e293b', borderRadius: '999px', overflow: 'hidden', marginBottom: '6px' }}>
              <div style={{ width: `${progressoPercent}%`, height: '100%', background: 'linear-gradient(90deg, #00f0ff, #facc15)', transition: 'width 0.3s ease' }} />
            </div>
            <div style={{ fontSize: '10px', color: '#94a3b8', display: 'flex', justifyContent: 'space-between' }}>
              <span>👥 Pessoas na rede: <strong>{participantesApoiados}</strong></span>
              <span>⚖️ Cota igualitária atual: <strong>US$ {cotaIgualitariaEstimadaUSD}/pessoa</strong></span>
            </div>
          </div>

          <form onSubmit={handleDoarHoje} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <input
              type="text"
              value={nomeApoiador}
              onChange={(e) => setNomeApoiador(e.target.value)}
              placeholder="Seu nome ou família (opcional)"
              style={{ padding: '8px 10px', borderRadius: '8px', border: '1px solid #334155', backgroundColor: '#020617', color: '#fff', fontSize: '11px' }}
            />

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              <select
                value={paisOrigem}
                onChange={(e) => setPaisOrigem(e.target.value)}
                style={{ padding: '8px', borderRadius: '8px', border: '1px solid #334155', backgroundColor: '#020617', color: '#fff', fontSize: '11px' }}
              >
                <option value="Brasil">🇧🇷 Brasil</option>
                {PAISES_LISTA.map((p) => (
                  <option key={p.id} value={p.nome}>{p.nome} ({p.continente})</option>
                ))}
              </select>

              <select
                value={metodoPagamento}
                onChange={(e) => setMetodoPagamento(e.target.value)}
                style={{ padding: '8px', borderRadius: '8px', border: '1px solid #334155', backgroundColor: '#020617', color: '#fff', fontSize: '11px' }}
              >
                <option value="PIX">⚡ PIX (≈ R$ {doacaoDiariaBRL})</option>
                <option value="PayPal">🌐 PayPal (US$ 0.10)</option>
                <option value="GiftCards">🎁 GiftCards (US$ 0.10)</option>
              </select>
            </div>

            <select
              value={necessidadeFoco}
              onChange={(e) => setNecessidadeFoco(e.target.value)}
              style={{ padding: '8px', borderRadius: '8px', border: '1px solid #334155', backgroundColor: '#020617', color: '#fff', fontSize: '11px' }}
            >
              <option value="Saúde & Tratamentos Médicos">🏥 Tratamentos de doenças & saúde</option>
              <option value="Trabalho & Renda">💼 Problemas no trabalho & recolocação</option>
              <option value="Moradia & Família">🏠 Moradia & famílias completas</option>
              <option value="Alimentação & Emergências">🍲 Comida & situações emergenciais</option>
            </select>

            <button
              type="submit"
              style={{ padding: '10px', backgroundColor: doouHoje ? '#16a34a' : '#00f0ff', color: doouHoje ? '#fff' : '#020617', border: 'none', borderRadius: '10px', fontWeight: '900', fontSize: '11px', cursor: 'pointer' }}
            >
              {doouHoje ? '✅ Doação de US$ 0,10 Hoje Concluída' : '💛 Doar US$ 0,10 Hoje (Máximo Diário por Pessoa)'}
            </button>
          </form>

          {mensagemStatus && (
            <div style={{ backgroundColor: 'rgba(2, 132, 199, 0.15)', border: '1px solid #00f0ff', borderRadius: '10px', padding: '10px', fontSize: '10.5px', color: '#e0f2fe', lineHeight: '1.4' }}>
              {mensagemStatus}
            </div>
          )}

          <div style={{ fontSize: '10px', color: '#94a3b8', lineHeight: '1.45', borderTop: '1px solid #1e293b', paddingTop: '8px' }}>
            <strong>Regras do Sistema (Emanuel ART & Jef primos):</strong> Ninguém — nem os criadores — saca o fundo para uso próprio. Cada pessoa só pode contribuir com <strong>0.1 dólar por dia</strong>, incentivando ajuda mútua contínua e divisão justa igualitária quando o valor recorde é alcançado.
          </div>
        </div>
      </div>

      {/* Lista Completa dos Países Fornecidos */}
      <div style={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '18px', padding: '16px' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
          <strong style={{ fontSize: '13px', color: '#00f0ff' }}>
            🌐 PAÍSES MAPEADOS NA LISTA ({paisesFiltrados.length} exibidos)
          </strong>
          <div style={{ display: 'flex', gap: '6px' }}>
            <button onClick={() => setFiltroGrupo('todos')} style={{ padding: '5px 10px', borderRadius: '8px', border: '1px solid #00f0ff', backgroundColor: filtroGrupo === 'todos' ? '#00f0ff' : 'transparent', color: filtroGrupo === 'todos' ? '#000' : '#00f0ff', fontSize: '10px', fontWeight: 'bold', cursor: 'pointer' }}>Todos</button>
            <button onClick={() => setFiltroGrupo('topo')} style={{ padding: '5px 10px', borderRadius: '8px', border: '1px solid #38bdf8', backgroundColor: filtroGrupo === 'topo' ? '#38bdf8' : 'transparent', color: filtroGrupo === 'topo' ? '#000' : '#38bdf8', fontSize: '10px', fontWeight: 'bold', cursor: 'pointer' }}>Maiores (1–30)</button>
            <button onClick={() => setFiltroGrupo('base')} style={{ padding: '5px 10px', borderRadius: '8px', border: '1px solid #facc15', backgroundColor: filtroGrupo === 'base' ? '#facc15' : 'transparent', color: filtroGrupo === 'base' ? '#000' : '#facc15', fontSize: '10px', fontWeight: 'bold', cursor: 'pointer' }}>Menores (Afeganistão–Timor-Leste)</button>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))', gap: '8px', maxHeight: '280px', overflowY: 'auto' }}>
          {paisesFiltrados.map((p, idx) => {
            const ativo = paisSelecionado && paisSelecionado.id === p.id;
            return (
              <div
                key={p.id}
                onClick={() => setPaisSelecionado(p)}
                style={{
                  padding: '8px 10px',
                  borderRadius: '10px',
                  border: ativo ? '1.5px solid #00f0ff' : '1px solid #1e293b',
                  backgroundColor: ativo ? 'rgba(0, 240, 255, 0.12)' : '#020617',
                  cursor: 'pointer'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', fontWeight: 'bold' }}>
                  <span>#{idx + 1} {p.nome} {p.obs}</span>
                  <span style={{ color: p.grupo === 'topo' ? '#00f0ff' : '#facc15' }}>${p.valor.toLocaleString('pt-BR')}</span>
                </div>
                <span style={{ fontSize: '9.5px', color: '#94a3b8' }}>{p.continente}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}