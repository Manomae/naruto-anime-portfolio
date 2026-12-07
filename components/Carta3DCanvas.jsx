/**
 * @file Carta3DCanvas.jsx
 * @description Renderizador 3D interativo com Three.js, verso com efeito e clique para virar 180°
 * @author EmanuelsilvART / Emanuel Anime Studio & Productions
 */

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

function quebrarTexto(ctx, texto, larguraMaxima) {
  const palavras = String(texto || '').split(' ');
  const linhas = [];
  let linhaAtual = '';

  for (const palavra of palavras) {
    const teste = linhaAtual ? `${linhaAtual} ${palavra}` : palavra;
    if (ctx.measureText(teste).width > larguraMaxima && linhaAtual) {
      linhas.push(linhaAtual);
      linhaAtual = palavra;
    } else {
      linhaAtual = teste;
    }
  }
  if (linhaAtual) linhas.push(linhaAtual);
  return linhas;
}

function criarTexturaFallback(carta) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 740;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#090d16';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = carta.cor || '#00f0ff';
  ctx.lineWidth = 10;
  ctx.strokeRect(18, 18, canvas.width - 36, canvas.height - 36);

  ctx.fillStyle = carta.cor || '#00f0ff';
  ctx.font = 'bold 28px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(carta.simbolo || carta.categoria, canvas.width / 2, 95);

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText(carta.nome, canvas.width / 2, 360);

  ctx.fillStyle = carta.aura || '#94a3b8';
  ctx.font = '22px sans-serif';
  ctx.fillText(
    `ATK ${carta.atk} / DEF ${carta.def} • NV ${carta.nivel}`,
    canvas.width / 2,
    420
  );

  const textura = new THREE.CanvasTexture(canvas);
  textura.colorSpace = THREE.SRGBColorSpace;
  return textura;
}

function criarTexturaVerso(carta) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 740;
  const ctx = canvas.getContext('2d');

  const corPrimaria = carta.cor || '#00f0ff';
  const corAura = carta.aura || '#38bdf8';

  const gradiente = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  gradiente.addColorStop(0, '#070b14');
  gradiente.addColorStop(0.5, '#111827');
  gradiente.addColorStop(1, '#070b14');
  ctx.fillStyle = gradiente;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = corPrimaria;
  ctx.lineWidth = 10;
  ctx.strokeRect(18, 18, canvas.width - 36, canvas.height - 36);

  ctx.strokeStyle = corAura;
  ctx.lineWidth = 2;
  ctx.strokeRect(32, 32, canvas.width - 64, canvas.height - 64);

  ctx.textAlign = 'center';
  ctx.fillStyle = corPrimaria;
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText(carta.simbolo || carta.categoria, canvas.width / 2, 84);

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 28px sans-serif';
  const linhasTitulo = quebrarTexto(ctx, carta.nome, 420);
  linhasTitulo.forEach((linha, idx) => {
    ctx.fillText(linha, canvas.width / 2, 132 + idx * 34);
  });

  ctx.fillStyle = corAura;
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText(
    `${carta.categoria} • ${carta.tipo} • NV ${carta.nivel}`,
    canvas.width / 2,
    215
  );

  // Caixa de efeito
  ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
  ctx.fillRect(46, 250, canvas.width - 92, 260);
  ctx.strokeStyle = corPrimaria;
  ctx.lineWidth = 2;
  ctx.strokeRect(46, 250, canvas.width - 92, 260);

  ctx.fillStyle = '#e2e8f0';
  ctx.font = '22px sans-serif';
  const linhasEfeito = quebrarTexto(ctx, carta.efeito || '', 380);
  linhasEfeito.forEach((linha, idx) => {
    ctx.fillText(linha, canvas.width / 2, 298 + idx * 32);
  });

  // ATK / DEF
  ctx.fillStyle = corPrimaria;
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText(
    `ATK ${carta.atk}  /  DEF ${carta.def}`,
    canvas.width / 2,
    575
  );

  // Assinatura
  ctx.fillStyle = corAura;
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText(
    carta.marcaDagua || 'EmanuelsilvART',
    canvas.width / 2,
    665
  );

  const textura = new THREE.CanvasTexture(canvas);
  textura.colorSpace = THREE.SRGBColorSpace;
  return textura;
}

export default function Carta3DCanvas({
  carta,
  width = 320,
  height = 460,
  viradaInicial = false,
  onVirar
}) {
  const containerRef = useRef(null);
  const ponteiroRef = useRef({ x: 0, y: 0 });
  const viradaRef = useRef(viradaInicial);
  const [virada, setVirada] = useState(viradaInicial);

  useEffect(() => {
    viradaRef.current = virada;
  }, [virada]);

  useEffect(() => {
    setVirada(viradaInicial);
    viradaRef.current = viradaInicial;
  }, [viradaInicial, carta?.id, carta?.nome]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !carta) return;

    const cena = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.z = 5.2;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const luzAmbiente = new THREE.AmbientLight(0xffffff, 0.85);
    cena.add(luzAmbiente);

    const luzPrincipal = new THREE.PointLight(
      new THREE.Color(carta.cor || '#00f0ff'),
      3.5,
      14
    );
    luzPrincipal.position.set(2.2, 2.5, 3.2);
    cena.add(luzPrincipal);

    const luzAura = new THREE.PointLight(
      new THREE.Color(carta.aura || '#38bdf8'),
      2.2,
      12
    );
    luzAura.position.set(-2.2, -1.8, 2.4);
    cena.add(luzAura);

    const grupoCarta = new THREE.Group();
    cena.add(grupoCarta);

    const geometriaCorpo = new THREE.BoxGeometry(2.35, 3.4, 0.08);
    const materialCorpo = new THREE.MeshStandardMaterial({
      color: new THREE.Color(carta.cor || '#00f0ff'),
      metalness: 0.65,
      roughness: 0.25
    });
    const corpoCarta = new THREE.Mesh(geometriaCorpo, materialCorpo);
    grupoCarta.add(corpoCarta);

    const geometriaFace = new THREE.PlaneGeometry(2.18, 3.22);
    const materialFace = new THREE.MeshStandardMaterial({
      map: criarTexturaFallback(carta),
      roughness: 0.35,
      metalness: 0.15
    });
    const faceCarta = new THREE.Mesh(geometriaFace, materialFace);
    faceCarta.position.z = 0.045;
    grupoCarta.add(faceCarta);

    const texturaVerso = criarTexturaVerso(carta);
    const geometriaVerso = new THREE.PlaneGeometry(2.18, 3.22);
    const materialVerso = new THREE.MeshStandardMaterial({
      map: texturaVerso,
      roughness: 0.4,
      metalness: 0.15
    });
    const versoCarta = new THREE.Mesh(geometriaVerso, materialVerso);
    versoCarta.rotation.y = Math.PI;
    versoCarta.position.z = -0.045;
    grupoCarta.add(versoCarta);

    const geometriaBrilho = new THREE.PlaneGeometry(2.22, 3.26);
    const materialBrilho = new THREE.MeshBasicMaterial({
      color: new THREE.Color(carta.aura || '#e0f2fe'),
      transparent: true,
      opacity: 0.08,
      blending: THREE.AdditiveBlending
    });
    const camadaBrilho = new THREE.Mesh(geometriaBrilho, materialBrilho);
    camadaBrilho.position.z = 0.052;
    grupoCarta.add(camadaBrilho);

    let ativo = true;
    const loader = new THREE.TextureLoader();

    if (carta.imagem) {
      loader.load(
        carta.imagem,
        (texturaCarregada) => {
          if (!ativo) return;
          texturaCarregada.colorSpace = THREE.SRGBColorSpace;
          materialFace.map?.dispose();
          materialFace.map = texturaCarregada;
          materialFace.needsUpdate = true;
        },
        undefined,
        () => {}
      );
    }

    const aoMoverPonteiros = (evento) => {
      const rect = container.getBoundingClientRect();
      const nx = ((evento.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((evento.clientY - rect.top) / rect.height) * 2 - 1;
      ponteiroRef.current = { x: nx, y: ny };
    };

    const aoSairPonteiros = () => {
      ponteiroRef.current = { x: 0, y: 0 };
    };

    const aoClicar = () => {
      const proximoEstado = !viradaRef.current;
      viradaRef.current = proximoEstado;
      setVirada(proximoEstado);
      onVirar?.(proximoEstado, carta);
    };

    container.addEventListener('pointermove', aoMoverPonteiros);
    container.addEventListener('pointerleave', aoSairPonteiros);
    container.addEventListener('click', aoClicar);

    const relogio = new THREE.Clock();
    let frameId;

    const animar = () => {
      if (!ativo) return;
      frameId = requestAnimationFrame(animar);

      const t = relogio.getElapsedTime();
      const rotacaoBaseY = viradaRef.current ? Math.PI : 0;
      const alvoRotY = rotacaoBaseY + ponteiroRef.current.x * 0.45;
      const alvoRotX = -ponteiroRef.current.y * 0.35;

      grupoCarta.rotation.y += (alvoRotY - grupoCarta.rotation.y) * 0.1;
      grupoCarta.rotation.x += (alvoRotX - grupoCarta.rotation.x) * 0.1;
      grupoCarta.position.y = Math.sin(t * 2.2) * 0.06;

      camadaBrilho.position.z = viradaRef.current ? -0.052 : 0.052;
      camadaBrilho.rotation.y = viradaRef.current ? Math.PI : 0;
      camadaBrilho.material.opacity = 0.07 + Math.sin(t * 3) * 0.03;

      renderer.render(cena, camera);
    };

    animar();

    return () => {
      ativo = false;
      cancelAnimationFrame(frameId);
      container.removeEventListener('pointermove', aoMoverPonteiros);
      container.removeEventListener('pointerleave', aoSairPonteiros);
      container.removeEventListener('click', aoClicar);
      geometriaCorpo.dispose();
      geometriaFace.dispose();
      geometriaVerso.dispose();
      geometriaBrilho.dispose();
      materialCorpo.dispose();
      materialFace.dispose();
      materialVerso.dispose();
      materialBrilho.dispose();
      renderer.dispose();
    };
  }, [carta, width, height, onVirar]);

  return (
    <div
      ref={containerRef}
      title="Clique para virar a carta"
      style={{
        width: `${width}px`,
        height: `${height}px`,
        cursor: 'pointer',
        touchAction: 'none'
      }}
    />
  );
}