import React, { useEffect, useRef, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import * as THREE from 'three';

const MARCAS_EQUIPAMENTOS = [
  'Samsung',
  'Semp Toshiba',
  'Lenovo',
  'Motorola',
  'Dell',
  'Apple',
  'LG',
  'TCL',
  'Philips',
  'Hisense',
  'AOC',
  'Philco',
  'Xiaomi',
  'Realme',
  'Oppo',
  'Infinix'
];

const TIPOS_EQUIPAMENTO = [
  { id: 'smartphone', nome: 'Smartphone', guia: 'Desligar aparelho, remover tampa traseira com calor controlado, desconectar flex da bateria e testar tela/conector.' },
  { id: 'smartwatch', nome: 'Smartwatch', guia: 'Soltar pulseira, aquecer levemente o vidro em borda controlada, evitar cortar antenas e conferir bateria/pinos.' },
  { id: 'smart-tv', nome: 'Smart TV', guia: 'Deitar painel em superfície acolchoada macia, inspecionar fonte, placa T-Con e barramentos de LED/backlight.' },
  { id: 'tablet', nome: 'Tablet', guia: 'Aplicar calor uniforme nas bordas, levantar display com espátula plástica sem forçar o painel LCD/OLED e checar bateria.' },
  { id: 'caixinha-de-som', nome: 'Caixinha de Som', guia: 'Remover grelha/parafusos ocultos, verificar porta USB-C/carga, falante/woofer e saúde da célula de bateria.' },
  { id: 'notebook', nome: 'Notebook / Ultrabook', guia: 'Desconectar carregador e bateria interna, testar RAM/SSD, limpar cooler e trocar pasta térmica com precisão.' }
];

const FERRAMENTAS_3D = [
  { id: 'chave-precisao', nome: 'Chave de Precisão (PH000/Y)', cor: 0x38bdf8, icone: '🪛' },
  { id: 'estacao-solda', nome: 'Estação de Solda & Ar Quente', cor: 0xf97316, icone: '🔥' },
  { id: 'multimetro', nome: 'Multímetro Digital True-RMS', cor: 0xfacc15, icone: '📟' },
  { id: 'espatula-esd', nome: 'Espátula Antiestática ESD', cor: 0x22c55e, icone: '📐' },
  { id: 'pinca-curva', nome: 'Pinça Cirúrgica / Micro-SMD', cor: 0xe879f9, icone: '🥢' }
];

const CENARIOS_3D = [
  { id: 'bancada-futurista', nome: 'Bancada Quântica Ultra Futurista', pisoCor: 0x091326, luzCor: 0x00f0ff },
  { id: 'diagnostico-holografico', nome: 'Laboratório de Diagnóstico Realista', pisoCor: 0x111827, luzCor: 0x38bdf8 },
  { id: 'micro-soldagem-pro', nome: 'Estúdio de Micro-Soldagem & PCB', pisoCor: 0x171124, luzCor: 0xf472b6 }
];

function criarTecnicoRobo3D({ nome, corPrincipal, corNeon, badge }) {
  const grupo = new THREE.Group();

  const corpoMat = new THREE.MeshStandardMaterial({
    color: corPrincipal,
    metalness: 0.9,
    roughness: 0.18
  });

  const neonMat = new THREE.MeshStandardMaterial({
    color: corNeon,
    emissive: corNeon,
    emissiveIntensity: 1.75,
    roughness: 0.16
  });

  const detalheEscuroMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    metalness: 0.8,
    roughness: 0.28
  });

  // Cabeça técnica
  const cabeca = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.56, 0.56), corpoMat);
  cabeca.position.y = 1.15;
  grupo.add(cabeca);

  // Coroa / faixa superior futurista na cabeça
  const faixaCabeca = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.07, 0.6), neonMat);
  faixaCabeca.position.y = 1.44;
  grupo.add(faixaCabeca);

  // Visor técnico
  const visorCanvas = document.createElement('canvas');
  visorCanvas.width = 512;
  visorCanvas.height = 256;
  const ctx = visorCanvas.getContext('2d');
  ctx.fillStyle = '#030b17';
  ctx.fillRect(0, 0, 512, 256);
  ctx.strokeStyle = '#00f0ff';
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, 496, 240);
  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText(nome, 36, 78);
  ctx.fillStyle = '#facc15';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText(badge || 'TÉCNICO 3D • LAB', 36, 134);
  ctx.fillStyle = '#4ade80';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText('● DIAGNÓSTICO ATIVO', 36, 188);

  const visor = new THREE.Mesh(
    new THREE.PlaneGeometry(0.64, 0.34),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(visorCanvas) })
  );
  visor.position.set(0, 1.15, 0.285);
  grupo.add(visor);

  // Antena de diagnóstico
  const haste = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.28, 12), neonMat);
  haste.position.set(-0.26, 1.56, 0);
  const ponta = new THREE.Mesh(new THREE.SphereGeometry(0.055, 14, 14), neonMat);
  ponta.position.set(-0.26, 1.71, 0);
  grupo.add(haste, ponta);

  // Tronco técnico
  const tronco = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.28, 0.68, 24), corpoMat);
  tronco.position.y = 0.52;
  grupo.add(tronco);

  // Anel de cintura técnico
  const cintura = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.07, 24), detalheEscuroMat);
  cintura.position.y = 0.24;
  grupo.add(cintura);

  // Peitoral iluminado
  const peitoral = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.24, 0.14), neonMat);
  peitoral.position.set(0, 0.6, 0.24);
  grupo.add(peitoral);

  // Braços articulados + ombros
  const ombroE = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 16), neonMat);
  ombroE.position.set(-0.34, 0.78, 0.04);
  const ombroD = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 16), neonMat);
  ombroD.position.set(0.34, 0.78, 0.04);
  grupo.add(ombroE, ombroD);

  const bracoE = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.055, 0.48, 14), corpoMat);
  bracoE.position.set(-0.42, 0.62, 0.12);
  bracoE.rotation.z = 0.72;
  bracoE.rotation.x = 0.35;

  const bracoD = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.055, 0.48, 14), corpoMat);
  bracoD.position.set(0.42, 0.62, 0.12);
  bracoD.rotation.z = -0.72;
  bracoD.rotation.x = 0.35;
  grupo.add(bracoE, bracoD);

  // Pernas / base
  const pernaE = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.075, 0.42, 16), corpoMat);
  pernaE.position.set(-0.16, 0.02, 0);
  const pernaD = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.075, 0.42, 16), corpoMat);
  pernaD.position.set(0.16, 0.02, 0);
  grupo.add(pernaE, pernaD);

  return grupo;
}

function criarMeshFerramenta3D(ferramenta, indice) {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color: ferramenta.cor,
    emissive: ferramenta.cor,
    emissiveIntensity: 0.6,
    metalness: 0.88,
    roughness: 0.2
  });

  const cabo = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.55, 16), mat);
  cabo.rotation.z = Math.PI / 2;
  const anelGrip = new THREE.Mesh(
    new THREE.TorusGeometry(0.063, 0.012, 10, 24),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.7, roughness: 0.3 })
  );
  anelGrip.rotation.y = Math.PI / 2;
  const ponta = new THREE.Mesh(
    new THREE.ConeGeometry(0.055, 0.35, 16),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, metalness: 0.96, roughness: 0.12 })
  );
  ponta.rotation.z = -Math.PI / 2;
  ponta.position.x = 0.42;

  g.add(cabo, anelGrip, ponta);

  const angulo = (indice * 0.85) - 1.4;
  g.position.set(Math.sin(angulo) * 1.45, 0.16, 0.95 + Math.cos(angulo) * 0.45);
  g.rotation.y = -angulo * 0.4;
  return g;
}

export default function ConsertoDeEquipamentos() {
  const mount3DRef = useRef(null);
  const cenaRef = useRef(null);
  const ferramentasGrupoRef = useRef(null);
  const equipamentoMeshRef = useRef(null);
  const diagramaCanvasRef = useRef(null);

  const [tecnicoAtivo, setTecnicoAtivo] = useState('robotoc');
  const [cenarioId, setCenarioId] = useState('bancada-futurista');
  const [marcaSelecionada, setMarcaSelecionada] = useState('Samsung');
  const [tipoEquipamentoId, setTipoEquipamentoId] = useState('smartphone');
  const [ferramentasNoCenario, setFerramentasNoCenario] = useState([
    'chave-precisao',
    'multimetro',
    'espatula-esd'
  ]);
  const [termoPesquisa, setTermoPesquisa] = useState('trocar tela e bateria');
  const [linksEncontrados, setLinksEncontrados] = useState([]);
  const [buscandoLinks, setBuscandoLinks] = useState(false);
  const [imagem3DGeradaUrl, setImagem3DGeradaUrl] = useState('');

  const tipoAtual =
    TIPOS_EQUIPAMENTO.find((t) => t.id === tipoEquipamentoId) || TIPOS_EQUIPAMENTO[0];
  const cenarioAtual =
    CENARIOS_3D.find((c) => c.id === cenarioId) || CENARIOS_3D[0];

  const consultaCompleta = `${marcaSelecionada} ${tipoAtual.nome} ${termoPesquisa}`.trim();
  const youtubeSearchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(
    `como consertar ${consultaCompleta} tutorial`
  )}`;
  const youtubeGuiaUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(
    `${marcaSelecionada} ${tipoAtual.nome} teardown reparo passo a passo`
  )}`;

  // Inicializa cena 3D ultra futurista e realista com Robotoc 3D e Vegatocnyx 3D
  useEffect(() => {
    if (!mount3DRef.current) return;

    const width = mount3DRef.current.clientWidth || 920;
    const height = mount3DRef.current.clientHeight || 460;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x020617);
    scene.fog = new THREE.FogExp2(0x020617, 0.038);

    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 1000);
    camera.position.set(0, 2.35, 7.2);
    camera.lookAt(0, 0.85, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    mount3DRef.current.appendChild(renderer.domElement);

    const ambient = new THREE.AmbientLight(0xe0f2fe, 1.55);
    const dirLight = new THREE.DirectionalLight(0x00f0ff, 2.8);
    dirLight.position.set(4, 9, 6);
    const rimLight = new THREE.DirectionalLight(0xf472b6, 1.35);
    rimLight.position.set(-5, 5, -4);
    const pointLight = new THREE.PointLight(0xfacc15, 3.4, 18);
    pointLight.position.set(0, 2.2, 2.5);
    scene.add(ambient, dirLight, rimLight, pointLight);

    // Piso e bancada técnica 3D
    const piso = new THREE.Mesh(
      new THREE.CylinderGeometry(5.5, 5.8, 0.25, 48),
      new THREE.MeshStandardMaterial({
        color: 0x091326,
        metalness: 0.85,
        roughness: 0.18
      })
    );
    piso.position.y = -0.25;
    scene.add(piso);

    // Borda iluminada da plataforma
    const bordaPlataforma = new THREE.Mesh(
      new THREE.TorusGeometry(5.52, 0.035, 16, 72),
      new THREE.MeshBasicMaterial({ color: 0x00f0ff, transparent: true, opacity: 0.65 })
    );
    bordaPlataforma.rotation.x = Math.PI / 2;
    bordaPlataforma.position.y = -0.12;
    scene.add(bordaPlataforma);

    const gradePiso = new THREE.Mesh(
      new THREE.CylinderGeometry(5.52, 5.52, 0.02, 32),
      new THREE.MeshBasicMaterial({ color: 0x00f0ff, wireframe: true, transparent: true, opacity: 0.16 })
    );
    gradePiso.position.y = -0.12;
    scene.add(gradePiso);

    // Partículas holográficas de laboratório
    const particulasCount = 120;
    const particulasPos = new Float32Array(particulasCount * 3);
    for (let i = 0; i < particulasCount; i++) {
      const raio = 1.8 + Math.random() * 4.2;
      const ang = Math.random() * Math.PI * 2;
      particulasPos[i * 3] = Math.cos(ang) * raio;
      particulasPos[i * 3 + 1] = 0.2 + Math.random() * 2.8;
      particulasPos[i * 3 + 2] = Math.sin(ang) * raio;
    }
    const particulasGeo = new THREE.BufferGeometry();
    particulasGeo.setAttribute('position', new THREE.BufferAttribute(particulasPos, 3));
    const particulas = new THREE.Points(
      particulasGeo,
      new THREE.PointsMaterial({ color: 0x38bdf8, size: 0.045, transparent: true, opacity: 0.75 })
    );
    scene.add(particulas);

    // Equipamento central em simulação 3D
    const equipamentoMesh = new THREE.Mesh(
      new THREE.BoxGeometry(1.4, 0.12, 2.4),
      new THREE.MeshStandardMaterial({
        color: 0x1e293b,
        emissive: 0x0284c7,
        emissiveIntensity: 0.45,
        metalness: 0.9,
        roughness: 0.16
      })
    );
    equipamentoMesh.position.set(0, 0.18, 0.2);
    scene.add(equipamentoMesh);
    equipamentoMeshRef.current = equipamentoMesh;

    // Anel holográfico sobre o equipamento
    const anelHolo = new THREE.Mesh(
      new THREE.TorusGeometry(1.35, 0.022, 16, 64),
      new THREE.MeshBasicMaterial({ color: 0x00f0ff, transparent: true, opacity: 0.65 })
    );
    anelHolo.rotation.x = Math.PI / 2;
    anelHolo.position.set(0, 0.32, 0.2);
    scene.add(anelHolo);

    // Segundo anel orbital inclinado
    const anelOrbital = new THREE.Mesh(
      new THREE.TorusGeometry(1.62, 0.012, 12, 64),
      new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.35 })
    );
    anelOrbital.position.set(0, 0.42, 0.2);
    scene.add(anelOrbital);

    // Robotoc 3D (Versão Técnico de Equipamentos)
    const robotoc3D = criarTecnicoRobo3D({
      nome: 'ROBOTOC 3D',
      corPrincipal: 0xdbeafe,
      corNeon: 0x00f0ff,
      badge: 'TÉCNICO EQUIPAMENTOS'
    });
    robotoc3D.position.set(-2.55, -0.12, -0.35);
    robotoc3D.rotation.y = 0.52;
    scene.add(robotoc3D);

    // Vegatocnyx 3D (Versão Técnico de Equipamentos)
    const vegatocnyx3D = criarTecnicoRobo3D({
      nome: 'VEGATOCNYX 3D',
      corPrincipal: 0xfce7f3,
      corNeon: 0xf472b6,
      badge: 'TÉCNICA MICRO-LAB'
    });
    vegatocnyx3D.position.set(2.55, -0.12, -0.35);
    vegatocnyx3D.rotation.y = -0.52;
    scene.add(vegatocnyx3D);

    const ferramentasGrupo = new THREE.Group();
    scene.add(ferramentasGrupo);
    ferramentasGrupoRef.current = ferramentasGrupo;

    cenaRef.current = { scene, piso, dirLight, robotoc3D, vegatocnyx3D, anelHolo, bordaPlataforma };

    const clock = new THREE.Clock();
    let animId;

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      robotoc3D.position.y = -0.12 + Math.sin(t * 2.2) * 0.04;
      vegatocnyx3D.position.y = -0.12 + Math.cos(t * 2.2) * 0.04;
      anelHolo.rotation.z = t * 0.5;
      anelHolo.position.y = 0.32 + Math.sin(t * 2.5) * 0.03;
      anelOrbital.rotation.x = Math.PI / 3 + Math.sin(t * 0.8) * 0.25;
      anelOrbital.rotation.y = t * 0.4;
      particulas.rotation.y = t * 0.06;

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      if (mount3DRef.current && renderer.domElement) {
        mount3DRef.current.removeChild(renderer.domElement);
      }
    };
  }, []);

  // Atualiza cores do cenário 3D e destaque do técnico ativo
  useEffect(() => {
    if (!cenaRef.current) return;
    const { piso, dirLight, robotoc3D, vegatocnyx3D, anelHolo, bordaPlataforma } = cenaRef.current;

    piso.material.color.setHex(cenarioAtual.pisoCor);
    dirLight.color.setHex(cenarioAtual.luzCor);
    anelHolo.material.color.setHex(cenarioAtual.luzCor);
    if (bordaPlataforma) {
      bordaPlataforma.material.color.setHex(cenarioAtual.luzCor);
    }

    const escalaRobo = tecnicoAtivo === 'robotoc' ? 1.08 : 0.96;
    const escalaVega = tecnicoAtivo === 'vegatocnyx' ? 1.08 : 0.96;
    robotoc3D.scale.set(escalaRobo, escalaRobo, escalaRobo);
    vegatocnyx3D.scale.set(escalaVega, escalaVega, escalaVega);
  }, [cenarioAtual, tecnicoAtivo]);

  // Ajusta formato aproximado do equipamento 3D conforme o tipo escolhido
  useEffect(() => {
    if (!equipamentoMeshRef.current) return;
    const mesh = equipamentoMeshRef.current;
    if (tipoEquipamentoId === 'smartwatch') {
      mesh.scale.set(0.55, 1.3, 0.42);
    } else if (tipoEquipamentoId === 'smart-tv') {
      mesh.scale.set(1.75, 0.9, 0.72);
    } else if (tipoEquipamentoId === 'tablet') {
      mesh.scale.set(1.25, 1.0, 0.92);
    } else if (tipoEquipamentoId === 'caixinha-de-som') {
      mesh.scale.set(0.72, 2.2, 0.65);
    } else {
      mesh.scale.set(1, 1, 1);
    }
  }, [tipoEquipamentoId]);

  // Sincroniza ferramentas 3D adicionadas ao cenário
  useEffect(() => {
    const grupo = ferramentasGrupoRef.current;
    if (!grupo) return;

    while (grupo.children.length > 0) {
      grupo.remove(grupo.children[0]);
    }

    ferramentasNoCenario.forEach((idFerramenta, idx) => {
      const info = FERRAMENTAS_3D.find((f) => f.id === idFerramenta);
      if (info) {
        grupo.add(criarMeshFerramenta3D(info, idx));
      }
    });
  }, [ferramentasNoCenario]);

  const toggleFerramentaNoCenario = (id) => {
    setFerramentasNoCenario((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Pesquisa links técnicos na internet (Wikipedia OpenSearch + guias diretos)
  const pesquisarLinksNaInternet = async (e) => {
    e.preventDefault();
    setBuscandoLinks(true);
    try {
      const consulta = encodeURIComponent(`${tipoAtual.nome} ${termoPesquisa || 'conserto'}`);
      const url = `https://pt.wikipedia.org/w/api.php?action=opensearch&search=${consulta}&limit=4&namespace=0&format=json&origin=*`;
      const resp = await fetch(url);
      const dados = resp.ok ? await resp.json() : [[], [], [], []];
      const titulos = dados[1] || [];
      const descricoes = dados[2] || [];
      const links = dados[3] || [];

      const resultadosWeb = titulos.map((titulo, idx) => ({
        titulo,
        descricao: descricoes[idx] || `Referência técnica sobre ${consultaCompleta}`,
        url: links[idx] || `https://www.google.com/search?q=${encodeURIComponent(consultaCompleta)}`
      }));

      setLinksEncontrados([
        {
          titulo: `YouTube Tutorial: Como consertar ${consultaCompleta}`,
          descricao: 'Vídeos práticos passo a passo para técnicos de equipamentos.',
          url: youtubeSearchUrl
        },
        {
          titulo: `Busca Web Técnica: ${consultaCompleta}`,
          descricao: 'Guias, esquemas e dicas de manutenção preventiva e corretiva.',
          url: `https://www.google.com/search?q=${encodeURIComponent(`conserto ${consultaCompleta}`)}`
        },
        ...resultadosWeb
      ]);
    } catch (_) {
      setLinksEncontrados([
        {
          titulo: `YouTube Tutorial: ${consultaCompleta}`,
          descricao: 'Abrir resultados de vídeo no YouTube.',
          url: youtubeSearchUrl
        }
      ]);
    } finally {
      setBuscandoLinks(false);
    }
  };

  // Gera imagem 3D ilustrativa em canvas ensinando o conserto antes da prática real
  const gerarImagem3DDoConserto = () => {
    const canvas = diagramaCanvasRef.current || document.createElement('canvas');
    canvas.width = 960;
    canvas.height = 540;
    const ctx = canvas.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, 960, 540);
    grad.addColorStop(0, '#020617');
    grad.addColorStop(0.5, '#071b38');
    grad.addColorStop(1, '#18082c');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 960, 540);

    // Glow radial central futurista
    const glow = ctx.createRadialGradient(250, 290, 20, 250, 290, 260);
    glow.addColorStop(0, 'rgba(0, 240, 255, 0.22)');
    glow.addColorStop(1, 'rgba(0, 240, 255, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 120, 500, 380);

    // Grade perspectiva 3D
    ctx.strokeStyle = 'rgba(0, 240, 255, 0.18)';
    ctx.lineWidth = 1;
    for (let x = 0; x <= 960; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, 220);
      ctx.lineTo(x + (x - 480) * 0.45, 540);
      ctx.stroke();
    }
    for (let y = 240; y <= 540; y += 38) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(960, y);
      ctx.stroke();
    }

    // Cabeçalho técnico 3D
    ctx.fillStyle = '#00f0ff';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText(`SIMULAÇÃO 3D DE CONSERTO • ${marcaSelecionada.toUpperCase()} (${tipoAtual.nome.toUpperCase()})`, 36, 48);

    ctx.fillStyle = '#facc15';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText(
      `Técnico: ${tecnicoAtivo === 'vegatocnyx' ? 'Vegatocnyx 3D' : 'Robotoc 3D'}  |  Cenário: ${cenarioAtual.nome}`,
      36,
      80
    );

    // Bloco 3D isométrico do equipamento em reparo
    ctx.save();
    ctx.translate(250, 295);
    ctx.shadowColor = 'rgba(0, 240, 255, 0.35)';
    ctx.shadowBlur = 24;
    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, -75);
    ctx.lineTo(135, -8);
    ctx.lineTo(0, 62);
    ctx.lineTo(-135, -8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Camada interna / placa destacada em 3D
    ctx.fillStyle = 'rgba(0, 240, 255, 0.24)';
    ctx.strokeStyle = '#facc15';
    ctx.beginPath();
    ctx.moveTo(0, -118);
    ctx.lineTo(115, -60);
    ctx.lineTo(0, -2);
    ctx.lineTo(-115, -60);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.shadowBlur = 0;
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 16px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('CAMADA / PLACA EM ANÁLISE', 0, -64);
    ctx.fillText(tipoAtual.nome.toUpperCase(), 0, -4);
    ctx.restore();

    // Etapas visuais do conserto à direita
    const nomesFerramentas = ferramentasNoCenario
      .map((id) => FERRAMENTAS_3D.find((f) => f.id === id)?.nome)
      .filter(Boolean);

    ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
    ctx.strokeStyle = '#00f0ff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(455, 115, 468, 375, 16);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#00f0ff';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('GUIA VISUAL DO CONSERTO (ANTES DA PRÁTICA)', 480, 152);

    ctx.fillStyle = '#e2e8f0';
    ctx.font = '16px sans-serif';
    const linhasGuia = tipoAtual.guia.match(/.{1,48}(\s|$)/g) || [tipoAtual.guia];
    let yAtual = 188;
    linhasGuia.forEach((linha) => {
      ctx.fillText(linha.trim(), 480, yAtual);
      yAtual += 26;
    });

    yAtual += 12;
    ctx.fillStyle = '#facc15';
    ctx.font = 'bold 17px sans-serif';
    ctx.fillText('Ferramentas 3D no cenário:', 480, yAtual);
    yAtual += 26;
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '15px sans-serif';
    ctx.fillText(
      nomesFerramentas.length > 0 ? nomesFerramentas.join(' • ') : 'Nenhuma ferramenta selecionada',
      480,
      yAtual
    );

    const url = canvas.toDataURL('image/png');
    setImagem3DGeradaUrl(url);
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'radial-gradient(circle at top, #0a1931 0%, #030712 55%, #010309 100%)',
        color: '#f8fafc',
        fontFamily: 'system-ui, -apple-system, sans-serif',
        padding: '18px',
        boxSizing: 'border-box'
      }}
    >
      <Head>
        <title>Conserto de Equipamentos 3D | Robotoc 3D & Vegatocnyx 3D</title>
      </Head>

      {/* Cabeçalho */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '12px',
          background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.92), rgba(8, 47, 73, 0.72))',
          backdropFilter: 'blur(14px)',
          border: '1.5px solid rgba(0, 240, 255, 0.75)',
          boxShadow: '0 0 28px rgba(0, 240, 255, 0.14)',
          borderRadius: '18px',
          padding: '16px 20px',
          marginBottom: '18px'
        }}
      >
        <div>
          <span
            style={{
              fontSize: '10px',
              color: '#facc15',
              fontWeight: 'bold',
              letterSpacing: '1px',
              display: 'block',
              textTransform: 'uppercase'
            }}
          >
            🛠️ MAPA CONSERTO DE EQUIPAMENTOS • ROBOTOC 3D & VEGATOCNYX 3D (TÉCNICO)
          </span>
          <h1
            style={{
              margin: '5px 0 0 0',
              fontSize: '19px',
              background: 'linear-gradient(90deg, #00f0ff, #38bdf8, #f472b6)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              fontWeight: '900'
            }}
          >
            ⚡ LABORATÓRIO 3D DE REPARO & SIMULAÇÃO DE EQUIPAMENTOS
          </h1>
          <p style={{ margin: '4px 0 0 0', fontSize: '11px', color: '#cbd5e1' }}>
            Smartwatch, Smartphone, Smart TV, Tablet, Caixinha de Som e mais • 16 Marcas • Ferramentas 3D + Tutoriais YouTube + Imagem 3D do Conserto
          </p>
        </div>
        <Link
          href="/"
          style={{
            padding: '9px 15px',
            background: 'linear-gradient(135deg, #0284c7, #00f0ff)',
            color: '#020617',
            borderRadius: '11px',
            textDecoration: 'none',
            fontSize: '11px',
            fontWeight: '900',
            boxShadow: '0 0 16px rgba(0, 240, 255, 0.35)'
          }}
        >
          ⬅ Voltar ao Núcleo
        </Link>
      </div>

      {/* Área 3D + Controles de Técnico, Cenário e Ferramentas 3D */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '18px', marginBottom: '18px' }}>
        <div
          style={{
            position: 'relative',
            minHeight: '440px',
            borderRadius: '20px',
            overflow: 'hidden',
            border: '2px solid rgba(0, 240, 255, 0.85)',
            boxShadow: '0 0 32px rgba(0, 240, 255, 0.16)',
            backgroundColor: '#020617'
          }}
        >
          <div ref={mount3DRef} style={{ width: '100%', height: '440px' }} />

          <div style={{ position: 'absolute', top: '12px', left: '12px', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button
              onClick={() => setTecnicoAtivo('robotoc')}
              style={{
                padding: '7px 12px',
                borderRadius: '9px',
                border: '1px solid #00f0ff',
                backgroundColor: tecnicoAtivo === 'robotoc' ? '#00f0ff' : 'rgba(2,6,23,0.82)',
                color: tecnicoAtivo === 'robotoc' ? '#020617' : '#00f0ff',
                fontSize: '10.5px',
                fontWeight: '800',
                cursor: 'pointer',
                backdropFilter: 'blur(8px)'
              }}
            >
              🤖 Robotoc 3D Técnico
            </button>
            <button
              onClick={() => setTecnicoAtivo('vegatocnyx')}
              style={{
                padding: '7px 12px',
                borderRadius: '9px',
                border: '1px solid #f472b6',
                backgroundColor: tecnicoAtivo === 'vegatocnyx' ? '#f472b6' : 'rgba(2,6,23,0.82)',
                color: tecnicoAtivo === 'vegatocnyx' ? '#020617' : '#f472b6',
                fontSize: '10.5px',
                fontWeight: '800',
                cursor: 'pointer',
                backdropFilter: 'blur(8px)'
              }}
            >
              ✨ Vegatocnyx 3D Técnica
            </button>
          </div>

          <div
            style={{
              position: 'absolute',
              bottom: '12px',
              left: '12px',
              right: '12px',
              backgroundColor: 'rgba(2, 6, 23, 0.84)',
              backdropFilter: 'blur(10px)',
              padding: '9px 14px',
              borderRadius: '13px',
              border: '1px solid rgba(0, 240, 255, 0.45)',
              fontSize: '11px',
              color: '#e2e8f0'
            }}
          >
            <strong>Simulação em tempo real:</strong> {marcaSelecionada} — {tipoAtual.nome} | <strong>Ferramentas no cenário:</strong> {ferramentasNoCenario.length}
          </div>
        </div>

        {/* Painel de Equipamento, Cenário 3D e Conjunto de Ferramentas 3D */}
        <div
          style={{
            background: 'linear-gradient(160deg, rgba(15, 23, 42, 0.95), rgba(9, 19, 38, 0.95))',
            border: '1.5px solid rgba(56, 189, 248, 0.65)',
            boxShadow: '0 10px 30px rgba(2, 6, 23, 0.6)',
            borderRadius: '20px',
            padding: '18px',
            display: 'flex',
            flexDirection: 'column',
            gap: '13px'
          }}
        >
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            <div>
              <label style={{ fontSize: '10px', color: '#94a3b8', display: 'block', marginBottom: '4px', fontWeight: 'bold' }}>
                Equipamento
              </label>
              <select
                value={tipoEquipamentoId}
                onChange={(e) => setTipoEquipamentoId(e.target.value)}
                style={{
                  width: '100%',
                  padding: '9px 10px',
                  borderRadius: '10px',
                  border: '1px solid rgba(56, 189, 248, 0.4)',
                  backgroundColor: '#020617',
                  color: '#fff',
                  fontSize: '11px'
                }}
              >
                {TIPOS_EQUIPAMENTO.map((t) => (
                  <option key={t.id} value={t.id}>{t.nome}</option>
                ))}
              </select>
            </div>

            <div>
              <label style={{ fontSize: '10px', color: '#94a3b8', display: 'block', marginBottom: '4px', fontWeight: 'bold' }}>
                Cenário 3D Ultra Futurista
              </label>
              <select
                value={cenarioId}
                onChange={(e) => setCenarioId(e.target.value)}
                style={{
                  width: '100%',
                  padding: '9px 10px',
                  borderRadius: '10px',
                  border: '1px solid rgba(56, 189, 248, 0.4)',
                  backgroundColor: '#020617',
                  color: '#fff',
                  fontSize: '11px'
                }}
              >
                {CENARIOS_3D.map((c) => (
                  <option key={c.id} value={c.id}>{c.nome}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Ferramentas 3D para acrescentar ao cenário */}
          <div>
            <strong style={{ fontSize: '11.5px', color: '#facc15', display: 'block', marginBottom: '7px' }}>
              🧰 Ferramentas de Técnico 3D (clique para adicionar/remover no cenário):
            </strong>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '7px' }}>
              {FERRAMENTAS_3D.map((fer) => {
                const ativa = ferramentasNoCenario.includes(fer.id);
                return (
                  <button
                    key={fer.id}
                    type="button"
                    onClick={() => toggleFerramentaNoCenario(fer.id)}
                    style={{
                      padding: '6px 10px',
                      borderRadius: '9px',
                      border: ativa ? '1.5px solid #00f0ff' : '1px solid #334155',
                      backgroundColor: ativa ? 'rgba(0, 240, 255, 0.18)' : '#020617',
                      boxShadow: ativa ? '0 0 12px rgba(0, 240, 255, 0.2)' : 'none',
                      color: '#f8fafc',
                      fontSize: '10px',
                      fontWeight: 'bold',
                      cursor: 'pointer'
                    }}
                  >
                    {fer.icone} {fer.nome} {ativa ? '✓' : '+'}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Guia antes do conserto real + Gerar Imagem 3D */}
          <div
            style={{
              backgroundColor: 'rgba(2, 6, 23, 0.85)',
              padding: '11px 13px',
              borderRadius: '12px',
              border: '1px solid rgba(0, 240, 255, 0.25)',
              fontSize: '11px',
              color: '#cbd5e1',
              lineHeight: '1.5'
            }}
          >
            <strong style={{ color: '#00f0ff' }}>Prévia antes do conserto real:</strong> {tipoAtual.guia}
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '9px' }}>
            <button
              type="button"
              onClick={gerarImagem3DDoConserto}
              style={{
                flex: 1,
                padding: '11px',
                background: 'linear-gradient(135deg, #00f0ff, #38bdf8)',
                color: '#020617',
                border: 'none',
                borderRadius: '11px',
                fontWeight: '900',
                fontSize: '11px',
                cursor: 'pointer',
                boxShadow: '0 0 18px rgba(0, 240, 255, 0.3)'
              }}
            >
              🖼️ Gerar Imagem 3D Ensinando o Conserto
            </button>
            <a
              href={youtubeSearchUrl}
              target="_blank"
              rel="noreferrer"
              style={{
                padding: '11px 14px',
                background: 'linear-gradient(135deg, #dc2626, #991b1b)',
                color: '#fff',
                borderRadius: '11px',
                textDecoration: 'none',
                fontWeight: 'bold',
                fontSize: '11px',
                display: 'inline-flex',
                alignItems: 'center'
              }}
            >
              ▶️ Tutoriais YouTube
            </a>
          </div>
        </div>
      </div>

      {/* Marcas Suportadas (Todas as solicitadas) */}
      <div
        style={{
          backgroundColor: 'rgba(15, 23, 42, 0.9)',
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(56, 189, 248, 0.35)',
          borderRadius: '18px',
          padding: '15px',
          marginBottom: '18px'
        }}
      >
        <strong style={{ fontSize: '12px', color: '#00f0ff', display: 'block', marginBottom: '9px' }}>
          🏷️ MARCAS SUPORTADAS ({MARCAS_EQUIPAMENTOS.length} marcas):
        </strong>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '7px' }}>
          {MARCAS_EQUIPAMENTOS.map((marca) => {
            const selecionada = marcaSelecionada === marca;
            return (
              <button
                key={marca}
                type="button"
                onClick={() => setMarcaSelecionada(marca)}
                style={{
                  padding: '6px 12px',
                  borderRadius: '999px',
                  border: selecionada ? '1.5px solid #facc15' : '1px solid #334155',
                  backgroundColor: selecionada ? 'rgba(250, 204, 21, 0.2)' : '#020617',
                  boxShadow: selecionada ? '0 0 12px rgba(250, 204, 21, 0.25)' : 'none',
                  color: selecionada ? '#fde047' : '#e2e8f0',
                  fontSize: '10.5px',
                  fontWeight: 'bold',
                  cursor: 'pointer'
                }}
              >
                {marca}
              </button>
            );
          })}
        </div>
      </div>

      {/* Barra de Pesquisa Inteligente + Imagem 3D Gerada */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '18px' }}>
        <div
          style={{
            backgroundColor: 'rgba(15, 23, 42, 0.92)',
            border: '1px solid rgba(56, 189, 248, 0.35)',
            borderRadius: '18px',
            padding: '16px'
          }}
        >
          <strong style={{ fontSize: '12px', color: '#00f0ff', display: 'block', marginBottom: '9px' }}>
            🌐 BARRA DE PESQUISA INTELIGENTE (LINKS TÉCNICOS & YOUTUBE)
          </strong>

          <form onSubmit={pesquisarLinksNaInternet} style={{ display: 'flex', gap: '8px', marginBottom: '11px' }}>
            <input
              type="text"
              value={termoPesquisa}
              onChange={(e) => setTermoPesquisa(e.target.value)}
              placeholder="Ex: não liga, trocar conector, sem som, tela quebrada..."
              style={{
                flex: 1,
                padding: '9px 12px',
                borderRadius: '9px',
                border: '1px solid rgba(56, 189, 248, 0.35)',
                backgroundColor: '#020617',
                color: '#fff',
                fontSize: '11px'
              }}
            />
            <button
              type="submit"
              disabled={buscandoLinks}
              style={{
                padding: '9px 15px',
                borderRadius: '9px',
                border: 'none',
                background: 'linear-gradient(135deg, #38bdf8, #00f0ff)',
                color: '#020617',
                fontWeight: '900',
                fontSize: '11px',
                cursor: 'pointer'
              }}
            >
              {buscandoLinks ? 'Buscando...' : 'Pesquisar'}
            </button>
          </form>

          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '11px' }}>
            <a href={youtubeSearchUrl} target="_blank" rel="noreferrer" style={{ fontSize: '10.5px', color: '#f87171', fontWeight: 'bold' }}>
              📺 YouTube: {consultaCompleta}
            </a>
            <a href={youtubeGuiaUrl} target="_blank" rel="noreferrer" style={{ fontSize: '10.5px', color: '#38bdf8', fontWeight: 'bold' }}>
              🔧 Teardown & Reparo no YouTube
            </a>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '220px', overflowY: 'auto' }}>
            {linksEncontrados.map((item, i) => (
              <a
                key={i}
                href={item.url}
                target="_blank"
                rel="noreferrer"
                style={{
                  display: 'block',
                  padding: '10px 12px',
                  borderRadius: '11px',
                  backgroundColor: '#020617',
                  border: '1px solid rgba(56, 189, 248, 0.25)',
                  textDecoration: 'none',
                  color: '#f8fafc'
                }}
              >
                <div style={{ fontSize: '11px', fontWeight: 'bold', color: '#00f0ff' }}>{item.titulo}</div>
                <div style={{ fontSize: '10px', color: '#94a3b8', marginTop: '2px' }}>{item.descricao}</div>
              </a>
            ))}
          </div>
        </div>

        {/* Visualizador da Imagem 3D Gerada */}
        <div
          style={{
            backgroundColor: 'rgba(15, 23, 42, 0.92)',
            border: '1px solid rgba(250, 204, 21, 0.35)',
            borderRadius: '18px',
            padding: '16px'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '9px' }}>
            <strong style={{ fontSize: '12px', color: '#facc15' }}>🖼️ IMAGEM 3D DO CONSERTO</strong>
            {imagem3DGeradaUrl && (
              <a
                href={imagem3DGeradaUrl}
                download={`conserto-3d-${marcaSelecionada.toLowerCase()}-${tipoEquipamentoId}.png`}
                style={{ fontSize: '10.5px', color: '#00f0ff', fontWeight: 'bold', textDecoration: 'none' }}
              >
                ⬇ Baixar PNG
              </a>
            )}
          </div>

          <canvas ref={diagramaCanvasRef} style={{ display: 'none' }} />

          {imagem3DGeradaUrl ? (
            <img
              src={imagem3DGeradaUrl}
              alt={`Imagem 3D de conserto ${marcaSelecionada} ${tipoAtual.nome}`}
              style={{
                width: '100%',
                borderRadius: '13px',
                border: '1px solid rgba(0, 240, 255, 0.45)',
                boxShadow: '0 0 20px rgba(0, 240, 255, 0.12)',
                display: 'block'
              }}
            />
          ) : (
            <div
              style={{
                minHeight: '210px',
                borderRadius: '13px',
                border: '1px dashed rgba(56, 189, 248, 0.35)',
                backgroundColor: '#020617',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '16px',
                textAlign: 'center',
                fontSize: '11px',
                color: '#94a3b8'
              }}
            >
              Clique em <strong>"Gerar Imagem 3D Ensinando o Conserto"</strong> para montar a ilustração 3D com o equipamento, ferramentas selecionadas e passo a passo antes de fazer o conserto de verdade.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}