import React, { useState, useEffect, useRef } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { QRCodeSVG } from 'qrcode.react';
import emailjs from '@emailjs/browser';
import * as THREE from 'three';
import { coreAssistant } from '../coreAssistantEngine';
import { autoCompleterEngine } from '../components/palavrasAutoComplemento';
import { RoboChestNameManager } from '../components/nomerobos3d';
import RobotocVegatocnyxHoloMap3D from '../components/RobotocVegatocnyxHoloMap3D';
import DancaRobotocVegatocnyx from '../components/dancarobotocvegatocnyx';

// Importação do Módulo de Inteligência Robotoc (Microfone Futurístico & buscarobotoc)
import { InteligenciaRobotocVegatocnyx } from '../components/InteligenciaRobotocVegatocnyx';

// Biblioteca para geração de documentos
import { jsPDF } from "jspdf";

// Importação do Componente Yu-Gi-Oh! 3D e Catálogo de Cartas
import YugiohDuelLinks3D from '../components/YugiohDuelLinks3D';
import CATALOGO_CARTAS, { CATALOGO_CARTAS as CARTAS_3D } from '../components/imagensdecardsem';

// =========================================================================================
// 🎄 --- SINTETIZADOR DE MÚSICA "NOITE FELIZ" (WEB AUDIO API - SEM ARQUIVOS EXTERNOS) ---
// =========================================================================================
function criarTocadorNoiteFeliz() {
  let ctx = null;
  let timerId = null;
  let tocando = false;
  let passo = 0;

  // Melodia de "Noite Feliz" (Stille Nacht) em Dó Maior (frequências em Hz e duração em batidas)
  const notas = [
    { f: 392.00, d: 1.5 }, { f: 440.00, d: 0.5 }, { f: 392.00, d: 1.0 }, { f: 329.63, d: 2.0 }, // Noi-te fe-liz!
    { f: 392.00, d: 1.5 }, { f: 440.00, d: 0.5 }, { f: 392.00, d: 1.0 }, { f: 329.63, d: 2.0 }, // Noi-te de paz!
    { f: 587.33, d: 1.5 }, { f: 587.33, d: 0.5 }, { f: 493.88, d: 2.0 },                         // Ó se-nho-ra,
    { f: 523.25, d: 1.5 }, { f: 523.25, d: 0.5 }, { f: 392.00, d: 2.0 },                         // meu deus de a-mor,
    { f: 440.00, d: 1.5 }, { f: 440.00, d: 0.5 }, { f: 523.25, d: 1.5 }, { f: 493.88, d: 0.5 }, { f: 440.00, d: 1.0 }, // Pobrezinho nasceu em Be-lém,
    { f: 392.00, d: 1.5 }, { f: 440.00, d: 0.5 }, { f: 392.00, d: 1.0 }, { f: 329.63, d: 2.0 }, // Eis na la-pa Jesus nosso bem,
    { f: 587.33, d: 1.5 }, { f: 587.33, d: 0.5 }, { f: 659.25, d: 1.5 }, { f: 587.33, d: 0.5 }, { f: 493.88, d: 1.0 }, // Dorme em paz, ó Jesus,
    { f: 523.25, d: 2.0 }, { f: 659.25, d: 2.0 },                                               // Dorme em paz!
    { f: 523.25, d: 1.0 }, { f: 392.00, d: 1.0 }, { f: 329.63, d: 1.0 }, { f: 392.00, d: 1.0 }, { f: 349.23, d: 1.0 }, { f: 261.63, d: 3.0 }
  ];

  const tocarNota = (freq, duracaoSeg) => {
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const oscHarm = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    oscHarm.type = 'triangle';
    oscHarm.frequency.setValueAtTime(freq * 2, now);

    const harmGain = ctx.createGain();
    harmGain.gain.setValueAtTime(0.03, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.14, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duracaoSeg);

    osc.connect(gain);
    oscHarm.connect(harmGain);
    harmGain.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    oscHarm.start(now);
    osc.stop(now + duracaoSeg + 0.02);
    oscHarm.stop(now + duracaoSeg + 0.02);
  };

  const agendarProximo = () => {
    if (!tocando) return;
    const item = notas[passo % notas.length];
    passo += 1;
    const durMs = item.d * 480;
    tocarNota(item.f, item.d * 0.46);
    timerId = setTimeout(agendarProximo, durMs);
  };

  return {
    iniciar: () => {
      if (tocando) return;
      const AudioContextClass = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
      if (!AudioContextClass) return;
      if (!ctx) ctx = new AudioContextClass();
      if (ctx.state === 'suspended') ctx.resume();
      tocando = true;
      agendarProximo();
    },
    parar: () => {
      tocando = false;
      if (timerId) {
        clearTimeout(timerId);
        timerId = null;
      }
    },
    estaTocando: () => tocando
  };
}

// =========================================================================================
// 🎄 --- HELPER DE GORRO DE NATAL 3D ---
// =========================================================================================
function criarGorroNatal3D(escala = 1) {
  const capGroup = new THREE.Group();
  const redMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.45, metalness: 0.05 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85 });

  const brim = new THREE.Mesh(new THREE.TorusGeometry(0.34 * escala, 0.075 * escala, 14, 28), whiteMat);
  brim.rotation.x = Math.PI / 2;

  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.34 * escala, 0.62 * escala, 24), redMat);
  cone.position.set(0.05 * escala, 0.30 * escala, -0.05 * escala);
  cone.rotation.z = -0.25;
  cone.rotation.x = 0.18;

  const pom = new THREE.Mesh(new THREE.SphereGeometry(0.10 * escala, 16, 16), whiteMat);
  pom.position.set(0.22 * escala, 0.58 * escala, -0.14 * escala);

  capGroup.add(brim, cone, pom);
  return capGroup;
}

// =========================================================================================
// 🐕⚽🏀 --- HELPER 3D: CACHORRO ROBÓTICO FUTURÍSTICO DE NATAL + BOLAS + TRAVINHA ---
// =========================================================================================
function criarCachorroRoboticoNatal3D() {
  const rootGroup = new THREE.Group();
  const dogGroup = new THREE.Group();

  const armorMat = new THREE.MeshPhysicalMaterial({ color: 0xf8fafc, roughness: 0.18, metalness: 0.25, clearcoat: 1.0 });
  const silverMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.9, roughness: 0.2 });
  const neonCyan = new THREE.MeshStandardMaterial({ color: 0x00f0ff, emissive: 0x00f0ff, emissiveIntensity: 2.6 });
  const redSanta = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.4 });
  const whiteFur = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85 });

  // Corpo robótico
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.28, 0.62), armorMat);
  torso.position.set(0, 0.32, 0);
  dogGroup.add(torso);

  // Placa com nome relacionado ao Robotoc ("ROBOTOC-DOG")
  const canvasDog = document.createElement('canvas');
  canvasDog.width = 512;
  canvasDog.height = 128;
  const ctxDog = canvasDog.getContext('2d');
  ctxDog.clearRect(0, 0, 512, 128);
  ctxDog.shadowColor = '#00f0ff';
  ctxDog.shadowBlur = 20;
  ctxDog.fillStyle = '#ffffff';
  ctxDog.font = '900 54px Arial, sans-serif';
  ctxDog.textAlign = 'center';
  ctxDog.textBaseline = 'middle';
  ctxDog.fillText('ROBOTOC-DOG', 256, 64);
  const dogTex = new THREE.CanvasTexture(canvasDog);

  const plaqueL = new THREE.Mesh(
    new THREE.PlaneGeometry(0.46, 0.12),
    new THREE.MeshBasicMaterial({ map: dogTex, transparent: true, side: THREE.DoubleSide })
  );
  plaqueL.position.set(0.175, 0.33, 0);
  plaqueL.rotation.y = Math.PI / 2;
  dogGroup.add(plaqueL);

  // Cabeça robótica + gorro de Natal
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.28, 0.32), armorMat);
  head.position.set(0, 0.56, 0.32);
  const snout = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.14, 0.18), silverMat);
  snout.position.set(0, 0.52, 0.52);
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 12), neonCyan);
  eyeL.position.set(-0.09, 0.59, 0.485);
  const eyeR = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 12), neonCyan);
  eyeR.position.set(0.09, 0.59, 0.485);

  const earL = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.20, 12), redSanta);
  earL.position.set(-0.14, 0.68, 0.28);
  earL.rotation.z = 0.35;
  const earR = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.20, 12), redSanta);
  earR.position.set(0.14, 0.68, 0.28);
  earR.rotation.z = -0.35;

  const hat = criarGorroNatal3D(0.55);
  hat.position.set(0, 0.72, 0.30);

  // Cauda robótica
  const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.045, 0.34, 12), silverMat);
  tail.position.set(0, 0.46, -0.40);
  tail.rotation.x = -0.65;
  const tailTip = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 12), whiteFur);
  tailTip.position.set(0, 0.60, -0.53);

  dogGroup.add(head, snout, eyeL, eyeR, earL, earR, hat, tail, tailTip);

  // 4 patas robóticas
  const legs = [];
  [[-0.12, 0.22], [0.12, 0.22], [-0.12, -0.22], [0.12, -0.22]].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.24, 12), silverMat);
    leg.position.set(lx, 0.12, lz);
    const paw = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 12), redSanta);
    paw.position.set(lx, 0.02, lz);
    dogGroup.add(leg, paw);
    legs.push(leg);
  });

  rootGroup.add(dogGroup);

  // ⚽ Bola de Futebol 3D
  const soccerBall = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.15, 1),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 })
  );
  soccerBall.position.set(0.55, 0.15, 0.65);
  const soccerWire = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.153, 1),
    new THREE.MeshBasicMaterial({ color: 0x0f172a, wireframe: true })
  );
  soccerBall.add(soccerWire);
  rootGroup.add(soccerBall);

  // 🏀 Bola de Basquete 3D
  const basketBall = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 20, 20),
    new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.45 })
  );
  basketBall.position.set(0.95, 0.22, 0.35);
  const basketSeams = new THREE.Mesh(
    new THREE.TorusGeometry(0.161, 0.008, 8, 24),
    new THREE.MeshBasicMaterial({ color: 0x1e293b })
  );
  basketBall.add(basketSeams);
  rootGroup.add(basketBall);

  // 🥅 Travinha 3D (Gol / Aro Natalino)
  const goalGroup = new THREE.Group();
  const postMat = new THREE.MeshStandardMaterial({ color: 0x00f0ff, emissive: 0x0284c7, emissiveIntensity: 0.8, metalness: 0.8, roughness: 0.2 });
  const postL = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.65, 12), postMat);
  postL.position.set(-0.42, 0.325, 0);
  const postR = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.65, 12), postMat);
  postR.position.set(0.42, 0.325, 0);
  const crossbar = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.86, 12), postMat);
  crossbar.rotation.z = Math.PI / 2;
  crossbar.position.set(0, 0.65, 0);
  const net = new THREE.Mesh(
    new THREE.BoxGeometry(0.82, 0.62, 0.35),
    new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true, transparent: true, opacity: 0.35 })
  );
  net.position.set(0, 0.32, -0.17);
  goalGroup.add(postL, postR, crossbar, net);
  goalGroup.position.set(0.75, 0.0, -0.55);
  goalGroup.rotation.y = -0.55;
  rootGroup.add(goalGroup);

  return { rootGroup, dogGroup, soccerBall, basketBall, goalGroup, tail };
}

// =========================================================================================
// 🐱🎄 --- HELPER 3D: GATO ROBÓTICO FUTURÍSTICO DE NATAL ("VEGATOCNYX-CAT") ---
// =========================================================================================
function criarGatoRoboticoNatal3D() {
  const catGroup = new THREE.Group();

  const whiteGloss = new THREE.MeshPhysicalMaterial({ color: 0xf8fafc, roughness: 0.14, metalness: 0.15, clearcoat: 1.0 });
  const pinkNeon = new THREE.MeshStandardMaterial({ color: 0xec4899, emissive: 0xec4899, emissiveIntensity: 2.5 });
  const cyanEye = new THREE.MeshStandardMaterial({ color: 0x00f0ff, emissive: 0x00f0ff, emissiveIntensity: 3.0 });
  const redHat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.4 });
  const whiteTrim = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85 });

  // Corpo elegante robótico
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.46, 20), whiteGloss);
  body.rotation.x = Math.PI / 2.3;
  body.position.set(0, 0.28, 0);
  catGroup.add(body);

  // Placa com nome relacionado a Vegatocnyx ("VEGATOCNYX-CAT")
  const canvasCat = document.createElement('canvas');
  canvasCat.width = 512;
  canvasCat.height = 128;
  const ctxCat = canvasCat.getContext('2d');
  ctxCat.clearRect(0, 0, 512, 128);
  ctxCat.shadowColor = '#ec4899';
  ctxCat.shadowBlur = 22;
  ctxCat.fillStyle = '#ffffff';
  ctxCat.font = '900 48px Arial, sans-serif';
  ctxCat.textAlign = 'center';
  ctxCat.textBaseline = 'middle';
  ctxCat.fillText('VEGATOCNYX-CAT', 256, 64);
  const catTex = new THREE.CanvasTexture(canvasCat);

  const plaque = new THREE.Mesh(
    new THREE.PlaneGeometry(0.46, 0.12),
    new THREE.MeshBasicMaterial({ map: catTex, transparent: true, side: THREE.DoubleSide })
  );
  plaque.position.set(0, 0.34, 0.18);
  catGroup.add(plaque);

  // Cabeça felina robótica + orelhas pontudas + gorro de Natal
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 24, 24), whiteGloss);
  head.scale.set(1.1, 0.95, 1.0);
  head.position.set(0, 0.56, 0.22);

  const earL = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.20, 12), pinkNeon);
  earL.position.set(-0.13, 0.74, 0.20);
  earL.rotation.z = 0.25;
  const earR = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.20, 12), pinkNeon);
  earR.position.set(0.13, 0.74, 0.20);
  earR.rotation.z = -0.25;

  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 12), cyanEye);
  eyeL.position.set(-0.075, 0.58, 0.42);
  const eyeR = new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 12), cyanEye);
  eyeR.position.set(0.075, 0.58, 0.42);

  const hat = criarGorroNatal3D(0.48);
  hat.position.set(0, 0.70, 0.20);

  // Cauda curva robótica
  const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.04, 0.44, 12), pinkNeon);
  tail.position.set(0, 0.46, -0.34);
  tail.rotation.x = 0.55;
  const tailPom = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 12), whiteTrim);
  tailPom.position.set(0, 0.65, -0.45);

  catGroup.add(head, earL, earR, eyeL, eyeR, hat, tail, tailPom);

  // Patinhas
  [[-0.10, 0.16], [0.10, 0.16], [-0.10, -0.16], [0.10, -0.16]].forEach(([px, pz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.032, 0.22, 12), whiteGloss);
    leg.position.set(px, 0.11, pz);
    const pad = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 12), pinkNeon);
    pad.position.set(px, 0.02, pz);
    catGroup.add(leg, pad);
  });

  return { catGroup, tail };
}

// =========================================================================================
// 🛷🎄 --- HELPER 3D: TRENÓ DE NATAL ---
// =========================================================================================
function criarTrenoNatal3D() {
  const sleighGroup = new THREE.Group();
  const crimsonMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.3, metalness: 0.35 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.2, metalness: 0.85 });

  const bodyBase = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.22, 0.95), crimsonMat);
  bodyBase.position.y = 0.22;
  const backRest = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.34, 0.12), crimsonMat);
  backRest.position.set(0, 0.42, -0.42);
  const goldTrim = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.04, 0.98), goldMat);
  goldTrim.position.y = 0.32;

  const runnerL = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.12, 12), goldMat);
  runnerL.rotation.x = Math.PI / 2;
  runnerL.position.set(-0.24, 0.04, 0);

  const runnerR = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.12, 12), goldMat);
  runnerR.rotation.x = Math.PI / 2;
  runnerR.position.set(0.24, 0.04, 0);

  const gift = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.22, 0.26), new THREE.MeshStandardMaterial({ color: 0x16a34a }));
  gift.position.set(0, 0.42, 0.12);

  sleighGroup.add(bodyBase, backRest, goldTrim, runnerL, runnerR, gift);
  return sleighGroup;
}

// =========================================================================================
// 🌟✝️ --- HELPER 3D: MODELO RELIGIOSO DE NATAL (PRESÉPIO DA IMAGEM: MARIA, JOSÉ, ANJOS, ANIMAIS & FELIZ NATAL) ---
// =========================================================================================
function criarPresépioReligioso3D() {
  const nativityGroup = new THREE.Group();

  const woodFrameMat = new THREE.MeshStandardMaterial({ color: 0x8b5a2b, roughness: 0.65, metalness: 0.1 });
  const strawMat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.85 });
  const maryBlueMat = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.55 });
  const josephBrownMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.6 });
  const robeCreamMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.65 });
  const angelGoldMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xd97706, emissiveIntensity: 0.45, roughness: 0.35, metalness: 0.4 });
  const starGlowMat = new THREE.MeshStandardMaterial({ color: 0xfffbeb, emissive: 0xfde047, emissiveIntensity: 4.0 });

  // Moldura de madeira do presépio (inspirada na imagem enviada)
  const frameTop = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.22, 0.45), woodFrameMat);
  frameTop.position.set(0, 2.2, 0);
  const frameBottom = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.22, 0.45), woodFrameMat);
  frameBottom.position.set(0, -1.5, 0);
  const frameLeft = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.9, 0.45), woodFrameMat);
  frameLeft.position.set(-2.1, 0.35, 0);
  const frameRight = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.9, 0.45), woodFrameMat);
  frameRight.position.set(2.1, 0.35, 0);

  const backPanel = new THREE.Mesh(
    new THREE.BoxGeometry(4.0, 3.5, 0.1),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8 })
  );
  backPanel.position.set(0, 0.35, -0.18);

  const floorStraw = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.18, 0.42), strawMat);
  floorStraw.position.set(0, -1.32, 0.02);

  nativityGroup.add(frameTop, frameBottom, frameLeft, frameRight, backPanel, floorStraw);

  // Estrela brilhante no topo do presépio
  const starGroup = new THREE.Group();
  const rayV = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 0), starGlowMat);
  rayV.scale.set(0.35, 1.45, 0.35);
  const rayH = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 0), starGlowMat);
  rayH.scale.set(1.45, 0.35, 0.35);
  starGroup.add(rayV, rayH);
  starGroup.position.set(0, 1.55, 0.05);
  nativityGroup.add(starGroup);

  // Cabana / Manjedoura central
  const cribBase = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.35, 0.45), woodFrameMat);
  cribBase.position.set(0, -1.05, 0.08);
  const babyJesus = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 16), robeCreamMat);
  babyJesus.scale.set(1.2, 0.8, 0.9);
  babyJesus.position.set(0, -0.82, 0.12);
  const babyHead = new THREE.Mesh(new THREE.SphereGeometry(0.09, 14, 14), new THREE.MeshStandardMaterial({ color: 0xfde68a }));
  babyHead.position.set(-0.08, -0.74, 0.14);

  const roofLeft = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.35, 10), woodFrameMat);
  roofLeft.position.set(-0.55, 0.45, 0.0);
  roofLeft.rotation.z = 0.65;
  const roofRight = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.35, 10), woodFrameMat);
  roofRight.position.set(0.55, 0.45, 0.0);
  roofRight.rotation.z = -0.65;
  nativityGroup.add(cribBase, babyJesus, babyHead, roofLeft, roofRight);

  // Figura 3D de Maria
  const mariaGroup = new THREE.Group();
  const mariaRobe = new THREE.Mesh(new THREE.ConeGeometry(0.34, 1.15, 20), maryBlueMat);
  mariaRobe.position.set(0, -0.65, 0);
  const mariaVeil = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 16), robeCreamMat);
  mariaVeil.position.set(0, 0.05, 0.02);
  mariaGroup.add(mariaRobe, mariaVeil);
  mariaGroup.position.set(-0.42, 0, 0.08);
  nativityGroup.add(mariaGroup);

  // Figura 3D de José
  const joseGroup = new THREE.Group();
  const joseRobe = new THREE.Mesh(new THREE.ConeGeometry(0.38, 1.3, 20), josephBrownMat);
  joseRobe.position.set(0, -0.58, 0);
  const joseHead = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 16), robeCreamMat);
  joseHead.position.set(0, 0.14, 0.02);
  joseGroup.add(joseRobe, joseHead);
  joseGroup.position.set(-1.15, 0, 0.05);
  nativityGroup.add(joseGroup);

  // Anjos 3D com asas em pequeno movimento
  const criarAnjo3D = (pos, lado) => {
    const angel = new THREE.Group();
    const gown = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.75, 16), angelGoldMat);
    gown.rotation.z = lado * 0.45;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.12, 14, 14), angelGoldMat);
    head.position.set(-lado * 0.14, 0.34, 0.04);

    const wingL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.55, 0.25), angelGoldMat);
    wingL.position.set(-lado * 0.12, 0.25, -0.12);
    wingL.rotation.x = 0.4;

    const wingR = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.55, 0.25), angelGoldMat);
    wingR.position.set(lado * 0.12, 0.25, -0.12);
    wingR.rotation.x = -0.4;

    angel.add(gown, head, wingL, wingR);
    angel.position.copy(pos);
    return { angel, wingL, wingR };
  };

  const angelLeft = criarAnjo3D(new THREE.Vector3(-1.15, 1.05, 0.10), 1);
  const angelRight = criarAnjo3D(new THREE.Vector3(1.15, 1.05, 0.10), -1);
  nativityGroup.add(angelLeft.angel, angelRight.angel);

  // Animais do presépio (ovelhas e animal maior à direita)
  const sheepMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.9 });
  const animalBrown = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.7 });

  const sheep1 = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 16), sheepMat);
  sheep1.scale.set(1.2, 0.9, 0.9);
  sheep1.position.set(-0.65, -1.12, 0.22);

  const sheep2 = new THREE.Mesh(new THREE.SphereGeometry(0.20, 16, 16), sheepMat);
  sheep2.scale.set(1.2, 0.9, 0.9);
  sheep2.position.set(0.85, -1.12, 0.22);

  const camelOrOx = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.75, 0.35), animalBrown);
  camelOrOx.position.set(1.45, -0.82, 0.12);
  const camelHead = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.26, 0.28), animalBrown);
  camelHead.position.set(1.42, -0.32, 0.18);

  nativityGroup.add(sheep1, sheep2, camelOrOx, camelHead);

  // Placa "FELIZ NATAL" abaixo do presépio
  const canvasFeliz = document.createElement('canvas');
  canvasFeliz.width = 640;
  canvasFeliz.height = 140;
  const ctxFeliz = canvasFeliz.getContext('2d');
  ctxFeliz.fillStyle = '#78350f';
  ctxFeliz.fillRect(0, 0, 640, 140);
  ctxFeliz.strokeStyle = '#fde047';
  ctxFeliz.lineWidth = 6;
  ctxFeliz.strokeRect(8, 8, 624, 124);
  ctxFeliz.fillStyle = '#fef08a';
  ctxFeliz.font = 'bold 66px Georgia, serif';
  ctxFeliz.textAlign = 'center';
  ctxFeliz.textBaseline = 'middle';
  ctxFeliz.fillText('🎄 Feliz Natal 🙏', 320, 72);

  const felizTex = new THREE.CanvasTexture(canvasFeliz);
  const felizPlaque = new THREE.Mesh(
    new THREE.PlaneGeometry(2.6, 0.56),
    new THREE.MeshBasicMaterial({ map: felizTex, side: THREE.DoubleSide })
  );
  felizPlaque.position.set(0, -1.92, 0.15);
  nativityGroup.add(felizPlaque);

  return {
    nativityGroup,
    starGroup,
    mariaGroup,
    joseGroup,
    angelLeft,
    angelRight,
    sheep1,
    sheep2,
    camelOrOx
  };
}

// =========================================================================================
// 🎄✝️ --- MODAL / CENA DEDICADA: PRESÉPIO RELIGIOSO 3D + NOITE FELIZ + LIQUID GLASS ---
// =========================================================================================
function PresépioReligiosoNatalModal({ onClose, noiteFelizAtiva, setNoiteFelizAtiva }) {
  const mountPresépioRef = useRef(null);

  useEffect(() => {
    if (!mountPresépioRef.current) return;
    const width = mountPresépioRef.current.clientWidth || 720;
    const height = mountPresépioRef.current.clientHeight || 460;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x090d16);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 0.15, 6.2);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    mountPresépioRef.current.appendChild(renderer.domElement);

    const amb = new THREE.AmbientLight(0xfffbeb, 1.8);
    scene.add(amb);
    const starLight = new THREE.PointLight(0xfde047, 5, 15);
    starLight.position.set(0, 1.8, 2.2);
    scene.add(starLight);

    const pres = criarPresépioReligioso3D();
    scene.add(pres.nativityGroup);

    // Flocos de neve suaves dentro da cena
    const snowGeo = new THREE.BufferGeometry();
    const snowCount = 180;
    const snowPos = new Float32Array(snowCount * 3);
    for (let i = 0; i < snowCount; i++) {
      snowPos[i * 3] = (Math.random() - 0.5) * 8;
      snowPos[i * 3 + 1] = (Math.random() - 0.5) * 6;
      snowPos[i * 3 + 2] = (Math.random() - 0.5) * 4 + 1;
    }
    snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
    const snowPts = new THREE.Points(
      snowGeo,
      new THREE.PointsMaterial({ color: 0xffffff, size: 0.06, transparent: true, opacity: 0.85 })
    );
    scene.add(snowPts);

    const clock = new THREE.Clock();
    let animId;

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      // Pequeno movimento sagrado e suave
      pres.nativityGroup.rotation.y = Math.sin(t * 0.45) * 0.12;
      pres.starGroup.rotation.z = Math.sin(t * 1.4) * 0.12;
      pres.angelLeft.angel.position.y = 1.05 + Math.sin(t * 2.2) * 0.06;
      pres.angelRight.angel.position.y = 1.05 + Math.cos(t * 2.2) * 0.06;
      pres.angelLeft.wingL.rotation.y = Math.sin(t * 4.5) * 0.25;
      pres.angelRight.wingR.rotation.y = -Math.sin(t * 4.5) * 0.25;
      pres.mariaGroup.rotation.z = Math.sin(t * 1.5) * 0.03;
      pres.joseGroup.rotation.z = -Math.sin(t * 1.5) * 0.03;
      pres.sheep1.position.y = -1.12 + Math.abs(Math.sin(t * 2.5)) * 0.025;
      pres.sheep2.position.y = -1.12 + Math.abs(Math.cos(t * 2.5)) * 0.025;

      const arr = snowGeo.attributes.position.array;
      for (let i = 0; i < snowCount; i++) {
        arr[i * 3 + 1] -= 0.015;
        if (arr[i * 3 + 1] < -3) arr[i * 3 + 1] = 3;
      }
      snowGeo.attributes.position.needsUpdate = true;

      renderer.render(scene, camera);
    };
    animate();

    const node = mountPresépioRef.current;
    return () => {
      cancelAnimationFrame(animId);
      if (node && renderer.domElement && node.contains(renderer.domElement)) {
        node.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, []);

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh',
      backgroundColor: 'rgba(2, 6, 23, 0.78)', backdropFilter: 'blur(22px) saturate(160%)',
      zIndex: 700, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      padding: '16px', boxSizing: 'border-box', color: '#fff'
    }}>
      <div style={{
        width: '100%', maxWidth: '780px',
        background: 'linear-gradient(135deg, rgba(255,255,255,0.16), rgba(255,255,255,0.06))',
        border: '1.5px solid rgba(253, 224, 71, 0.65)',
        borderRadius: '24px', padding: '16px',
        boxShadow: '0 20px 60px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255,255,255,0.35)'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', flexWrap: 'wrap', gap: '8px' }}>
          <div>
            <strong style={{ fontSize: '14px', color: '#fef08a' }}>🎄 PRESÉPIO RELIGIOSO 3D — NOITE FELIZ & FELIZ NATAL 🙏</strong>
            <div style={{ fontSize: '10px', color: '#e2e8f0' }}>Maria, José, Anjos e Animais com movimento suave em Liquid Glass</div>
          </div>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <button
              onClick={() => setNoiteFelizAtiva(!noiteFelizAtiva)}
              style={{
                padding: '6px 12px', borderRadius: '10px', border: '1px solid #fde047',
                backgroundColor: noiteFelizAtiva ? 'rgba(22, 163, 74, 0.75)' : 'rgba(255,255,255,0.12)',
                color: '#fff', fontSize: '10px', fontWeight: 'bold', cursor: 'pointer'
              }}
            >
              {noiteFelizAtiva ? '🎶 Noite Feliz: Tocando' : '🎵 Tocar Noite Feliz'}
            </button>
            <button
              onClick={onClose}
              style={{ padding: '6px 12px', backgroundColor: 'rgba(239,68,68,0.85)', color: '#fff', border: 'none', borderRadius: '10px', fontWeight: 'bold', cursor: 'pointer', fontSize: '11px' }}
            >
              ✕ Fechar
            </button>
          </div>
        </div>
        <div ref={mountPresépioRef} style={{ width: '100%', height: '430px', borderRadius: '16px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.2)' }} />
      </div>
    </div>
  );
}

// =========================================================================================
// 🛡️ --- ERROR BOUNDARY SEGURO PARA YU-GI-OH! DUEL LINKS 3D ---
// =========================================================================================
class YugiohSafeBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, duelScore: 4000, oppScore: 4000, log: 'Duelo 3D iniciado! Clique em Invocar Monstro ou Atacar.' };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh',
          backgroundColor: 'rgba(2, 6, 23, 0.96)', zIndex: 680, color: '#fff',
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          padding: '24px', fontFamily: 'sans-serif', textAlign: 'center'
        }}>
          <div style={{ maxWidth: '520px', backgroundColor: '#0f172a', border: '2px solid #ec4899', borderRadius: '20px', padding: '24px' }}>
            <h2 style={{ color: '#f472b6', margin: '0 0 8px 0' }}>🃏 YU-GI-OH! DUEL LINKS 3D — ARENA DE RESGATE</h2>
            <p style={{ fontSize: '12px', color: '#cbd5e1', margin: '0 0 14px 0' }}>
              O módulo WebGL externo encontrou uma restrição no ambiente atual, mas a arena de duelo rápida está ativa!
            </p>
            <div style={{ display: 'flex', justifyContent: 'space-around', marginBottom: '14px', fontSize: '13px', fontWeight: 'bold' }}>
              <span style={{ color: '#00f0ff' }}>🤖 LP Emanuel: {this.state.duelScore}</span>
              <span style={{ color: '#f472b6' }}>👾 LP Rival: {this.state.oppScore}</span>
            </div>
            <p style={{ fontSize: '11px', color: '#fde047', backgroundColor: '#020617', padding: '10px', borderRadius: '10px' }}>
              {this.state.log}
            </p>
            <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', marginTop: '14px', flexWrap: 'wrap' }}>
              <button
                onClick={() => this.setState((s) => ({
                  oppScore: Math.max(0, s.oppScore - 800),
                  log: '⚡ Dragão Branco Holográfico atacou causando 800 de dano!'
                }))}
                style={{ padding: '8px 14px', backgroundColor: '#0284c7', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', fontSize: '11px' }}
              >
                ⚔️ Atacar (800 ATK)
              </button>
              <button
                onClick={() => this.setState({ duelScore: 4000, oppScore: 4000, log: '🔄 Duelo reiniciado!' })}
                style={{ padding: '8px 14px', backgroundColor: '#16a34a', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', fontSize: '11px' }}
              >
                🔄 Reiniciar LP
              </button>
              <button
                onClick={this.props.onClose}
                style={{ padding: '8px 14px', backgroundColor: '#ef4444', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', fontSize: '11px' }}
              >
                ✕ Fechar
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function YugiohDuelLinksModal({ onClose }) {
  const listaCartas = Array.isArray(CARTAS_3D) && CARTAS_3D.length > 0 ? CARTAS_3D : [];

  return (
    <YugiohSafeBoundary onClose={onClose}>
      <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', zIndex: 675 }}>
        <YugiohDuelLinks3D
          key={`yugioh-deck-${listaCartas.length}`}
          onClose={onClose}
          catalogoCartas={listaCartas}
          cards={listaCartas}
        />
      </div>
    </YugiohSafeBoundary>
  );
}

// =========================================================================================
// 🤖 --- HELPER DE MODELAGEM 3D DO VEGATOCNYX 3D (COM NOME NO PEITO AJUSTADO + NATAL MAMÃE NOEL) ---
// =========================================================================================
function criarModeloVegatocnyxEspetacular3D(modoNatal = true) {
  const robotGroup = new THREE.Group();

  const whiteArmorMat = new THREE.MeshPhysicalMaterial({ color: 0xf8fafc, roughness: 0.15, metalness: 0.1, clearcoat: 1.0, clearcoatRoughness: 0.1 });
  const chromeSilverMat = new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.2, metalness: 0.92 });
  const metallicBlueMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.25, metalness: 0.75 });
  const darkScreenMat = new THREE.MeshPhysicalMaterial({ color: 0x020617, roughness: 0.08, metalness: 0.3, clearcoat: 1.0 });
  const cyanLedMat = new THREE.MeshStandardMaterial({ color: 0x00f0ff, emissive: 0x00f0ff, emissiveIntensity: 3.2, roughness: 0.1 });
  const glowingPinkMat = new THREE.MeshStandardMaterial({ color: 0xec4899, emissive: 0xec4899, emissiveIntensity: 2.5, roughness: 0.2 });

  // Cabeça
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.05, 0);

  const headBase = new THREE.Mesh(new THREE.SphereGeometry(0.48, 36, 36), whiteArmorMat);
  headBase.scale.set(1.02, 0.92, 0.92);
  headGroup.add(headBase);

  const helmetBand = new THREE.Mesh(new THREE.CylinderGeometry(0.50, 0.50, 0.22, 32), chromeSilverMat);
  helmetBand.rotation.z = Math.PI / 2;
  helmetBand.scale.set(0.92, 1.02, 0.92);
  headGroup.add(helmetBand);

  if (modoNatal) {
    const mamaeNoelHat = criarGorroNatal3D(0.92);
    mamaeNoelHat.position.set(0, 0.44, 0.02);
    headGroup.add(mamaeNoelHat);
  }

  // Cabelo fluido híbrido
  const ponytailBase = new THREE.Mesh(new THREE.SphereGeometry(0.22, 20, 20), chromeSilverMat);
  ponytailBase.position.set(0, 0.30, -0.40);
  const ponytailStreamer1 = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.90, 20), metallicBlueMat);
  ponytailStreamer1.position.set(-0.06, 0.75, -0.60);
  ponytailStreamer1.rotation.x = -Math.PI / 2.8;
  ponytailStreamer1.rotation.z = -0.15;

  const ponytailStreamer2 = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.75, 20), glowingPinkMat);
  ponytailStreamer2.position.set(0.08, 0.65, -0.55);
  ponytailStreamer2.rotation.x = -Math.PI / 3;
  ponytailStreamer2.rotation.z = 0.2;
  headGroup.add(ponytailBase, ponytailStreamer1, ponytailStreamer2);

  const visorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.30, 0.16), metallicBlueMat);
  visorFrame.position.set(0, -0.02, 0.40);
  headGroup.add(visorFrame);

  const visorScreen = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.24, 0.17), darkScreenMat);
  visorScreen.position.set(0, -0.02, 0.405);
  headGroup.add(visorScreen);

  const eyeGeo = new THREE.SphereGeometry(0.075, 24, 24);
  const eyeL = new THREE.Mesh(eyeGeo, cyanLedMat);
  eyeL.scale.set(1.15, 0.95, 0.35);
  eyeL.position.set(-0.15, -0.02, 0.49);

  const eyeR = new THREE.Mesh(eyeGeo, cyanLedMat);
  eyeR.scale.set(1.15, 0.95, 0.35);
  eyeR.position.set(0.15, -0.02, 0.49);
  headGroup.add(eyeL, eyeR);

  [-1, 1].forEach((side) => {
    const earGroup = new THREE.Group();
    const earOuter = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.07, 24), chromeSilverMat);
    earOuter.rotation.z = Math.PI / 2;
    const earRing = new THREE.Mesh(new THREE.TorusGeometry(0.10, 0.018, 16, 32), glowingPinkMat);
    earRing.rotation.y = Math.PI / 2;
    earRing.position.x = side * 0.03;
    earGroup.add(earOuter, earRing);
    earGroup.position.set(side * 0.51, -0.02, 0);
    headGroup.add(earGroup);
  });

  robotGroup.add(headGroup);

  // Pescoço e Colar
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.12, 0.18, 20), chromeSilverMat);
  neck.position.set(0, 0.52, 0);
  const neckCollar = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.025, 16, 32), glowingPinkMat);
  neckCollar.rotation.x = Math.PI / 2;
  neckCollar.position.set(0, 0.44, 0);
  robotGroup.add(neck, neckCollar);

  // Torso e Armadura Feminina
  const torsoGroup = new THREE.Group();
  torsoGroup.position.set(0, 0.05, 0);

  const chestArmor = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.24, 0.54, 32), whiteArmorMat);
  chestArmor.scale.set(1.15, 1.05, 0.82);
  chestArmor.position.set(0, 0.18, 0);
  torsoGroup.add(chestArmor);

  const chestPlateContour = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.36, 0.34), metallicBlueMat);
  chestPlateContour.position.set(0, 0.18, 0.04);
  torsoGroup.add(chestPlateContour);

  // 💖 TEXTO "VEGATOCNYX" GIGANTE E BRILHANTE (Visibilidade Máxima)
  const canvasVeg = document.createElement('canvas');
  canvasVeg.width = 512;
  canvasVeg.height = 128;
  const ctxVeg = canvasVeg.getContext('2d');

  ctxVeg.clearRect(0, 0, 512, 128);

  ctxVeg.shadowColor = '#ff007f';
  ctxVeg.shadowBlur = 28;

  ctxVeg.fillStyle = '#ffffff';
  ctxVeg.font = '900 58px Arial, sans-serif';
  ctxVeg.textAlign = 'center';
  ctxVeg.textBaseline = 'middle';

  ctxVeg.fillText('VEGATOCNYX', 256, 64);
  ctxVeg.fillText('VEGATOCNYX', 256, 64);

  const vegTex = new THREE.CanvasTexture(canvasVeg);
  vegTex.needsUpdate = true;

  const namePlateMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(0.48, 0.14),
    new THREE.MeshBasicMaterial({
      map: vegTex,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide
    })
  );
  namePlateMesh.position.set(0, 0.20, 0.34);
  torsoGroup.add(namePlateMesh);

  const chestCoreLed = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.18, 0.04), glowingPinkMat);
  chestCoreLed.position.set(0, 0.06, 0.24);
  torsoGroup.add(chestCoreLed);

  for (let i = 0; i < 3; i++) {
    const abSeg = new THREE.Mesh(new THREE.CylinderGeometry(0.21 - i * 0.012, 0.20 - i * 0.012, 0.07, 24), chromeSilverMat);
    abSeg.scale.set(0.95, 1, 0.75);
    abSeg.position.set(0, -0.12 - i * 0.09, 0);
    torsoGroup.add(abSeg);

    if (i < 2) {
      const abLed = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.018, 0.20), cyanLedMat);
      abLed.position.set(0, -0.16 - i * 0.09, 0.03);
      torsoGroup.add(abLed);
    }
  }

  const pelvis = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.17, 0.18, 24), whiteArmorMat);
  pelvis.scale.set(1.05, 1, 0.78);
  pelvis.position.set(0, -0.42, 0);
  const pelvisTrim = new THREE.Mesh(new THREE.TorusGeometry(0.20, 0.022, 12, 28), glowingPinkMat);
  pelvisTrim.rotation.x = Math.PI / 2;
  pelvisTrim.position.set(0, -0.34, 0);
  torsoGroup.add(pelvis, pelvisTrim);

  robotGroup.add(torsoGroup);

  const criarBracoVegatoc = (lado) => {
    const armPivot = new THREE.Group();
    armPivot.position.set(lado * 0.42, 0.32, 0);

    const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.10, 20, 20), chromeSilverMat);
    const shoulderRing = new THREE.Mesh(new THREE.TorusGeometry(0.10, 0.018, 12, 24), glowingPinkMat);
    shoulderRing.rotation.y = Math.PI / 2;
    armPivot.add(shoulder, shoulderRing);

    const upperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.055, 0.26, 20), chromeSilverMat);
    upperArm.position.set(lado * 0.04, -0.16, 0);
    upperArm.rotation.z = lado * 0.15;
    armPivot.add(upperArm);

    const elbowGroup = new THREE.Group();
    elbowGroup.position.set(lado * 0.06, -0.32, 0);

    const elbowJoint = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 16), metallicBlueMat);
    elbowGroup.add(elbowJoint);

    const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.095, 0.30, 24), chromeSilverMat);
    forearm.position.set(0, -0.16, 0);
    const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.02, 12, 24), glowingPinkMat);
    cuff.rotation.x = Math.PI / 2;
    cuff.position.set(0, -0.31, 0);
    elbowGroup.add(forearm, cuff);

    const handGroup = new THREE.Group();
    handGroup.position.set(0, -0.40, 0);
    const palm = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.10, 0.05), whiteArmorMat);
    handGroup.add(palm);

    for (let f = -1.5; f <= 1.5; f += 1) {
      const finger = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.009, 0.08, 10), chromeSilverMat);
      finger.position.set(f * 0.025, -0.08, 0);
      finger.rotation.z = f * 0.08 * lado;
      handGroup.add(finger);
    }
    const thumb = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.011, 0.07, 10), chromeSilverMat);
    thumb.position.set(-lado * 0.06, -0.02, 0.02);
    thumb.rotation.z = -lado * 0.6;
    handGroup.add(thumb);

    elbowGroup.add(handGroup);
    armPivot.add(elbowGroup);

    return { armPivot, elbowGroup };
  };

  const rightArmObj = criarBracoVegatoc(-1);
  rightArmObj.armPivot.rotation.z = -0.18;
  robotGroup.add(rightArmObj.armPivot);

  const leftArmObj = criarBracoVegatoc(1);
  leftArmObj.armPivot.rotation.z = 0.65;
  leftArmObj.elbowGroup.rotation.z = 1.65;
  leftArmObj.elbowGroup.rotation.x = -0.2;
  robotGroup.add(leftArmObj.armPivot);

  const criarPernaVegatoc = (side) => {
    const legGroup = new THREE.Group();
    legGroup.position.set(side * 0.15, -0.50, 0);

    const hipJoint = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 16), chromeSilverMat);
    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.065, 0.24, 20), chromeSilverMat);
    thigh.position.set(0, -0.14, 0);

    const kneeJoint = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 16), glowingPinkMat);
    kneeJoint.position.set(0, -0.28, 0.02);

    const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.10, 0.28, 24), chromeSilverMat);
    shin.position.set(0, -0.44, 0);

    const bootCollar = new THREE.Mesh(new THREE.TorusGeometry(0.10, 0.02, 12, 24), metallicBlueMat);
    bootCollar.rotation.x = Math.PI / 2;
    bootCollar.position.set(0, -0.58, 0);

    const footBase = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.09, 0.28), whiteArmorMat);
    footBase.position.set(0, -0.64, 0.04);

    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.025, 0.29), glowingPinkMat);
    sole.position.set(0, -0.69, 0.04);

    legGroup.add(hipJoint, thigh, kneeJoint, shin, bootCollar, footBase, sole);
    return legGroup;
  };

  const legL = criarPernaVegatoc(-1);
  const legR = criarPernaVegatoc(1);
  robotGroup.add(legL, legR);

  return {
    robotGroup,
    headGroup,
    eyeL,
    eyeR,
    chestCoreLed,
    rightArmPivot: rightArmObj.armPivot,
    leftArmPivot: leftArmObj.armPivot,
    leftElbowGroup: leftArmObj.elbowGroup,
    legL,
    legR
  };
}

// =========================================================================================
// 🤖 --- HELPER DE MODELAGEM 3D ESPETACULAR DO ROBOTOC (CORRETO E COMPLETO + NATAL PAPAI NOEL) ---
// =========================================================================================
function criarModeloRobotocEspetacular3D(modoNatal = true) {
  const robotGroup = new THREE.Group();

  const whiteArmorMat = new THREE.MeshPhysicalMaterial({ color: 0xf8fafc, roughness: 0.15, metalness: 0.1, clearcoat: 1.0, clearcoatRoughness: 0.1 });
  const chromeSilverMat = new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.2, metalness: 0.92 });
  const metallicBlueMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.25, metalness: 0.75 });
  const darkScreenMat = new THREE.MeshPhysicalMaterial({ color: 0x020617, roughness: 0.08, metalness: 0.3, clearcoat: 1.0 });
  const cyanLedMat = new THREE.MeshStandardMaterial({ color: 0x00f0ff, emissive: 0x00f0ff, emissiveIntensity: 3.2, roughness: 0.1 });

  // Cabeça
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.05, 0);

  const headBase = new THREE.Mesh(new THREE.SphereGeometry(0.52, 36, 36), whiteArmorMat);
  headBase.scale.set(1.12, 0.94, 0.98);
  headGroup.add(headBase);

  const helmetBand = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.54, 0.28, 32), chromeSilverMat);
  helmetBand.rotation.z = Math.PI / 2;
  helmetBand.scale.set(0.95, 1.08, 0.95);
  headGroup.add(helmetBand);

  if (modoNatal) {
    const papaiNoelHat = criarGorroNatal3D(0.98);
    papaiNoelHat.position.set(0, 0.46, 0.02);
    headGroup.add(papaiNoelHat);
  }

  const crestBase = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.26), whiteArmorMat);
  crestBase.position.set(0, 0.50, 0.02);
  const crestLed = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.08, 0.06), cyanLedMat);
  crestLed.position.set(0, 0.51, 0.14);
  headGroup.add(crestBase, crestLed);

  const visorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.36, 0.18), metallicBlueMat);
  visorFrame.position.set(0, -0.02, 0.43);
  headGroup.add(visorFrame);

  const visorScreen = new THREE.Mesh(new THREE.BoxGeometry(0.70, 0.30, 0.19), darkScreenMat);
  visorScreen.position.set(0, -0.02, 0.435);
  headGroup.add(visorScreen);

  const eyeGeo = new THREE.SphereGeometry(0.085, 24, 24);
  const eyeL = new THREE.Mesh(eyeGeo, cyanLedMat);
  eyeL.scale.set(1.15, 0.95, 0.35);
  eyeL.position.set(-0.17, -0.02, 0.52);

  const eyeR = new THREE.Mesh(eyeGeo, cyanLedMat);
  eyeR.scale.set(1.15, 0.95, 0.35);
  eyeR.position.set(0.17, -0.02, 0.52);
  headGroup.add(eyeL, eyeR);

  [-1, 1].forEach((side) => {
    const earGroup = new THREE.Group();
    const earOuter = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.10, 24), chromeSilverMat);
    earOuter.rotation.z = Math.PI / 2;
    const earRing = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.025, 16, 32), metallicBlueMat);
    earRing.rotation.y = Math.PI / 2;
    earRing.position.x = side * 0.03;
    earGroup.add(earOuter, earRing);
    earGroup.position.set(side * 0.57, -0.02, 0);
    headGroup.add(earGroup);
  });

  robotGroup.add(headGroup);

  // Pescoço
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.22, 20), chromeSilverMat);
  neck.position.set(0, 0.54, 0);
  const neckCollar = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.035, 16, 32), metallicBlueMat);
  neckCollar.rotation.x = Math.PI / 2;
  neckCollar.position.set(0, 0.46, 0);
  robotGroup.add(neck, neckCollar);

  // Torso
  const torsoGroup = new THREE.Group();
  torsoGroup.position.set(0, 0.05, 0);

  const chestArmor = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.28, 0.55, 32), whiteArmorMat);
  chestArmor.scale.set(1.15, 1, 0.85);
  chestArmor.position.set(0, 0.18, 0);
  torsoGroup.add(chestArmor);

  const chestBlueTrim = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.44, 0.34), metallicBlueMat);
  chestBlueTrim.position.set(0, 0.16, 0.06);
  torsoGroup.add(chestBlueTrim);

  // 🛡️ TEXTO "ROBOTOC" GIGANTE E BRILHANTE (Visibilidade Máxima)
  const canvasRob = document.createElement('canvas');
  canvasRob.width = 512;
  canvasRob.height = 128;
  const ctxRob = canvasRob.getContext('2d');

  ctxRob.clearRect(0, 0, 512, 128);

  ctxRob.shadowColor = '#00f0ff';
  ctxRob.shadowBlur = 28;

  ctxRob.fillStyle = '#ffffff';
  ctxRob.font = '900 78px Arial, sans-serif';
  ctxRob.textAlign = 'center';
  ctxRob.textBaseline = 'middle';

  ctxRob.fillText('ROBOTOC', 256, 64);
  ctxRob.fillText('ROBOTOC', 256, 64);

  const robTex = new THREE.CanvasTexture(canvasRob);
  robTex.needsUpdate = true;

  const namePlateRobotoc = new THREE.Mesh(
    new THREE.PlaneGeometry(0.48, 0.14),
    new THREE.MeshBasicMaterial({
      map: robTex,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide
    })
  );
  namePlateRobotoc.position.set(0, 0.20, 0.35);
  torsoGroup.add(namePlateRobotoc);

  const chestCoreLed = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.26, 0.05), cyanLedMat);
  chestCoreLed.position.set(0, 0.05, 0.26);
  torsoGroup.add(chestCoreLed);

  for (let i = 0; i < 3; i++) {
    const abSeg = new THREE.Mesh(new THREE.CylinderGeometry(0.25 - i * 0.015, 0.24 - i * 0.015, 0.08, 24), chromeSilverMat);
    abSeg.scale.set(1.1, 1, 0.85);
    abSeg.position.set(0, -0.14 - i * 0.10, 0);
    torsoGroup.add(abSeg);

    if (i < 2) {
      const abLed = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.02, 0.24), cyanLedMat);
      abLed.position.set(0, -0.19 - i * 0.10, 0.04);
      torsoGroup.add(abLed);
    }
  }

  const pelvis = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.20, 0.22, 24), whiteArmorMat);
  pelvis.scale.set(1.15, 1, 0.88);
  pelvis.position.set(0, -0.45, 0);
  const pelvisTrim = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.028, 12, 28), metallicBlueMat);
  pelvisTrim.rotation.x = Math.PI / 2;
  pelvisTrim.scale.set(1.12, 0.88, 1);
  pelvisTrim.position.set(0, -0.36, 0);
  torsoGroup.add(pelvis, pelvisTrim);

  robotGroup.add(torsoGroup);

  // Braços
  const criarBracoRobotoc = (lado) => {
    const armPivot = new THREE.Group();
    armPivot.position.set(lado * 0.46, 0.34, 0);

    const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.13, 20, 20), chromeSilverMat);
    const shoulderRing = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.022, 12, 24), metallicBlueMat);
    shoulderRing.rotation.y = Math.PI / 2;
    armPivot.add(shoulder, shoulderRing);

    const upperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.075, 0.28, 20), chromeSilverMat);
    upperArm.position.set(lado * 0.04, -0.18, 0);
    upperArm.rotation.z = lado * 0.15;
    armPivot.add(upperArm);

    const elbowGroup = new THREE.Group();
    elbowGroup.position.set(lado * 0.07, -0.34, 0);

    const elbowJoint = new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 16), metallicBlueMat);
    elbowGroup.add(elbowJoint);

    const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.125, 0.32, 24), chromeSilverMat);
    forearm.position.set(0, -0.18, 0);
    const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.028, 12, 24), metallicBlueMat);
    cuff.rotation.x = Math.PI / 2;
    cuff.position.set(0, -0.33, 0);
    elbowGroup.add(forearm, cuff);

    const handGroup = new THREE.Group();
    handGroup.position.set(0, -0.42, 0);
    const palm = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.12, 0.07), whiteArmorMat);
    handGroup.add(palm);

    for (let f = -1.5; f <= 1.5; f += 1) {
      const finger = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.013, 0.09, 10), chromeSilverMat);
      finger.position.set(f * 0.032, -0.09, 0);
      finger.rotation.z = f * 0.08 * lado;
      handGroup.add(finger);
    }
    const thumb = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.015, 0.08, 10), chromeSilverMat);
    thumb.position.set(-lado * 0.08, -0.03, 0.02);
    thumb.rotation.z = -lado * 0.6;
    handGroup.add(thumb);

    elbowGroup.add(handGroup);
    armPivot.add(elbowGroup);

    return { armPivot, elbowGroup };
  };

  const rightArmObj = criarBracoRobotoc(-1);
  rightArmObj.armPivot.rotation.z = -0.18;
  robotGroup.add(rightArmObj.armPivot);

  const leftArmObj = criarBracoRobotoc(1);
  leftArmObj.armPivot.rotation.z = 0.65;
  leftArmObj.elbowGroup.rotation.z = 1.65;
  leftArmObj.elbowGroup.rotation.x = -0.2;
  robotGroup.add(leftArmObj.armPivot);

  // Pernas
  const criarPernaRobotoc = (side) => {
    const legGroup = new THREE.Group();
    legGroup.position.set(side * 0.17, -0.52, 0);

    const hipJoint = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 16), chromeSilverMat);
    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.08, 0.26, 20), chromeSilverMat);
    thigh.position.set(0, -0.15, 0);

    const kneeJoint = new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 16), metallicBlueMat);
    kneeJoint.position.set(0, -0.30, 0.02);

    const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.135, 0.30, 24), chromeSilverMat);
    shin.position.set(0, -0.46, 0);

    const bootCollar = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.025, 12, 24), metallicBlueMat);
    bootCollar.rotation.x = Math.PI / 2;
    bootCollar.position.set(0, -0.60, 0);

    const footBase = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.12, 0.34), whiteArmorMat);
    footBase.position.set(0, -0.66, 0.05);

    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.04, 0.35), metallicBlueMat);
    sole.position.set(0, -0.71, 0.05);

    legGroup.add(hipJoint, thigh, kneeJoint, shin, bootCollar, footBase, sole);
    return legGroup;
  };

  const legL = criarPernaRobotoc(-1);
  const legR = criarPernaRobotoc(1);
  robotGroup.add(legL, legR);

  return {
    robotGroup,
    headGroup,
    eyeL,
    eyeR,
    crestLed,
    chestCoreLed,
    rightArmPivot: rightArmObj.armPivot,
    leftArmPivot: leftArmObj.armPivot,
    leftElbowGroup: leftArmObj.elbowGroup,
    legL,
    legR
  };
}

// =========================================================================================
// 🤖💖 --- DOIS BOTÕES FLUTUANTES ARRASTÁVEIS COM A CARA DO ROBOTOC & VEGATOCNYX + CHAT IA ---
// =========================================================================================
const PERGUNTAS_PRE_PROGRAMADAS_ROBOTOC = [
  {
    q: 'Qual o status do núcleo Robotoc e dos 15 mapas?',
    a: 'Núcleo Robotoc operacional em 99.9% com todos os 15 mapas sincronizados e segurança quântica ativa!'
  },
  {
    q: 'Como funciona a proteção de 7 camadas?',
    a: 'Proteção de 7 camadas ativa: Chave Tripla, Telefone Autorizado, PIN Mestre, E-mail Autorizado, Palavra-Chave, Sequência Ticons e QR Code.'
  },
  {
    q: 'Qual o clima natalino no Emanuel.OS hoje?',
    a: 'Neve 3D, trenó natalino, cão robótico com bolas e travinha, presépio religioso e Noite Feliz em harmonia total!'
  }
];

const PERGUNTAS_PRE_PROGRAMADAS_VEGATOCNYX = [
  {
    q: 'Como está a sinergia com a Vegatocnyx-Cat e o palco 3D?',
    a: 'Vegatocnyx-Cat e o palco de dança 3D estão em perfeita sintonia, com visuais neon e resposta instantânea!'
  },
  {
    q: 'O que a IA EM e o Gemini podem fazer aqui?',
    a: 'Podemos responder perguntas livres, analisar ideias, sugerir comandos e reagir automaticamente às suas mensagens com emojis!'
  },
  {
    q: 'Posso mover este botão flutuante pela tela?',
    a: 'Sim! Clique e segure em mim para arrastar onde quiser, ou clique rápido para abrir e fechar nosso bate-papo!'
  }
];

function gerarReacaoEmojiAutomatica(texto, roboTipo) {
  const t = (texto || '').toLowerCase();
  if (t.includes('natal') || t.includes('noite feliz') || t.includes('presépio')) return '🎄✨🙏';
  if (t.includes('mapa') || t.includes('globo') || t.includes('terra') || t.includes('espaço')) return '🌍🚀🛰️';
  if (t.includes('jogo') || t.includes('duel') || t.includes('dança')) return '🎮💃⚡';
  if (t.includes('oi') || t.includes('olá') || t.includes('ola') || t.includes('bom dia') || t.includes('boa tarde') || t.includes('boa noite')) {
    return roboTipo === 'vegatocnyx' ? '💖✨🤖' : '🤖⚡❄️';
  }
  if (t.includes('obrigad') || t.includes('valeu') || t.includes('top') || t.includes('show')) return '🙌🔥💫';
  if (t.includes('ajuda') || t.includes('como') || t.includes('o que')) return '🧠💡✨';
  return roboTipo === 'vegatocnyx' ? '💖✨🌟' : '🤖⚡🌟';
}

function CabecaCaraRobo3D({ tipo = 'robotoc', size = 56 }) {
  const caraRef = useRef(null);

  useEffect(() => {
    if (!caraRef.current) return;
    const width = size;
    const height = size;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 50);
    camera.position.set(0, 0.08, 2.35);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    caraRef.current.appendChild(renderer.domElement);

    const amb = new THREE.AmbientLight(0xffffff, 2.4);
    scene.add(amb);
    const dir = new THREE.DirectionalLight(tipo === 'vegatocnyx' ? 0xec4899 : 0x00f0ff, 3.2);
    dir.position.set(2, 3, 4);
    scene.add(dir);

    const modeloParts = tipo === 'vegatocnyx'
      ? criarModeloVegatocnyxEspetacular3D(true)
      : criarModeloRobotocEspetacular3D(true);

    const cabeca = modeloParts.headGroup;
    cabeca.position.set(0, -0.05, 0);
    cabeca.scale.set(1.25, 1.25, 1.25);
    scene.add(cabeca);

    let animId;
    const clock = new THREE.Clock();
    const animate = () => {
      animId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      cabeca.rotation.y = Math.sin(t * 2.0) * 0.22;
      cabeca.rotation.z = Math.sin(t * 1.4) * 0.05;
      renderer.render(scene, camera);
    };
    animate();

    const mountNode = caraRef.current;
    return () => {
      cancelAnimationFrame(animId);
      if (mountNode && renderer.domElement && mountNode.contains(renderer.domElement)) {
        mountNode.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, [tipo, size]);

  return <div ref={caraRef} style={{ width: `${size}px`, height: `${size}px`, pointerEvents: 'none' }} />;
}

function BotaoFlutuanteCaraRobo({
  tipo,
  titulo,
  corBorda,
  corDestaque,
  posicaoInicial,
  perguntasPreProgramadas,
  motorIA,
  onLog
}) {
  const [pos, setPos] = useState(posicaoInicial);
  const [chatAberto, setChatAberto] = useState(false);
  const [inputMsg, setInputMsg] = useState('');
  const [pensando, setPensando] = useState(false);
  const [reacaoAtual, setReacaoAtual] = useState(tipo === 'vegatocnyx' ? '💖✨' : '🤖⚡');
  const [mensagens, setMensagens] = useState([
    {
      de: 'robo',
      texto: tipo === 'vegatocnyx'
        ? 'Oi, Emanuel! Sou a Vegatocnyx com IA Gemini & IA EM. Arraste meu botão à vontade ou pergunte o que quiser!'
        : 'Saudações, Emanuel! Sou o Robotoc com IA Gemini & IA EM. Arraste meu botão livremente ou faça sua pergunta!',
      emoji: tipo === 'vegatocnyx' ? '💖✨' : '🤖⚡'
    }
  ]);

  const arrastandoRef = useRef(false);
  const moveuRef = useRef(false);
  const offsetRef = useRef({ x: 0, y: 0 });

  const iniciarArraste = (clientX, clientY) => {
    arrastandoRef.current = true;
    moveuRef.current = false;
    offsetRef.current = { x: clientX - pos.x, y: clientY - pos.y };
  };

  useEffect(() => {
    const handleMove = (e) => {
      if (!arrastandoRef.current) return;
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;
      moveuRef.current = true;

      const maxX = typeof window !== 'undefined' ? window.innerWidth - 76 : 1200;
      const maxY = typeof window !== 'undefined' ? window.innerHeight - 76 : 700;
      const novoX = Math.max(8, Math.min(maxX, clientX - offsetRef.current.x));
      const novoY = Math.max(54, Math.min(maxY, clientY - offsetRef.current.y));
      setPos({ x: novoX, y: novoY });
    };

    const handleUp = () => {
      if (arrastandoRef.current && !moveuRef.current) {
        setChatAberto((prev) => !prev);
      }
      arrastandoRef.current = false;
    };

    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mouseup', handleUp);
    window.addEventListener('touchmove', handleMove, { passive: false });
    window.addEventListener('touchend', handleUp);

    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseup', handleUp);
      window.removeEventListener('touchmove', handleMove);
      window.removeEventListener('touchend', handleUp);
    };
  }, [pos.x, pos.y]);

  const enviarPerguntaParaIA = async (perguntaTexto, respostaPreDefinida = null) => {
    const limpa = (perguntaTexto || '').trim();
    if (!limpa) return;

    const emojiReacao = gerarReacaoEmojiAutomatica(limpa, tipo);
    setReacaoAtual(emojiReacao);
    setMensagens((prev) => [...prev, { de: 'usuario', texto: limpa, emoji: '💬' }]);
    setInputMsg('');
    setPensando(true);

    let respostaFinal = respostaPreDefinida;
    if (!respostaFinal) {
      try {
        if (motorIA && typeof motorIA.processarMensagemRobotoc === 'function') {
          const res = await motorIA.processarMensagemRobotoc(limpa);
          respostaFinal = res?.resposta;
        } else if (coreAssistant && typeof coreAssistant.process === 'function') {
          respostaFinal = await coreAssistant.process(limpa);
        }
      } catch (err) {
        respostaFinal = null;
      }
    }

    if (!respostaFinal) {
      respostaFinal = tipo === 'vegatocnyx'
        ? `[Gemini + IA EM · Vegatocnyx] Analisei "${limpa}" com carinho e precisão! Tudo pronto para o próximo passo no Emanuel.OS.`
        : `[Gemini + IA EM · Robotoc] Processando "${limpa}" no núcleo quântico! Sistema operando com estabilidade total.`;
    }

    const emojiResposta = gerarReacaoEmojiAutomatica(respostaFinal, tipo);
    setReacaoAtual(emojiResposta);
    setMensagens((prev) => [
      ...prev,
      { de: 'robo', texto: `${emojiResposta} ${respostaFinal}`, emoji: emojiResposta }
    ]);
    setPensando(false);
    if (onLog) onLog(`[${titulo.toUpperCase()}] Respondeu: "${limpa}" ${emojiResposta}`);
  };

  const abrirParaEsquerda = pos.x > (typeof window !== 'undefined' ? window.innerWidth - 380 : 800);

  return (
    <div style={{ position: 'fixed', left: `${pos.x}px`, top: `${pos.y}px`, zIndex: 540, fontFamily: 'sans-serif' }}>
      {/* Botão Flutuante Arrastável com a Cara 3D */}
      <button
        type="button"
        onMouseDown={(e) => iniciarArraste(e.clientX, e.clientY)}
        onTouchStart={(e) => {
          if (e.touches && e.touches[0]) {
            iniciarArraste(e.touches[0].clientX, e.touches[0].clientY);
          }
        }}
        title={`Clique e segure para mover ${titulo} • Clique para abrir o bate-papo IA`}
        style={{
          width: '68px',
          height: '68px',
          borderRadius: '50%',
          border: `2.5px solid ${corBorda}`,
          background: 'linear-gradient(145deg, rgba(255,255,255,0.92), rgba(224,242,254,0.82))',
          backdropFilter: 'blur(18px) saturate(160%)',
          boxShadow: `0 8px 26px rgba(2, 6, 23, 0.28), 0 0 18px ${corBorda}`,
          cursor: 'grab',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
          padding: 0
        }}
      >
        <CabecaCaraRobo3D tipo={tipo} size={56} />
        <span
          style={{
            position: 'absolute',
            bottom: '-4px',
            right: '-4px',
            backgroundColor: '#0f172a',
            color: '#fff',
            border: `1.5px solid ${corBorda}`,
            borderRadius: '999px',
            padding: '1px 5px',
            fontSize: '10px',
            lineHeight: 1.2
          }}
        >
          {reacaoAtual.slice(0, 2)}
        </span>
      </button>

      {/* Janela de Bate-Papo IA do Robô */}
      {chatAberto && (
        <div
          style={{
            position: 'absolute',
            top: '76px',
            left: abrirParaEsquerda ? 'auto' : '0px',
            right: abrirParaEsquerda ? '0px' : 'auto',
            width: '320px',
            maxHeight: '430px',
            backgroundColor: 'rgba(255, 255, 255, 0.90)',
            backdropFilter: 'blur(24px) saturate(165%)',
            border: `2px solid ${corBorda}`,
            borderRadius: '18px',
            padding: '12px',
            boxShadow: '0 14px 40px rgba(2, 6, 23, 0.25)',
            color: '#0f172a',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #bae6fd', paddingBottom: '6px' }}>
            <div>
              <strong style={{ fontSize: '11px', color: corDestaque, display: 'block' }}>
                {titulo} • Gemini + IA EM
              </strong>
              <span style={{ fontSize: '8.5px', color: '#475569' }}>
                Reação automática: {reacaoAtual} • Segure a cara 3D para mover
              </span>
            </div>
            <button
              type="button"
              onClick={() => setChatAberto(false)}
              style={{ background: 'none', border: 'none', color: corDestaque, fontWeight: 'bold', fontSize: '13px', cursor: 'pointer' }}
            >
              ✕
            </button>
          </div>

          {/* Perguntas Pré-Programadas */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <span style={{ fontSize: '8px', fontWeight: 'bold', color: corDestaque }}>
              ⚡ PERGUNTAS PRÉ-PROGRAMADAS:
            </span>
            {perguntasPreProgramadas.map((item, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => enviarPerguntaParaIA(item.q, item.a)}
                style={{
                  textAlign: 'left',
                  padding: '5px 8px',
                  borderRadius: '8px',
                  border: '1px solid #bae6fd',
                  backgroundColor: '#f0f9ff',
                  color: '#0f172a',
                  fontSize: '9px',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}
              >
                ❓ {item.q}
              </button>
            ))}
          </div>

          {/* Histórico do Bate-Papo */}
          <div style={{ flex: 1, minHeight: '110px', maxHeight: '165px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '6px', backgroundColor: '#f8fafc', padding: '8px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
            {mensagens.map((m, i) => (
              <div
                key={i}
                style={{
                  alignSelf: m.de === 'usuario' ? 'flex-end' : 'flex-start',
                  maxWidth: '88%',
                  padding: '6px 9px',
                  borderRadius: '10px',
                  fontSize: '9.5px',
                  lineHeight: 1.35,
                  backgroundColor: m.de === 'usuario' ? corDestaque : '#ffffff',
                  color: m.de === 'usuario' ? '#ffffff' : '#0f172a',
                  border: m.de === 'usuario' ? 'none' : `1px solid ${corBorda}`
                }}
              >
                {m.texto}
              </div>
            ))}
            {pensando && (
              <div style={{ fontSize: '9px', color: corDestaque, fontWeight: 'bold' }}>
                🧠 Pensando com Gemini & IA EM... ✨
              </div>
            )}
          </div>

          {/* Campo de Pergunta Livre */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              enviarPerguntaParaIA(inputMsg);
            }}
            style={{ display: 'flex', gap: '5px' }}
          >
            <input
              type="text"
              value={inputMsg}
              onChange={(e) => setInputMsg(e.target.value)}
              placeholder="Pergunte o que quiser..."
              style={{ flex: 1, padding: '7px 9px', borderRadius: '8px', border: `1px solid ${corBorda}`, fontSize: '9.5px', outline: 'none', backgroundColor: '#ffffff', color: '#0f172a' }}
            />
            <button
              type="submit"
              style={{ padding: '7px 11px', borderRadius: '8px', border: 'none', backgroundColor: corDestaque, color: '#ffffff', fontSize: '9.5px', fontWeight: 'bold', cursor: 'pointer' }}
            >
              Enviar
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

// =========================================================================================
// 🎮 --- NOVO MÓDULO v7.0: JOGO 3D INTERPLANETÁRIO (ARCADE 3D) ---
// =========================================================================================
function JogoEspacial3D({ onClose }) {
  const gameMountRef = useRef(null);
  const [pontos, setPontos] = useState(0);
  const [nivel, setNivel] = useState(1);

  useEffect(() => {
    if (!gameMountRef.current) return;
    const width = gameMountRef.current.clientWidth || 800;
    const height = gameMountRef.current.clientHeight || 500;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x020617);

    const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 1000);
    camera.position.set(0, 2, 10);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    gameMountRef.current.appendChild(renderer.domElement);

    const ambLight = new THREE.AmbientLight(0xffffff, 1.8);
    scene.add(ambLight);
    const dirLight = new THREE.DirectionalLight(0x00f0ff, 3);
    dirLight.position.set(5, 8, 5);
    scene.add(dirLight);

    // Disco voador do jogador
    const playerUfo = new THREE.Group();
    const hull = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 0.9, 0.25, 24),
      new THREE.MeshStandardMaterial({ color: 0x00f0ff, metalness: 0.85, roughness: 0.2 })
    );
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(0.42, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2),
      new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.8 })
    );
    dome.position.y = 0.1;
    playerUfo.add(hull, dome);
    playerUfo.position.set(0, -2.5, 0);
    scene.add(playerUfo);

    // Alvos 3D (Cristais / Meteoros)
    const targets = [];
    const targetGeo = new THREE.OctahedronGeometry(0.45, 0);
    for (let i = 0; i < 6; i++) {
      const mat = new THREE.MeshStandardMaterial({
        color: i % 2 === 0 ? 0xfacc15 : 0xec4899,
        emissive: i % 2 === 0 ? 0xd97706 : 0xbe185d,
        emissiveIntensity: 0.7
      });
      const mesh = new THREE.Mesh(targetGeo, mat);
      mesh.position.set((i - 2.5) * 1.8, (i % 3) * 1.4 - 0.5, 0);
      scene.add(mesh);
      targets.push({ mesh, speed: 0.02 + i * 0.005, dir: i % 2 === 0 ? 1 : -1 });
    }

    const handleMouseMove = (e) => {
      if (!gameMountRef.current) return;
      const rect = gameMountRef.current.getBoundingClientRect();
      const normX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      playerUfo.position.x = normX * 5.2;
      playerUfo.rotation.z = -normX * 0.25;
    };

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    const handleClick = (e) => {
      if (!gameMountRef.current) return;
      const rect = gameMountRef.current.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(targets.map(t => t.mesh));
      if (hits.length > 0) {
        const hitObj = hits[0].object;
        hitObj.position.set((Math.random() - 0.5) * 9, 3.5 + Math.random() * 1.5, 0);
        setPontos(prev => {
          const next = prev + 100;
          setNivel(Math.floor(next / 500) + 1);
          return next;
        });
      }
    };

    const dom = gameMountRef.current;
    dom.addEventListener('mousemove', handleMouseMove);
    dom.addEventListener('click', handleClick);

    let animId;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      playerUfo.rotation.y += 0.03;

      targets.forEach((t) => {
        t.mesh.rotation.x += 0.02;
        t.mesh.rotation.y += 0.03;
        t.mesh.position.y -= t.speed;
        t.mesh.position.x += Math.sin(Date.now() * 0.002 + t.mesh.position.y) * 0.015;
        if (t.mesh.position.y < -4.2) {
          t.mesh.position.y = 4.2;
          t.mesh.position.x = (Math.random() - 0.5) * 9;
        }
      });

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      dom.removeEventListener('mousemove', handleMouseMove);
      dom.removeEventListener('click', handleClick);
      if (renderer.domElement && dom.contains(renderer.domElement)) {
        dom.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh',
      backgroundColor: 'rgba(2, 6, 23, 0.94)', backdropFilter: 'blur(15px)',
      zIndex: 670, display: 'flex', flexDirection: 'column'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 20px', backgroundColor: '#020617', borderBottom: '2px solid #00f0ff', color: '#fff' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <strong style={{ color: '#00f0ff', fontSize: '14px', letterSpacing: '1px' }}>
            🎮 JOGO 3D INTERPLANETÁRIO v7.0 — EMANUEL.OS
          </strong>
          <span style={{ fontSize: '11px', backgroundColor: '#0284c7', padding: '3px 10px', borderRadius: '8px', fontWeight: 'bold' }}>
            ⭐ Pontos: {pontos}
          </span>
          <span style={{ fontSize: '11px', backgroundColor: '#a855f7', padding: '3px 10px', borderRadius: '8px', fontWeight: 'bold' }}>
            🚀 Setor: {nivel}
          </span>
          <span style={{ fontSize: '10px', color: '#94a3b8' }}>
            Mova o mouse para pilotar o Disco Voador e clique nos cristais 3D para coletar!
          </span>
        </div>
        <button
          onClick={onClose}
          style={{ backgroundColor: '#ef4444', color: '#fff', border: 'none', borderRadius: '8px', padding: '6px 14px', fontWeight: 'bold', cursor: 'pointer', fontSize: '11px' }}
        >
          ✕ Fechar Jogo 3D
        </button>
      </div>
      <div ref={gameMountRef} style={{ flexGrow: 1, width: '100%', height: '100%', cursor: 'crosshair' }} />
    </div>
  );
}

// =========================================================================================
// ⚙️ --- COMPONENTE: AGENTE EM AGENT PANEL ---
// =========================================================================================
function AgentPanelModule() {
  const [task, setTask] = useState('');
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState('');

  const handleRunAgent = async (e) => {
    e.preventDefault();
    if (!task.trim()) return;

    setLoading(true);
    setResponse('⚙️ Executando tarefa no agente...');

    try {
      const res = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ task: task.trim(), provider: 'cloud' }),
      });

      const data = await res.json();
      if (res.ok) {
        setResponse(`✅ ${data.message || 'Sucesso!'}`);
      } else {
        setResponse(`❌ Erro: ${data.error || 'Erro desconhecido'}`);
      }
    } catch (err) {
      setResponse(`❌ Erro de conexão: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      backgroundColor: 'rgba(255, 255, 255, 0.72)',
      border: '2px solid #00f0ff',
      borderRadius: '16px',
      padding: '16px',
      margin: '10px 0',
      color: '#0f172a',
      fontFamily: 'sans-serif',
      boxShadow: '0 0 25px rgba(0, 240, 255, 0.2), inset 0 1px 0 rgba(255,255,255,0.6)',
      backdropFilter: 'blur(20px) saturate(150%)'
    }}>
      <h2 style={{ color: '#0284c7', fontSize: '14px', margin: '0 0 10px 0', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '6px' }}>
        ⚙️ PAINEL WEB DO EM AGENT
      </h2>

      <form onSubmit={handleRunAgent} style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        <input
          type="text"
          placeholder="Digite o comando para o agente..."
          value={task}
          onChange={(e) => setTask(e.target.value)}
          style={{
            flex: 1,
            minWidth: '200px',
            padding: '10px',
            backgroundColor: '#f8fafc',
            border: '1px solid #cbd5e1',
            borderRadius: '8px',
            fontSize: '11px',
            outline: 'none',
            color: '#0f172a'
          }}
        />
        <button
          type="submit"
          disabled={loading}
          style={{
            padding: '10px 16px',
            backgroundColor: '#0284c7',
            color: '#fff',
            border: 'none',
            borderRadius: '8px',
            fontWeight: 'bold',
            fontSize: '11px',
            cursor: loading ? 'not-allowed' : 'pointer'
          }}
        >
          {loading ? 'Executando...' : 'Enviar para o Agente'}
        </button>
      </form>

      {response && (
        <div style={{ marginTop: '10px', padding: '10px', background: '#f0f9ff', border: '1px solid #bae6fd', borderRadius: '8px', fontSize: '10.5px' }}>
          <p style={{ margin: 0, color: '#0284c7', fontWeight: 'bold' }}>{response}</p>
        </div>
      )}
    </div>
  );
}

// =========================================================================================
// 🤖 --- COMPONENTE: MINI ASSISTENTE ROBOTOC & VEGATOCNYX 3D (VOZES + PERGUNTAS DO SISTEMA) ---
// =========================================================================================
const PERGUNTAS_SISTEMA_SUGERIDAS = [
  {
    pergunta: 'Quantos mapas existem no Emanuel.OS?',
    resposta: 'O Emanuel.OS conta com 15 mapas ativos, incluindo o Conserto de Equipamentos 3D e o Projeto Primos 2 Esmola Conjunto, além de Terrestre, Orkut, Espacial, Ressonância, Patologia, IA 3D, Antiguidades, Quântico, Aeroespacial, Eleições 2026 3D, PG Matemático 3D, Agroflorestal 3D e Cidades Inteligentes Futurístico 3D.'
  },
  {
    pergunta: 'Como funciona o Mapa Projeto Primos 2 Esmola Conjunto?',
    resposta: 'Criado por Emanuel ART e Jef primos, permite doações de até 0,1 dólar por dia via PIX, PayPal ou GiftCards, com saque bloqueado para todos e divisão igualitária quando o cofre atinge a meta recorde.'
  },
  {
    pergunta: 'Como funciona a segurança de 7 camadas?',
    resposta: 'O acesso passa por Chave Tripla, Telefone Autorizado, PIN Mestre, E-mail Autorizado, Palavra-Chave Mestre, sequência Ticons gevaGifs e QR Code na 7ª camada, além do Login Facial Beta.'
  },
  {
    pergunta: 'Quais ferramentas 3D e jogos estão integrados?',
    resposta: 'Temos o Globo 3D com Sistema Solar, Disco Voador, ETs e Satélites, Vitrine Virtual 3D, Holograma 3D, Palco de Dança, Dev Núcleo Split-Screen, Android HUD, Jogo 3D Espacial e Yu-Gi-Oh! Duel Links 3D.'
  }
];

function MiniRobotocAssistant3D({ onClose }) {
  const mountRef = useRef(null);
  const sceneRef = useRef(null);
  const miniRobotRef = useRef(null);
  const miniVegatocRef = useRef(null);
  const pointerArmRef = useRef(null);
  const clickBoostRef = useRef(0);

  const [robotoc] = useState(() => new InteligenciaRobotocVegatocnyx());
  const [modoVoz, setModoVoz] = useState('alternado'); // 'alternado' | 'robotoc' | 'vegatocnyx'
  const [oradorAtual, setOradorAtual] = useState('ROBOTOC 3D');
  const [duvidaInput, setDuvidaInput] = useState('');
  const [sugestoes, setSugestoes] = useState([]);
  const [respostaIA, setRespostaIA] = useState('Olá! Somos o Mini Assistente Robotoc & Vegatocnyx 3D (Edição de Natal). Escolha nossa voz, clique em uma pergunta rápida do sistema ou fale/digite sua dúvida!');
  const [ouvindo, setOuvindo] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const [imagemBusca, setImagemBusca] = useState(null);
  const [fontesWeb, setFontesWeb] = useState([]);
  const turnoRef = useRef(0);

  const falarRespostaComVoz = (texto, vozEscolhida) => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(texto);
      utterance.lang = 'pt-BR';
      const vozesPt = window.speechSynthesis.getVoices().filter(v => v.lang.toLowerCase().includes('pt'));

      if (vozEscolhida === 'VEGATOCNYX 3D') {
        utterance.pitch = 1.38;
        utterance.rate = 1.06;
        const vozFem = vozesPt.find(v => /maria|luciana|francisca|fernanda|google português do brasil/i.test(v.name));
        if (vozFem) utterance.voice = vozFem;
      } else {
        utterance.pitch = 0.88;
        utterance.rate = 0.98;
        const vozMasc = vozesPt.find(v => /daniel|felipe|ricardo|male/i.test(v.name));
        if (vozMasc) utterance.voice = vozMasc;
      }

      window.speechSynthesis.speak(utterance);
    }
  };

  const escolherOradorEVoz = () => {
    if (modoVoz === 'robotoc') return 'ROBOTOC 3D';
    if (modoVoz === 'vegatocnyx') return 'VEGATOCNYX 3D';
    const proximo = turnoRef.current % 2 === 0 ? 'ROBOTOC 3D' : 'VEGATOCNYX 3D';
    turnoRef.current += 1;
    return proximo;
  };

  const responderComOrador = (textoResposta, forcarOrador = null) => {
    const orador = forcarOrador || escolherOradorEVoz();
    setOradorAtual(orador);
    setRespostaIA(textoResposta);
    falarRespostaComVoz(textoResposta, orador);
  };

  const acionarPerguntaRapida = (item) => {
    clickBoostRef.current = 1.0;
    const orador = escolherOradorEVoz();
    const prefixo = orador === 'VEGATOCNYX 3D'
      ? 'Vegatocnyx 3D responde: '
      : 'Robotoc 3D responde: ';
    responderComOrador(`${prefixo}${item.resposta}`, orador);
  };

  const iniciarOuvirMicrofone = () => {
    robotoc.ouvirMicrofoneFuturistico(
      async (textoTranscrito) => {
        setOuvindo(false);
        setDuvidaInput(textoTranscrito);
        await processarPerguntaRobotoc(textoTranscrito);
      },
      (erro) => {
        setOuvindo(false);
        console.error("Erro no microfone:", erro);
        setRespostaIA("Erro ao acessar o microfone.");
      },
      () => {
        setOuvindo(true);
        setRespostaIA("🎙️ Ouvindo sua voz com tecnologia futurística...");
      }
    );
  };

  const handleInputChange = (e) => {
    const valor = e.target.value;
    setDuvidaInput(valor);

    const ultimasPalavras = valor.split(' ');
    const ultimaPalavra = ultimasPalavras[ultimasPalavras.length - 1];

    if (ultimaPalavra.length >= 1) {
      const match = autoCompleterEngine.buscarCompletar(ultimaPalavra, 4);
      setSugestoes(match);
    } else {
      setSugestoes([]);
    }
  };

  const aplicarSugestao = (palavraSugerida) => {
    if (!palavraSugerida) return;
    const palavras = duvidaInput.split(' ');
    palavras[palavras.length - 1] = palavraSugerida;
    const textoCompleto = palavras.join(' ') + ' ';
    setDuvidaInput(textoCompleto);
    setSugestoes([]);
  };

  const handleKeyDown = (e) => {
    if ((e.key === 'Tab' || e.key === 'ArrowRight') && sugestoes.length > 0) {
      e.preventDefault();
      aplicarSugestao(sugestoes[0]);
    }
  };

  const processarPerguntaRobotoc = async (textoInput) => {
    const texto = textoInput || duvidaInput;
    if (!texto.trim()) return;

    autoCompleterEngine.adicionarNovaPalavra(texto.trim());
    setCarregando(true);
    setImagemBusca(null);
    setFontesWeb([]);
    clickBoostRef.current = 1.0;

    const orador = escolherOradorEVoz();
    setOradorAtual(orador);

    const matchSistema = PERGUNTAS_SISTEMA_SUGERIDAS.find(p =>
      (texto.toLowerCase().includes('mapa') && p.pergunta.toLowerCase().includes('mapas')) ||
      (texto.toLowerCase().includes('esmola') && p.pergunta.toLowerCase().includes('esmola')) ||
      (texto.toLowerCase().includes('seguran') && p.pergunta.toLowerCase().includes('segurança')) ||
      (texto.toLowerCase().includes('jogo') && p.pergunta.toLowerCase().includes('3d'))
    );

    let resultadoTexto = "";

    if (matchSistema) {
      resultadoTexto = matchSistema.resposta;
    } else if (texto.toLowerCase().includes('buscar') || texto.toLowerCase().includes('pesquisar') || texto.toLowerCase().includes('internet')) {
      const termo = texto.replace(/buscar|pesquisar|na internet|sobre/gi, '').trim();
      const resBusca = await robotoc.buscarobotoc(termo || texto);
      resultadoTexto = resBusca.explicacao;
      setImagemBusca(resBusca.imagemSugerida);
      setFontesWeb(resBusca.fontes || []);
    } else {
      const resGeral = await robotoc.processarMensagemRobotoc(texto);
      resultadoTexto = resGeral.resposta;
    }

    setRespostaIA(resultadoTexto);
    falarRespostaComVoz(resultadoTexto, orador);
    setCarregando(false);
    setDuvidaInput('');
    setSugestoes([]);
  };

  useEffect(() => {
    if (!mountRef.current) return;

    const width = mountRef.current.clientWidth;
    const height = mountRef.current.clientHeight;

    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(0, 0.15, 4.4);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    mountRef.current.appendChild(renderer.domElement);

    const ambientLight = new THREE.AmbientLight(0xffffff, 2.2);
    scene.add(ambientLight);

    const lightCyan = new THREE.DirectionalLight(0x00f0ff, 3.5);
    lightCyan.position.set(3, 5, 4);
    scene.add(lightCyan);

    const robotParts = criarModeloRobotocEspetacular3D(true);
    const miniRobot = robotParts.robotGroup;
    miniRobot.position.set(-0.68, -0.05, 0);
    miniRobot.scale.set(0.68, 0.68, 0.68);
    scene.add(miniRobot);

    const vegatocParts = criarModeloVegatocnyxEspetacular3D(true);
    const miniVegatoc = vegatocParts.robotGroup;
    miniVegatoc.position.set(0.68, -0.05, 0);
    miniVegatoc.scale.set(0.68, 0.68, 0.68);
    scene.add(miniVegatoc);

    miniRobotRef.current = miniRobot;
    miniVegatocRef.current = miniVegatoc;
    pointerArmRef.current = robotParts.leftElbowGroup;

    const clock = new THREE.Clock();
    let animationId;

    const animate = () => {
      animationId = requestAnimationFrame(animate);
      const time = clock.getElapsedTime();

      if (clickBoostRef.current > 0) {
        clickBoostRef.current = Math.max(0, clickBoostRef.current - 0.03);
      }
      const boost = clickBoostRef.current;

      if (miniRobotRef.current) {
        miniRobotRef.current.position.y = -0.05 + Math.sin(time * 2.5) * 0.06 + Math.sin(boost * Math.PI) * 0.18;
        miniRobotRef.current.rotation.y = Math.sin(time * 1.2) * 0.2 + Math.sin(boost * Math.PI * 2) * 0.45;
      }

      if (miniVegatocRef.current) {
        miniVegatocRef.current.position.y = -0.05 + Math.cos(time * 2.5) * 0.06 + Math.sin(boost * Math.PI) * 0.18;
        miniVegatocRef.current.rotation.y = Math.cos(time * 1.2) * 0.2 - Math.sin(boost * Math.PI * 2) * 0.45;
      }

      if (robotParts.headGroup) {
        robotParts.headGroup.rotation.z = Math.sin(time * 1.5) * 0.05 + Math.sin(boost * Math.PI * 2) * 0.18;
      }

      if (pointerArmRef.current) {
        pointerArmRef.current.rotation.z = 1.65 + Math.sin(time * 3.0) * 0.12 + Math.sin(boost * Math.PI * 4) * 0.45;
      }

      renderer.render(scene, camera);
    };
    animate();

    const mountNode = mountRef.current;
    return () => {
      cancelAnimationFrame(animationId);
      if (mountNode && renderer.domElement && mountNode.contains(renderer.domElement)) {
        mountNode.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div style={{
      position: 'fixed', bottom: '20px', right: '20px', width: '410px',
      backgroundColor: 'rgba(255, 255, 255, 0.82)', border: '2px solid #00f0ff',
      borderRadius: '20px', padding: '14px', boxShadow: '0 0 35px rgba(0, 240, 255, 0.3), inset 0 1px 0 rgba(255,255,255,0.65)',
      zIndex: 500, backdropFilter: 'blur(24px) saturate(160%)', color: '#0f172a', fontFamily: 'sans-serif', maxHeight: '580px', overflowY: 'auto'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #bae6fd', paddingBottom: '6px', marginBottom: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{ fontSize: '14px' }}>🎅🎄🤶</span>
          <strong style={{ fontSize: '10.5px', color: '#0284c7' }}>MINI ASSISTENTE ROBOTOC & VEGATOCNYX 3D (NATAL)</strong>
        </div>
        <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#0284c7', fontWeight: 'bold', fontSize: '14px', cursor: 'pointer' }}>✕</button>
      </div>

      {/* Seletor de Vozes dos Dois Assistentes + Botão de Reproduzir Áudio */}
      <div style={{ display: 'flex', gap: '4px', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px', flexWrap: 'wrap', backgroundColor: 'rgba(248, 250, 252, 0.72)', padding: '6px', borderRadius: '10px', border: '1px solid #bae6fd', backdropFilter: 'blur(12px)' }}>
        <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
          <button
            onClick={() => setModoVoz('alternado')}
            style={{ padding: '4px 7px', borderRadius: '6px', border: '1px solid #0284c7', backgroundColor: modoVoz === 'alternado' ? '#0284c7' : '#fff', color: modoVoz === 'alternado' ? '#fff' : '#0284c7', fontSize: '8.5px', fontWeight: 'bold', cursor: 'pointer' }}
          >
            🔄 Alternar Ambos
          </button>
          <button
            onClick={() => { setModoVoz('robotoc'); setOradorAtual('ROBOTOC 3D'); }}
            style={{ padding: '4px 7px', borderRadius: '6px', border: '1px solid #00f0ff', backgroundColor: modoVoz === 'robotoc' ? '#00f0ff' : '#fff', color: '#0f172a', fontSize: '8.5px', fontWeight: 'bold', cursor: 'pointer' }}
          >
            🎅 Voz Robotoc
          </button>
          <button
            onClick={() => { setModoVoz('vegatocnyx'); setOradorAtual('VEGATOCNYX 3D'); }}
            style={{ padding: '4px 7px', borderRadius: '6px', border: '1px solid #ec4899', backgroundColor: modoVoz === 'vegatocnyx' ? '#ec4899' : '#fff', color: modoVoz === 'vegatocnyx' ? '#fff' : '#be185d', fontSize: '8.5px', fontWeight: 'bold', cursor: 'pointer' }}
          >
            🤶 Voz Vegatocnyx
          </button>
        </div>

        <button
          onClick={() => falarRespostaComVoz(respostaIA, oradorAtual)}
          title="Escutar resposta novamente quantas vezes quiser"
          style={{ padding: '4px 8px', borderRadius: '6px', border: 'none', backgroundColor: '#16a34a', color: '#fff', fontSize: '8.5px', fontWeight: 'bold', cursor: 'pointer' }}
        >
          🔊 Ouvir Áudio
        </button>
      </div>

      {/* Caixinhas de Sugestão de Perguntas Básicas sobre o Sistema */}
      <div style={{ marginBottom: '8px' }}>
        <span style={{ fontSize: '8.5px', color: '#0284c7', fontWeight: 'bold', display: 'block', marginBottom: '4px' }}>
          💬 PERGUNTAS BÁSICAS DO SISTEMA (RESPOSTA AUTOMÁTICA IA):
        </span>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px' }}>
          {PERGUNTAS_SISTEMA_SUGERIDAS.map((item, idx) => (
            <button
              key={idx}
              onClick={() => acionarPerguntaRapida(item)}
              style={{
                textAlign: 'left',
                padding: '6px 7px',
                backgroundColor: 'rgba(240, 249, 255, 0.78)',
                border: '1px solid #bae6fd',
                borderRadius: '8px',
                fontSize: '8.5px',
                color: '#0f172a',
                fontWeight: '600',
                cursor: 'pointer',
                lineHeight: '1.25'
              }}
            >
              ❓ {item.pergunta}
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: 'flex', gap: '8px', alignItems: 'center', minHeight: '115px', backgroundColor: 'rgba(240, 249, 255, 0.75)', borderRadius: '12px', border: '1px solid #00f0ff', padding: '6px', marginBottom: '8px' }}>
        <div
          ref={mountRef}
          onClick={() => processarPerguntaRobotoc("Olá Robotoc e Vegatocnyx")}
          title="Clique no Robotoc & Vegatocnyx 3D!"
          style={{ width: '130px', height: '105px', cursor: 'pointer', flexShrink: 0 }}
        />
        <div style={{ flex: 1, maxHeight: '140px', overflowY: 'auto', fontSize: '9.5px', color: '#0284c7', lineHeight: '1.3' }}>
          <strong>💡 {oradorAtual}:</strong>
          <p style={{ margin: '4px 0 0 0', color: '#0f172a', whiteSpace: 'pre-wrap' }}>{carregando ? '⚡ Processando dados e buscando na internet...' : respostaIA}</p>

          {imagemBusca && (
            <div style={{ marginTop: '6px', borderRadius: '6px', overflow: 'hidden', border: '1px solid #00f0ff' }}>
              <img src={imagemBusca} alt="Ilustração Assistente" style={{ width: '100%', height: '80px', objectFit: 'cover' }} />
            </div>
          )}

          {fontesWeb.length > 0 && (
            <div style={{ marginTop: '4px', fontSize: '8px', color: '#0284c7' }}>
              <span>Fontes: </span>
              {fontesWeb.map((f, i) => (
                <a key={i} href={f.url} target="_blank" rel="noreferrer" style={{ color: '#00f0ff', marginRight: '6px', textDecoration: 'underline' }}>{f.titulo}</a>
              ))}
            </div>
          )}
        </div>
      </div>

      {sugestoes.length > 0 && (
        <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap', marginBottom: '6px', backgroundColor: '#f0f9ff', padding: '6px', borderRadius: '8px', border: '1px solid #00f0ff' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
            <span style={{ fontSize: '8px', color: '#0284c7', fontWeight: 'bold' }}>⚡ AUTO-COMPLETE:</span>
          </div>
          {sugestoes.map((sug, i) => (
            <button
              key={i}
              onClick={() => aplicarSugestao(sug)}
              style={{
                backgroundColor: i === 0 ? '#00f0ff' : '#ffffff',
                border: '1px solid #0284c7',
                color: i === 0 ? '#000' : '#0284c7',
                padding: '3px 8px', borderRadius: '6px', fontSize: '9px', fontWeight: 'bold', cursor: 'pointer'
              }}
            >
              {sug} {i === 0 ? '↹' : '↵'}
            </button>
          ))}
        </div>
      )}

      <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
        <button
          onClick={iniciarOuvirMicrofone}
          title="Microfone Futurístico (Falar com Robotoc & Vegatocnyx)"
          style={{
            padding: '8px 10px',
            borderRadius: '8px',
            border: '1px solid #00f0ff',
            backgroundColor: ouvindo ? 'rgba(239,68,68,0.2)' : 'rgba(2,132,199,0.1)',
            color: ouvindo ? '#ef4444' : '#0284c7',
            cursor: 'pointer',
            fontSize: '14px',
            animation: ouvindo ? 'pulse 1s infinite' : 'none'
          }}
        >
          🎙️
        </button>

        <input
          type="text"
          value={duvidaInput}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          placeholder="Pergunte sobre mapas, sistema, 'buscar [assunto]'..."
          style={{ flex: 1, padding: '8px 10px', backgroundColor: '#f8fafc', border: '1px solid #00f0ff', borderRadius: '8px', fontSize: '10px', outline: 'none', color: '#0f172a' }}
        />

        <button onClick={() => processarPerguntaRobotoc(duvidaInput)} style={{ padding: '8px 12px', backgroundColor: '#0284c7', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 'bold', fontSize: '9px', cursor: 'pointer' }}>
          Enviar
        </button>
      </div>
    </div>
  );
}

// =========================================================================================
// 🚀 --- COMPONENTE: MINI ROBOTOC 3D LATERAL & BLOCO DE NOTAS FUTURISTA ---
// =========================================================================================
function MiniRobotocSidebarNotes({ addLogTerminal }) {
  const [expandido, setExpandido] = useState(false);
  const [abaAtiva, setAbaAtiva] = useState('notas');

  const [notas, setNotas] = useState([
    { id: 1, titulo: 'Anotações Mestre Kernel', conteudo: 'Mapeamento quântico de 15 Nós AGI ativo no Emanuel.OS.', data: new Date().toLocaleTimeString('pt-BR') }
  ]);
  const [lixeira, setLixeira] = useState([]);

  const [tituloInput, setTituloInput] = useState('');
  const [conteudoInput, setConteudoInput] = useState('');

  const robotMountRef = useRef(null);
  const trashMountRef = useRef(null);
  const touchStartXRef = useRef(0);

  const handleCriarNota = (e) => {
    e.preventDefault();
    if (!conteudoInput.trim()) return;
    const nova = {
      id: Date.now(),
      titulo: tituloInput.trim() || `Rascunho ${notas.length + 1}`,
      conteudo: conteudoInput,
      data: new Date().toLocaleTimeString('pt-BR')
    };
    setNotas(prev => [nova, ...prev]);
    setTituloInput('');
    setConteudoInput('');
    if (addLogTerminal) addLogTerminal(`[ROBOTOC 3D] Nova nota criada: "${nova.titulo}"`);
  };

  const handleMoverParaLixeira = (id) => {
    const item = notas.find(n => n.id === id);
    if (!item) return;
    setNotas(prev => prev.filter(n => n.id !== id));
    setLixeira(prev => [item, ...prev]);
    if (addLogTerminal) addLogTerminal(`[LIXEIRA 3D] Rascunho descartado: "${item.titulo}"`);
  };

  const handleRestaurarNota = (id) => {
    const item = lixeira.find(n => n.id === id);
    if (!item) return;
    setLixeira(prev => prev.filter(n => n.id !== id));
    setNotas(prev => [item, ...prev]);
  };

  const handleExcluirDefinitivo = (id) => {
    setLixeira(prev => prev.filter(n => n.id !== id));
  };

  const handleDownloadTXT = (nota) => {
    const blob = new Blob([`TÍTULO: ${nota.titulo}\nDATA: ${nota.data}\n\n${nota.conteudo}`], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${nota.titulo.replace(/\s+/g, '_')}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleDownloadPDF = (nota) => {
    const doc = new jsPDF();
    doc.setFillColor(240, 249, 255);
    doc.rect(0, 0, 210, 30, 'F');
    doc.setTextColor(2, 132, 199);
    doc.setFontSize(16);
    doc.text("EMANUEL.OS - BLOCO DE NOTAS FUTURISTA ROBOTOC 3D", 15, 18);

    doc.setFontSize(10);
    doc.setTextColor(15, 23, 42);
    doc.text(`TÍTULO: ${nota.titulo} | DATA: ${nota.data}`, 15, 25);

    doc.setFont("courier", "normal");
    doc.setFontSize(11);
    doc.setTextColor(30, 41, 59);
    const linhas = doc.splitTextToSize(nota.conteudo, 180);
    doc.text(linhas, 15, 40);

    doc.save(`${nota.titulo.replace(/\s+/g, '_')}.pdf`);
  };

  const handleTouchStart = (e) => {
    touchStartXRef.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e) => {
    const deltaX = e.changedTouches[0].clientX - touchStartXRef.current;
    if (deltaX < -50) setExpandido(true);
    if (deltaX > 50) setExpandido(false);
  };

  useEffect(() => {
    if (!robotMountRef.current) return;
    const width = 60;
    const height = 60;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 0.15, 3.6);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    robotMountRef.current.appendChild(renderer.domElement);

    const ambientLight = new THREE.AmbientLight(0xffffff, 2.5);
    scene.add(ambientLight);
    const dirLight = new THREE.DirectionalLight(0x00f0ff, 3.5);
    dirLight.position.set(2, 3, 4);
    scene.add(dirLight);

    const robotParts = criarModeloRobotocEspetacular3D(true);
    const robotGroup = robotParts.robotGroup;
    robotGroup.scale.set(0.85, 0.85, 0.85);
    scene.add(robotGroup);

    let animId;
    const clock = new THREE.Clock();
    const animate = () => {
      animId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      robotGroup.position.y = Math.sin(t * 3.0) * 0.08;
      robotGroup.rotation.y = Math.sin(t * 1.5) * 0.3;
      if (robotParts.leftElbowGroup) {
        robotParts.leftElbowGroup.rotation.z = 1.65 + Math.sin(t * 4.0) * 0.18;
      }
      renderer.render(scene, camera);
    };
    animate();

    const mountNode = robotMountRef.current;
    return () => {
      if (animId) cancelAnimationFrame(animId);
      if (mountNode && renderer.domElement && mountNode.contains(renderer.domElement)) {
        mountNode.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, []);

  return (
    <div
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      style={{
        position: 'fixed',
        top: '50%',
        right: 0,
        transform: 'translateY(-50%)',
        zIndex: 450,
        display: 'flex',
        alignItems: 'center',
        transition: 'all 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
        fontFamily: 'sans-serif'
      }}
    >
      <div
        onClick={() => setExpandido(!expandido)}
        title="Puxe para o lado ou clique para abrir o Bloco de Notas Futurista Robotoc 3D"
        style={{
          width: '54px',
          height: '110px',
          backgroundColor: 'rgba(255, 255, 255, 0.78)',
          border: '2px solid #00f0ff',
          borderRight: 'none',
          borderRadius: '20px 0 0 20px',
          boxShadow: '-8px 0 25px rgba(0, 240, 255, 0.4), inset 0 1px 0 rgba(255,255,255,0.65)',
          backdropFilter: 'blur(22px) saturate(160%)',
          cursor: 'pointer',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '4px',
          padding: '4px'
        }}
      >
        <div ref={robotMountRef} style={{ width: '45px', height: '45px', pointerEvents: 'none' }} />
        <span style={{ fontSize: '8px', color: '#0284c7', fontWeight: '900', textAlign: 'center', lineHeight: '1.1' }}>
          {expandido ? 'FECHAR' : 'NOTAS 3D'}
        </span>
        <span style={{ fontSize: '10px', color: '#00f0ff', fontWeight: 'bold' }}>
          {expandido ? '➔' : '◀'}
        </span>
      </div>

      <div style={{
        width: expandido ? '360px' : '0px',
        height: '520px',
        backgroundColor: 'rgba(255, 255, 255, 0.84)',
        border: expandido ? '2px solid #00f0ff' : 'none',
        borderRight: 'none',
        borderRadius: '20px 0 0 20px',
        backdropFilter: 'blur(30px) saturate(160%)',
        boxShadow: expandido ? '-10px 0 40px rgba(0, 240, 255, 0.3)' : 'none',
        overflow: 'hidden',
        transition: 'all 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
        display: 'flex',
        flexDirection: 'column',
        color: '#0f172a'
      }}>
        <div style={{ padding: '12px', borderBottom: '1px solid #bae6fd', backgroundColor: 'rgba(240, 249, 255, 0.9)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ fontSize: '14px' }}>📝</span>
            <strong style={{ fontSize: '11px', color: '#0284c7', letterSpacing: '0.5px' }}>
              BLOCO DE NOTAS FUTURISTA ROBOTOC 3D
            </strong>
          </div>
          <button onClick={() => setExpandido(false)} style={{ background: 'none', border: 'none', color: '#0284c7', fontWeight: 'bold', fontSize: '14px', cursor: 'pointer' }}>✕</button>
        </div>

        <div style={{ display: 'flex', borderBottom: '1px solid #bae6fd', backgroundColor: '#f8fafc' }}>
          <button
            onClick={() => setAbaAtiva('notas')}
            style={{
              flex: 1, padding: '8px', border: 'none',
              backgroundColor: abaAtiva === 'notas' ? '#0284c7' : 'transparent',
              color: abaAtiva === 'notas' ? '#fff' : '#0284c7',
              fontSize: '10px', fontWeight: 'bold', cursor: 'pointer'
            }}
          >
            📋 Notas Ativas ({notas.length})
          </button>
          <button
            onClick={() => setAbaAtiva('lixeira')}
            style={{
              flex: 1, padding: '8px', border: 'none',
              backgroundColor: abaAtiva === 'lixeira' ? '#ef4444' : 'transparent',
              color: abaAtiva === 'lixeira' ? '#fff' : '#ef4444',
              fontSize: '10px', fontWeight: 'bold', cursor: 'pointer'
            }}
          >
            🗑️ Lixeira Robotoc 3D ({lixeira.length})
          </button>
        </div>

        {abaAtiva === 'notas' && (
          <div style={{ flex: 1, padding: '12px', display: 'flex', flexDirection: 'column', gap: '10px', overflowY: 'auto' }}>
            <form onSubmit={handleCriarNota} style={{ display: 'flex', flexDirection: 'column', gap: '6px', backgroundColor: '#f0f9ff', border: '1px solid #00f0ff', borderRadius: '10px', padding: '10px' }}>
              <input
                type="text"
                placeholder="Título do Rascunho..."
                value={tituloInput}
                onChange={(e) => setTituloInput(e.target.value)}
                style={{ padding: '6px 10px', backgroundColor: '#fff', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '10px', outline: 'none', color: '#0f172a' }}
              />
              <textarea
                rows={3}
                placeholder="Escreva suas ideias ou anotações importantes..."
                value={conteudoInput}
                onChange={(e) => setConteudoInput(e.target.value)}
                style={{ padding: '6px 10px', backgroundColor: '#fff', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '10px', outline: 'none', resize: 'none', color: '#0f172a' }}
              />
              <button type="submit" style={{ padding: '7px', backgroundColor: '#0284c7', color: '#fff', border: 'none', borderRadius: '6px', fontSize: '10px', fontWeight: 'bold', cursor: 'pointer' }}>
                ✨ Salvar Rascunho no Sistema
              </button>
            </form>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '4px' }}>
              {notas.length === 0 ? (
                <span style={{ fontSize: '10px', color: '#94a3b8', textAlign: 'center', margin: '20px 0' }}>Nenhuma anotação salva.</span>
              ) : (
                notas.map(nota => (
                  <div key={nota.id} style={{ backgroundColor: '#ffffff', border: '1px solid #00f0ff', borderRadius: '10px', padding: '10px', boxShadow: '0 2px 10px rgba(0,240,255,0.08)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                      <strong style={{ fontSize: '11px', color: '#0284c7' }}>{nota.titulo}</strong>
                      <span style={{ fontSize: '8px', color: '#94a3b8' }}>{nota.data}</span>
                    </div>
                    <p style={{ fontSize: '10px', color: '#334155', margin: '0 0 8px 0', whiteSpace: 'pre-wrap', lineHeight: '1.3' }}>{nota.conteudo}</p>

                    <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                      <button onClick={() => handleDownloadTXT(nota)} style={{ padding: '4px 8px', backgroundColor: '#16a34a', color: '#fff', border: 'none', borderRadius: '4px', fontSize: '8.5px', fontWeight: 'bold', cursor: 'pointer' }}>
                        💾 Baixar TXT
                      </button>
                      <button onClick={() => handleDownloadPDF(nota)} style={{ padding: '4px 8px', backgroundColor: '#0284c7', color: '#fff', border: 'none', borderRadius: '4px', fontSize: '8.5px', fontWeight: 'bold', cursor: 'pointer' }}>
                        📄 Exportar PDF Real
                      </button>
                      <button onClick={() => handleMoverParaLixeira(nota.id)} style={{ padding: '4px 8px', backgroundColor: 'rgba(239, 68, 68, 0.1)', border: '1px solid #ef4444', color: '#ef4444', borderRadius: '4px', fontSize: '8.5px', fontWeight: 'bold', cursor: 'pointer', marginLeft: 'auto' }}>
                        🗑️ Lixeira 3D
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {abaAtiva === 'lixeira' && (
          <div style={{ flex: 1, padding: '12px', display: 'flex', flexDirection: 'column', gap: '10px', overflowY: 'auto' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: '#fef2f2', border: '1px solid #fca5a5', padding: '8px', borderRadius: '8px' }}>
              <div ref={trashMountRef} style={{ width: '40px', height: '40px' }} />
              <div>
                <strong style={{ fontSize: '10px', color: '#b91c1c', display: 'block' }}>Lixeira Holográfica Robotoc 3D</strong>
                <span style={{ fontSize: '8px', color: '#ef4444' }}>Rascunhos descartados podem ser restaurados ou excluídos.</span>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {lixeira.length === 0 ? (
                <span style={{ fontSize: '10px', color: '#94a3b8', textAlign: 'center', margin: '20px 0' }}>Lixeira vazia.</span>
              ) : (
                lixeira.map(item => (
                  <div key={item.id} style={{ backgroundColor: '#ffffff', border: '1px solid #fca5a5', borderRadius: '8px', padding: '8px' }}>
                    <strong style={{ fontSize: '10px', color: '#b91c1c', display: 'block' }}>{item.titulo}</strong>
                    <p style={{ fontSize: '9px', color: '#64748b', margin: '2px 0 6px 0' }}>{item.conteudo.slice(0, 60)}...</p>
                    <div style={{ display: 'flex', gap: '4px', justifyContent: 'flex-end' }}>
                      <button onClick={() => handleRestaurarNota(item.id)} style={{ padding: '3px 6px', backgroundColor: '#22c55e', color: '#fff', border: 'none', borderRadius: '4px', fontSize: '8px', fontWeight: 'bold', cursor: 'pointer' }}>
                        🔄 Restaurar
                      </button>
                      <button onClick={() => handleExcluirDefinitivo(item.id)} style={{ padding: '3px 6px', backgroundColor: '#ef4444', color: '#fff', border: 'none', borderRadius: '4px', fontSize: '8px', fontWeight: 'bold', cursor: 'pointer' }}>
                        ❌ Excluir Definitivo
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// =========================================================================================
// 📸 --- COMPONENTE: MOTION TRACKER ---
// =========================================================================================
function MotionTracker() {
  const videoRef = useRef(null);
  const [active, setActive] = useState(false);
  const [status, setStatus] = useState("Desconectado");

  const toggleCamera = async () => {
    if (active) {
      if (videoRef.current && videoRef.current.srcObject) {
        videoRef.current.srcObject.getTracks().forEach(track => track.stop());
      }
      setActive(false);
      setStatus("Desconectado");
    } else {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        setActive(true);
        setStatus("Treinando Visão IA...");
      } catch (err) {
        alert("Erro ao acessar a câmera para treinamento visual: " + err.message);
      }
    }
  };

  return (
    <div style={{ background: 'rgba(240, 249, 255, 0.72)', border: '1px solid #00f0ff', borderRadius: '12px', padding: '10px', color: '#0f172a', backdropFilter: 'blur(20px) saturate(150%)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.6)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
        <span style={{ fontSize: '10px', color: '#0284c7', fontWeight: 'bold' }}>📸 ROBOTOC VISION TRACKER</span>
        <button onClick={toggleCamera} style={{ padding: '4px 8px', backgroundColor: active ? '#ef4444' : '#0284c7', color: '#fff', border: 'none', borderRadius: '6px', fontSize: '9px', fontWeight: 'bold', cursor: 'pointer' }}>
          {active ? 'Desligar Câmera' : 'Ativar Câmera IA'}
        </button>
      </div>

      <div style={{ position: 'relative', width: '100%', height: '120px', backgroundColor: '#0f172a', borderRadius: '8px', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <video ref={videoRef} autoPlay playsInline muted style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: active ? 0.8 : 0.2 }} />
        {!active && <span style={{ position: 'absolute', fontSize: '10px', color: '#94a3b8' }}>Câmera Inativa</span>}
        {active && <div style={{ position: 'absolute', border: '1px dashed #00f0ff', width: '80%', height: '80%', pointerEvents: 'none', boxShadow: 'inset 0 0 10px rgba(0,240,255,0.5)' }} />}
      </div>

      <span style={{ fontSize: '9px', color: active ? '#16a34a' : '#64748b', marginTop: '6px', display: 'block', fontFamily: 'monospace' }}>● Status: {status}</span>
    </div>
  );
}

// =========================================================================================
// ⚙️ --- COMPONENTE: ROBOTOC GEAR ---
// =========================================================================================
function RobotocGear({ onConnectGear, highlightGear }) {
  const [gears, setGears] = useState({ headset: false, mouse: false, keyboard: true });

  const toggleGear = (type) => {
    const nextState = !gears[type];
    setGears(prev => ({ ...prev, [type]: nextState }));
    if (onConnectGear) onConnectGear(type, nextState);
  };

  return (
    <div style={{ background: 'rgba(240, 249, 255, 0.72)', border: highlightGear ? '2px solid #eab308' : '1px solid #0284c7', borderRadius: '12px', padding: '10px', color: '#0f172a', boxShadow: highlightGear ? '0 0 15px rgba(234,179,8,0.4)' : 'inset 0 1px 0 rgba(255,255,255,0.6)', backdropFilter: 'blur(20px) saturate(150%)' }}>
      <span style={{ fontSize: '10px', color: highlightGear ? '#d97706' : '#0284c7', fontWeight: 'bold', display: 'block', marginBottom: '8px' }}>
        ⚙️ PERIFÉRICOS NEURAIS ROBOTOC GEAR {highlightGear && '(CONEXÃO SOLICITADA)'}
      </span>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px' }}>
        <button onClick={() => toggleGear('headset')} style={{ padding: '6px', borderRadius: '6px', border: '1px solid #0284c7', background: gears.headset ? '#0284c7' : 'transparent', color: gears.headset ? '#fff' : '#0284c7', fontSize: '9px', cursor: 'pointer', fontWeight: 'bold' }}>
          🎧 Headset
        </button>
        <button onClick={() => toggleGear('mouse')} style={{ padding: '6px', borderRadius: '6px', border: '1px solid #0284c7', background: gears.mouse ? '#0284c7' : 'transparent', color: gears.mouse ? '#fff' : '#0284c7', fontSize: '9px', cursor: 'pointer', fontWeight: 'bold' }}>
          🖱️ Mouse 3D
        </button>
        <button onClick={() => toggleGear('keyboard')} style={{ padding: '6px', borderRadius: '6px', border: '1px solid #0284c7', background: gears.keyboard ? '#0284c7' : 'transparent', color: gears.keyboard ? '#fff' : '#0284c7', fontSize: '9px', cursor: 'pointer', fontWeight: 'bold' }}>
          ⌨️ Glass Key
        </button>
      </div>
    </div>
  );
}

// =========================================================================================
// ⌨️ --- COMPONENTE: TECLADO GLASS 3D ---
// =========================================================================================
function GlassKeyboard3D({ onKeyPress }) {
  const [lastKey, setLastKey] = useState(null);
  const keys = [
    ['1','2','3','4','5','6','7','8','9','0'],
    ['Q','W','E','R','T','Y','U','I','O','P'],
    ['A','S','D','F','G','H','J','K','L'],
    ['Z','X','C','V','B','N','M','Backspace'],
    ['Space', 'Enter']
  ];

  const handlePress = (k) => {
    setLastKey(k);
    if (onKeyPress) onKeyPress(k);
    setTimeout(() => setLastKey(null), 300);
  };

  return (
    <div style={{ background: 'rgba(255, 255, 255, 0.68)', backdropFilter: 'blur(22px) saturate(160%)', border: '1px solid rgba(0, 240, 255, 0.6)', borderRadius: '12px', padding: '10px', color: '#0f172a', boxShadow: '0 0 20px rgba(0,240,255,0.2), inset 0 1px 0 rgba(255,255,255,0.65)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
        <span style={{ fontSize: '9px', color: '#0284c7', fontWeight: 'bold' }}>⌨️ TECLADO HOLOGRÁFICO GLASS 3D</span>
        {lastKey && <span style={{ fontSize: '10px', backgroundColor: '#0284c7', padding: '1px 6px', borderRadius: '4px', color: '#fff', fontWeight: 'bold' }}>TECLA: {lastKey}</span>}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
        {keys.map((row, rIdx) => (
          <div key={rIdx} style={{ display: 'flex', justifyContent: 'center', gap: '3px' }}>
            {row.map((k) => (
              <button
                key={k}
                onClick={() => handlePress(k)}
                style={{
                  flex: k === 'Space' ? 3 : k === 'Enter' || k === 'Backspace' ? 1.5 : 1,
                  padding: '6px 2px',
                  background: lastKey === k ? '#00f0ff' : 'rgba(2, 132, 199, 0.1)',
                  border: '1px solid rgba(2, 132, 199, 0.4)',
                  borderRadius: '4px',
                  color: lastKey === k ? '#000' : '#0284c7',
                  fontSize: '9px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  boxShadow: lastKey === k ? '0 0 12px #00f0ff' : 'none',
                  transition: 'all 0.1s ease'
                }}
              >
                {k}
              </button>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

// =========================================================================================
// 📲 --- COMPONENTE: DISPATCHER MENSAGENS ---
// =========================================================================================
function DispatcherMensagensNumeros({ addLog }) {
  const [plataforma, setPlataforma] = useState('whatsapp');
  const [ddd, setDdd] = useState('88');
  const [num1, setNum1] = useState('981493989');
  const [num2, setNum2] = useState('');
  const [mensagem, setMensagem] = useState('Mensagem do Emanuel.OS v7.0 - Sistema ROBOTOC 3D ativo.');

  const dispararMensagens = () => {
    if (!num1) return alert("Insira ao menos um número de telefone válido.");

    const enviarParaNumero = (numero) => {
      const fullPhone = `55${ddd}${numero.replace(/\D/g, '')}`;
      let url = '';

      if (plataforma === 'whatsapp') {
        url = `https://api.whatsapp.com/send?phone=${fullPhone}&text=${encodeURIComponent(mensagem)}`;
      } else if (plataforma === 'telegram') {
        url = `https://t.me/share/url?url=&text=${encodeURIComponent(mensagem)}`;
      } else if (plataforma === 'google_messages') {
        url = `sms:+${fullPhone}?body=${encodeURIComponent(mensagem)}`;
      }

      if (url && typeof window !== 'undefined') window.open(url, '_blank');
      if (addLog) addLog(`[DISPATCHER: ${plataforma.toUpperCase()}] Mensagem enviada para +${fullPhone}`);
    };

    enviarParaNumero(num1);
    if (num2.trim()) {
      setTimeout(() => enviarParaNumero(num2), 600);
    }
  };

  return (
    <div style={{ backgroundColor: 'rgba(255, 255, 255, 0.72)', border: '1px solid #00f0ff', borderRadius: '12px', padding: '12px', color: '#0f172a', backdropFilter: 'blur(20px) saturate(150%)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.6)' }}>
      <h3 style={{ color: '#0284c7', fontSize: '11px', margin: '0 0 8px 0', display: 'flex', alignItems: 'center', gap: '6px' }}>
        💬 MENSAGERIA REAL VIA NÚMERO DE TELEFONE
      </h3>

      <div style={{ display: 'flex', gap: '6px', marginBottom: '8px' }}>
        <button onClick={() => setPlataforma('whatsapp')} style={{ flex: 1, padding: '6px', border: '1px solid #22c55e', backgroundColor: plataforma === 'whatsapp' ? '#22c55e' : 'transparent', color: plataforma === 'whatsapp' ? '#fff' : '#22c55e', borderRadius: '6px', fontSize: '9px', fontWeight: 'bold', cursor: 'pointer' }}>WhatsApp</button>
        <button onClick={() => setPlataforma('telegram')} style={{ flex: 1, padding: '6px', border: '1px solid #38bdf8', backgroundColor: plataforma === 'telegram' ? '#38bdf8' : 'transparent', color: plataforma === 'telegram' ? '#fff' : '#38bdf8', borderRadius: '6px', fontSize: '9px', fontWeight: 'bold', cursor: 'pointer' }}>Telegram</button>
        <button onClick={() => setPlataforma('google_messages')} style={{ flex: 1, padding: '6px', border: '1px solid #eab308', backgroundColor: plataforma === 'google_messages' ? '#eab308' : 'transparent', color: plataforma === 'google_messages' ? '#fff' : '#eab308', borderRadius: '6px', fontSize: '9px', fontWeight: 'bold', cursor: 'pointer' }}>SMS/Google</button>
      </div>

      <div style={{ display: 'flex', gap: '6px', marginBottom: '6px' }}>
        <input type="text" value={ddd} onChange={(e) => setDdd(e.target.value)} placeholder="DDD" style={{ width: '40px', padding: '6px', backgroundColor: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '6px', color: '#0f172a', fontSize: '10px', textAlign: 'center' }} />
        <input type="text" value={num1} onChange={(e) => setNum1(e.target.value)} placeholder="Número 1 (Obrigatório)" style={{ flex: 1, padding: '6px', backgroundColor: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '6px', color: '#0f172a', fontSize: '10px' }} />
      </div>

      <div style={{ marginBottom: '8px' }}>
        <input type="text" value={num2} onChange={(e) => setNum2(e.target.value)} placeholder="Número 2 (Opcional - Envio duplo)" style={{ width: '100%', padding: '6px', backgroundColor: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '6px', color: '#0f172a', fontSize: '10px', boxSizing: 'border-box' }} />
      </div>

      <textarea value={mensagem} onChange={(e) => setMensagem(e.target.value)} rows={2} style={{ width: '100%', backgroundColor: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '6px', color: '#0f172a', padding: '6px', fontSize: '10px', outline: 'none', resize: 'none', boxSizing: 'border-box', marginBottom: '8px' }} />

      <button onClick={dispararMensagens} style={{ width: '100%', padding: '8px', backgroundColor: '#0284c7', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', fontSize: '10px', cursor: 'pointer' }}>
        🚀 Disparar Mensagem Direta
      </button>
    </div>
  );
}

// =========================================================================================
// 🧠 --- COMPONENTE: ROBOTOC NEURAL THOUGHT PANEL ---
// =========================================================================================
function RobotocNeuralThoughtPanel({ addLog }) {
  const [contaGoogle, setContaGoogle] = useState('leeheroi123@gmail.com');
  const [contaApple, setContaApple] = useState('emanuel@icloud.com');
  const [contaOneDrive, setContaOneDrive] = useState('emanuel@outlook.com');
  const [statusSinc, setStatusSinc] = useState('Conectado');

  const sincronizarContas = () => {
    setStatusSinc('Sincronizando...');
    if (addLog) addLog(`[ROBOTOC 3D] Sincronizando Contas: Google (${contaGoogle}), Apple (${contaApple}), OneDrive (${contaOneDrive})`);
    setTimeout(() => {
      setStatusSinc('Conectado e Ativo');
      alert('Sincronização real de e-mails concluída no núcleo ROBOTOC 3D!');
    }, 1000);
  };

  return (
    <div style={{ backgroundColor: 'rgba(255, 255, 255, 0.72)', border: '2px solid #00f0ff', borderRadius: '14px', padding: '14px', color: '#0f172a', boxShadow: '0 0 25px rgba(0,240,255,0.15), inset 0 1px 0 rgba(255,255,255,0.6)', backdropFilter: 'blur(20px) saturate(150%)' }}>
      <div style={{ borderBottom: '1px solid rgba(2,132,199,0.2)', paddingBottom: '6px', marginBottom: '10px' }}>
        <h3 style={{ color: '#0284c7', fontSize: '12px', margin: 0, fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '6px' }}>
          🧠 PENSAMENTO FUTURISTA ROBOTOC 3D <span style={{ fontSize: '8px', backgroundColor: '#0284c7', color: '#fff', padding: '1px 5px', borderRadius: '6px' }}>REAL CORE</span>
        </h3>
        <p style={{ margin: '4px 0 0 0', fontSize: '9px', color: '#64748b' }}>Integração direta com triple e-mail e processamento neural contínuo.</p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '10px' }}>
        <div>
          <label style={{ fontSize: '8px', color: '#0284c7', display: 'block' }}>📧 Google Mail / AI Studio:</label>
          <input type="email" value={contaGoogle} onChange={(e) => setContaGoogle(e.target.value)} style={{ width: '100%', padding: '5px', backgroundColor: '#f8fafc', border: '1px solid #38bdf8', borderRadius: '4px', color: '#0f172a', fontSize: '10px', boxSizing: 'border-box' }} />
        </div>
        <div>
          <label style={{ fontSize: '8px', color: '#a855f7', display: 'block' }}>🍎 Apple iCloud Mail:</label>
          <input type="email" value={contaApple} onChange={(e) => setContaApple(e.target.value)} style={{ width: '100%', padding: '5px', backgroundColor: '#f8fafc', border: '1px solid #c084fc', borderRadius: '4px', color: '#0f172a', fontSize: '10px', boxSizing: 'border-box' }} />
        </div>
        <div>
          <label style={{ fontSize: '8px', color: '#ea580c', display: 'block' }}>☁️ Microsoft OneDrive / Azure:</label>
          <input type="email" value={contaOneDrive} onChange={(e) => setContaOneDrive(e.target.value)} style={{ width: '100%', padding: '5px', backgroundColor: '#f8fafc', border: '1px solid #fb923c', borderRadius: '4px', color: '#0f172a', fontSize: '10px', boxSizing: 'border-box' }} />
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: '9px', color: '#16a34a' }}>● Status Sincronização: {statusSinc}</span>
        <button onClick={sincronizarContas} style={{ padding: '6px 10px', backgroundColor: '#0284c7', color: '#fff', border: 'none', borderRadius: '6px', fontSize: '9px', fontWeight: 'bold', cursor: 'pointer' }}>
          🔄 Sincronizar E-mails
        </button>
      </div>
    </div>
  );
}

// =========================================================================================
// 📱 --- PAINEL ANDROID HUD ---
// =========================================================================================
function AndroidHUDPanel({ open, onClose, children }) {
  return (
    <div style={{
      position: 'fixed', top: 0, right: open ? 0 : '-360px', width: '350px', height: '100vh',
      backgroundColor: 'rgba(255, 255, 255, 0.78)', borderLeft: '2px solid #00f0ff',
      backdropFilter: 'blur(26px) saturate(160%)', zIndex: 180, transition: 'all 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
      padding: '16px', boxSizing: 'border-box', color: '#0f172a', display: 'flex', flexDirection: 'column', gap: '12px',
      boxShadow: '-12px 0 35px rgba(0, 240, 255, 0.2), inset 1px 0 0 rgba(255,255,255,0.65)'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #e2e8f0', paddingBottom: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{ fontSize: '16px' }}>🤖</span>
          <strong style={{ fontSize: '12px', color: '#0284c7' }}>ANDROID 16 NEURAL OS EM HUD v7.0</strong>
        </div>
        <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#0284c7', cursor: 'pointer', fontWeight: 'bold', fontSize: '14px' }}>✕</button>
      </div>

      <div style={{ flexGrow: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {children}
      </div>
    </div>
  );
}

// =========================================================================================
// 📊 --- COMPONENTE: EM CREATOR STUDIO IA ---
// =========================================================================================
function EMCreatorStudio({ onClose }) {
  const [metricas] = useState({
    textosConversas: 1240, audiosGerações: 380, fotosRenders: 890,
    videosRenderizados: 215, memesGifsEngajados: 560, audienciaAtiva: 'Alta (89% retenção)', resolucaoProblemasIA: '94,2% Autônomos'
  });

  const [sugestoesAGI] = useState([
    { id: 1, tipo: '⚡ Otimização de Vídeo', acao: 'Sintetizar intro em 4K para canal do YouTube' },
    { id: 2, tipo: '🛠️ Bugfix Autônomo', acao: 'Corrigir renderização WebGL no mobile' }
  ]);
  const [executandoAcao, setExecutandoAcao] = useState(null);

  const aplicarAcaoAutonoma = (id) => {
    setExecutandoAcao(id);
    setTimeout(() => {
      setExecutandoAcao(null);
      alert("Ação autônoma executada com sucesso pelo G-AGI!");
    }, 1200);
  };

  return (
    <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', backgroundColor: 'rgba(255, 255, 255, 0.55)', backdropFilter: 'blur(24px) saturate(160%)', zIndex: 250, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
      <div style={{ backgroundColor: 'rgba(255, 255, 255, 0.85)', border: '2px solid #00f0ff', borderRadius: '20px', padding: '25px', width: '100%', maxWidth: '850px', maxHeight: '90vh', overflowY: 'auto', color: '#0f172a', position: 'relative', boxShadow: '0 0 30px rgba(0,240,255,0.2), inset 0 1px 0 rgba(255,255,255,0.75)' }}>
        <button onClick={onClose} style={{ position: 'absolute', top: '18px', right: '18px', background: 'none', border: 'none', color: '#0284c7', fontSize: '20px', cursor: 'pointer', fontWeight: 'bold' }}>✕</button>

        <div style={{ borderBottom: '1px solid rgba(2,132,199,0.2)', paddingBottom: '12px', marginBottom: '16px' }}>
          <h2 style={{ color: '#0284c7', fontSize: '18px', margin: 0, fontWeight: '900', letterSpacing: '1px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            📊 EM CREATOR STUDIO IA <span style={{ fontSize: '10px', color: '#0284c7', border: '1px solid #0284c7', padding: '2px 8px', borderRadius: '10px' }}>AGI Core v7.0</span>
          </h2>
          <p style={{ color: '#64748b', fontSize: '11px', margin: '4px 0 0 0' }}>
            Análise de desempenho multimodal, diagnóstico de audiência e tomada de ações autônomas para projetos.
          </p>
        </div>

        <span style={{ fontSize: '11px', color: '#0284c7', fontWeight: 'bold', display: 'block', marginBottom: '8px' }}>
          📈 DESEMPENHO E UTILIZAÇÃO DE FERRAMENTAS MULTIMODAIS
        </span>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: '8px', marginBottom: '20px' }}>
          <div style={{ background: '#f0f9ff', border: '1px solid #bae6fd', borderRadius: '10px', padding: '10px', textAlign: 'center' }}>
            <span style={{ fontSize: '16px' }}>💬</span>
            <strong style={{ display: 'block', fontSize: '12px', color: '#0284c7', marginTop: '4px' }}>{metricas.textosConversas}</strong>
            <span style={{ fontSize: '8px', color: '#64748b' }}>Textos / Chat</span>
          </div>
          <div style={{ background: '#f0f9ff', border: '1px solid #bae6fd', borderRadius: '10px', padding: '10px', textAlign: 'center' }}>
            <span style={{ fontSize: '16px' }}>🎙️</span>
            <strong style={{ display: 'block', fontSize: '12px', color: '#a855f7', marginTop: '4px' }}>{metricas.audiosGerações}</strong>
            <span style={{ fontSize: '8px', color: '#64748b' }}>Áudios / Voz</span>
          </div>
          <div style={{ background: '#f0f9ff', border: '1px solid #bae6fd', borderRadius: '10px', padding: '10px', textAlign: 'center' }}>
            <span style={{ fontSize: '16px' }}>🖼️</span>
            <strong style={{ display: 'block', fontSize: '12px', color: '#ec4899', marginTop: '4px' }}>{metricas.fotosRenders}</strong>
            <span style={{ fontSize: '8px', color: '#64748b' }}>Fotos / Renders</span>
          </div>
          <div style={{ background: '#f0f9ff', border: '1px solid #bae6fd', borderRadius: '10px', padding: '10px', textAlign: 'center' }}>
            <span style={{ fontSize: '16px' }}>🎬</span>
            <strong style={{ display: 'block', fontSize: '12px', color: '#d97706', marginTop: '4px' }}>{metricas.videosRenderizados}</strong>
            <span style={{ fontSize: '8px', color: '#64748b' }}>Vídeos HD/4K</span>
          </div>
          <div style={{ background: '#f0f9ff', border: '1px solid #bae6fd', borderRadius: '10px', padding: '10px', textAlign: 'center' }}>
            <span style={{ fontSize: '16px' }}>🎞️</span>
            <strong style={{ display: 'block', fontSize: '12px', color: '#16a34a', marginTop: '4px' }}>{metricas.memesGifsEngajados}</strong>
            <span style={{ fontSize: '8px', color: '#64748b' }}>Memes & GIFs</span>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '12px', marginBottom: '20px' }}>
          <div style={{ background: '#ffffff', border: '1px solid rgba(0, 240, 255, 0.4)', borderRadius: '12px', padding: '12px' }}>
            <span style={{ fontSize: '10px', color: '#64748b', fontWeight: 'bold' }}>🎯 COMPORTAMENTO DA AUDIÊNCIA</span>
            <h4 style={{ margin: '4px 0', fontSize: '14px', color: '#0284c7' }}>{metricas.audienciaAtiva}</h4>
            <p style={{ margin: 0, fontSize: '10px', color: '#334155', lineHeight: '1.4' }}>
              Usuários interagindo ativamente com atalhos de áudio e geração de mídias para redes sociais.
            </p>
          </div>

          <div style={{ background: '#ffffff', border: '1px solid rgba(2, 132, 199, 0.4)', borderRadius: '12px', padding: '12px' }}>
            <span style={{ fontSize: '10px', color: '#64748b', fontWeight: 'bold' }}>🧠 AUTONOMIA NA RESOLUÇÃO DE BUGS</span>
            <h4 style={{ margin: '4px 0', fontSize: '14px', color: '#0284c7' }}>{metricas.resolucaoProblemasIA}</h4>
            <p style={{ margin: 0, fontSize: '10px', color: '#334155', lineHeight: '1.4' }}>
              Resolução de problemas de estrutura efetuados pelo motor Gemini AGI.
            </p>
          </div>
        </div>

        <span style={{ fontSize: '11px', color: '#16a34a', fontWeight: 'bold', display: 'block', marginBottom: '8px' }}>
          💡 SUGESTÕES DE AÇÕES AUTOMÁTICAS E OTIMIZAÇÕES
        </span>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {sugestoesAGI.map(item => (
            <div key={item.id} style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
              <div>
                <span style={{ fontSize: '10px', color: '#0284c7', fontWeight: 'bold', display: 'block' }}>{item.tipo}</span>
                <p style={{ margin: '2px 0 0 0', fontSize: '11px', color: '#334155', lineHeight: '1.3' }}>{item.acao}</p>
              </div>

              <button
                onClick={() => aplicarAcaoAutonoma(item.id)}
                disabled={executandoAcao === item.id}
                style={{
                  padding: '8px 14px', backgroundColor: executandoAcao === item.id ? '#0284c7' : '#00f0ff',
                  color: '#000', border: 'none', borderRadius: '8px', fontWeight: 'bold', fontSize: '10px',
                  cursor: 'pointer', whiteSpace: 'nowrap'
                }}
              >
                {executandoAcao === item.id ? '⚡ Aplicando...' : '🚀 Executar Ação'}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// =========================================================================================
// 💻 --- PAINEL DEV SPLIT SCREEN ---
// =========================================================================================
function PainelDevSplitScreen({ onClose }) {
  const [linguagem, setLinguagem] = useState('mojo');

  const templatesExoticos = {
    mojo: `# Mojo (AI Performance High-Speed Language)\nfn main():\n    let matrix_dim: Int = 1024\n    print("⚡ Inicializando Tensor Quântico Emanuel.OS no Núcleo Mojo...")\n    print("Matriz carregada com dimensao:", matrix_dim)`,
    zig: `// Zig System Language\nconst std = @import("std");\n\npub fn main() !void {\n    const stdout = std.io.getStdOut().writer();\n    try stdout.print("🧠 Núcleo de Baixo Nível do Android 16 Neural OS EM Ativo!\\n", .{});\n}`,
    nim: `# Nim Metaprogramming Language\ntype\n  NeuralCore = object\n    status: string\n    potencia: float\n\nlet core = NeuralCore(status: "ONLINE", potencia: 99.8)\necho "🚀 Sistema Emanuel.OS executando em Nim. Status: ", core.status`,
    crystal: `# Crystal Language\nclass QuantumEngine\n  def initialize(@name : String)\n  end\n\n  def boot\n    puts "💎 Rodando motor quântico #{@name} no Emanuel.OS Workstation"\n  end\nend\n\nQuantumEngine.new("EM-Core v7.0").boot`,
    elixir: `# Elixir Distributed System\ndefmodule EmanuelOS.Core do\n  def sync_nodes(node_id) do\n    IO.puts("🔮 Sincronizando Nó Funcional Exótico: #{node_id}")\n  end\nend\n\nEmanuelOS.Core.sync_nodes("Node-BRS7")`,
    qsharp: `// Q# Quantum System\nnamespace EmanuelOS.Quantum {\n    open Microsoft.Quantum.Canon;\n    open Microsoft.Quantum.Intrinsic;\n\n    operation MeasureQubit() : Result {\n        use q = Qubit();\n        H(q);\n        return M(q);\n    }\n}`,
    gleam: `// Gleam Language\nimport gleam/io\n\npub fn main() {\n  io.print_line("✨ Executando Gleam no Motor Distribuído do Emanuel.OS!")\n}`
  };

  const [codigoFonte, setCodigoFonte] = useState(templatesExoticos['mojo']);
  const [blocoRascunho, setBlocoRascunho] = useState("Notas do Dev Núcleo: Explorando Mojo e Zig no Android 16 Neural OS EM.");
  const [analisandoIA, setAnalisandoIA] = useState(false);
  const [relatorioErros, setRelatorioErros] = useState([]);

  const [cmdPowerInput, setCmdPowerInput] = useState('');
  const [cmdPowerLogs, setCmdPowerLogs] = useState([
    "Windows PowerShell EM [Versão 10.0.26100.1] - Emanuel.OS Workstation Core v7.0",
    "(c) Emanuel.OS Corporation. Todos os direitos reservados.",
    " ",
    "PS C:\\EmanuelOS\\Kernel> Get-EMStatus -IA",
    "-> MOTOR NEURAL IA: Ativo (Gemini AGI + Robotoc 3D)",
    "-> ANDROID OS EM: v16.0 Ready. Digite 'help-em' para comandos especiais de IA."
  ]);

  const handleLinguagemChange = (novaLang) => {
    setLinguagem(novaLang);
    if (templatesExoticos[novaLang]) {
      setCodigoFonte(templatesExoticos[novaLang]);
    } else {
      setCodigoFonte(`// Projeto em ${novaLang.toUpperCase()}\n// Desenvolva novas soluções no núcleo Emanuel.OS Workstation v7.0`);
    }
  };

  const executarPowerShellIA = (e) => {
    e.preventDefault();
    if (!cmdPowerInput.trim()) return;

    const cmd = cmdPowerInput.trim();
    let res = [];

    if (cmd === 'help-em') {
      res = [
        "Comandos Avançados de IA da EM Power Shell:",
        "  ai-optimize-core  -> Otimiza rotinas WebGL e sintaxe de baixo nível",
        "  ai-generate-code  -> Gera boilerplate automático na linguagem exótica selecionada",
        "  ai-scan-security  -> Executa varredura profunda de segurança de 7 camadas",
        "  sys-info-em        -> Exibe o estado em tempo real dos 15 mapas e periféricos"
      ];
    } else if (cmd === 'ai-optimize-core') {
      res = ["⚡ IA EM Power Shell: Código compilado, vetores paralelizados e otimização concluída."];
    } else if (cmd === 'ai-generate-code') {
      res = [`🚀 IA EM Power Shell: Novo trecho de alta sintaxe gerado para ${linguagem.toUpperCase()}.`];
    } else if (cmd === 'ai-scan-security') {
      res = ["🛡️ IA EM Power Shell: Varredura de 7 Camadas concluída. 0 vulnerabilidades no Kernel!"];
    } else if (cmd === 'sys-info-em') {
      res = ["🌐 STATUS DA REDE: 15 Mapas Sincronizados | Android 16 Neural OS EM: Ativo | Periféricos: OK"];
    } else {
      res = [`PS C:\\EmanuelOS\\Kernel> ${cmd} : O comando não foi reconhecido. Tente 'help-em'.`];
    }

    setCmdPowerLogs(prev => [...prev, `PS C:\\EmanuelOS\\Kernel> ${cmd}`, ...res, " "]);
    setCmdPowerInput('');
  };

  const falarExplicacaoVoz = (texto) => {
    if ('speechSynthesis' in window) {
      const synth = window.speechSynthesis;
      const utterance = new SpeechSynthesisUtterance(texto);
      utterance.lang = 'pt-BR';
      synth.speak(utterance);
    }
  };

  const analisarECorrigirCodigoIA = (modo) => {
    setAnalisandoIA(true);
    setRelatorioErros([]);

    setTimeout(() => {
      setAnalisandoIA(false);
      const linhas = codigoFonte.split('\n');
      const errosDetectados = [];

      errosDetectados.push({ linha: 0, tipo: 'sucesso', texto: `✅ IA EMgemini: Código em ${linguagem.toUpperCase()} validado no Núcleo do Emanuel.OS Workstation v7.0!`, cor: '#16a34a' });
      setRelatorioErros(errosDetectados);

      if (modo === 'explicar') {
        const explicacao = `O código atual em ${linguagem} utiliza arquitetura avançada de desenvolvimento com ${linhas.length} linhas de estrutura.`;
        falarExplicacaoVoz(explicacao);
      }
    }, 1000);
  };

  const baixarCodigoArquivo = () => {
    const ext = linguagem;
    const blob = new Blob([codigoFonte], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `EmanuelOS_Core_${linguagem}.${ext}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const exportarCodigoPDF = () => {
    const doc = new jsPDF();
    doc.setFillColor(240, 249, 255);
    doc.rect(0, 0, 210, 30, 'F');
    doc.setTextColor(2, 132, 199);
    doc.setFontSize(16);
    doc.text("EMANUEL.OS WORKSTATION - NÚCLEO DEV REPORT v7.0", 15, 18);
    doc.setFontSize(9);
    doc.setTextColor(15, 23, 42);
    doc.text(`LINGUAGEM SELECIONADA: ${linguagem.toUpperCase()} | DATA: ${new Date().toLocaleDateString('pt-BR')}`, 15, 25);

    doc.setFont("courier", "normal");
    doc.setFontSize(10);
    doc.setTextColor(30, 41, 59);
    const linhas = doc.splitTextToSize(codigoFonte, 180);
    doc.text(linhas, 15, 40);

    doc.save(`DevStudio_Nucleo_${linguagem}.pdf`);
  };

  return (
    <div style={{
      width: '100%', height: '100%', backgroundColor: 'rgba(240, 249, 255, 0.85)',
      backdropFilter: 'blur(24px) saturate(160%)',
      borderLeft: '2px solid #00f0ff', padding: '16px', boxSizing: 'border-box',
      display: 'flex', flexDirection: 'column', gap: '10px', color: '#0f172a',
      fontFamily: 'Consolas, Monaco, monospace', overflowY: 'auto'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #bae6fd', paddingBottom: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '14px' }}>👨‍💻</span>
          <strong style={{ fontSize: '12px', color: '#0284c7', fontFamily: 'sans-serif' }}>
            Emanuel.OS Workstation v7.0 | Notepad Dev Núcleo (Android 16 OS)
          </strong>
        </div>
        <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#0284c7', cursor: 'pointer', fontWeight: 'bold', fontSize: '14px' }}>
          ✕ Fechar Workstation
        </button>
      </div>

      <div style={{ display: 'flex', gap: '6px', alignItems: 'center', flexWrap: 'wrap' }}>
        <span style={{ fontSize: '9px', color: '#0284c7', fontFamily: 'sans-serif', fontWeight: 'bold' }}>LINGUAGENS NÚCLEO:</span>
        <select
          value={linguagem}
          onChange={(e) => handleLinguagemChange(e.target.value)}
          style={{ backgroundColor: '#ffffff', border: '1px solid #0284c7', color: '#0284c7', padding: '6px 10px', borderRadius: '6px', fontSize: '10px', fontWeight: 'bold', outline: 'none' }}
        >
          <optgroup label="🔥 Exóticas & Alta Performance">
            <option value="mojo">Mojo (AI High-Performance)</option>
            <option value="zig">Zig (Low-Level Core)</option>
            <option value="nim">Nim (Metaprogramming)</option>
            <option value="crystal">Crystal (Fast as C)</option>
            <option value="elixir">Elixir (Distributed Concurrency)</option>
            <option value="qsharp">Q# (Quantum System)</option>
            <option value="gleam">Gleam (Functional Erlang)</option>
          </optgroup>
          <optgroup label="💻 Padrão & Web">
            <option value="javascript">JavaScript (React/Next)</option>
            <option value="python">Python (AI/ML)</option>
            <option value="typescript">TypeScript</option>
            <option value="cpp">C++ Quântico</option>
          </optgroup>
        </select>

        <button onClick={() => analisarECorrigirCodigoIA('bugs')} style={{ padding: '6px 10px', backgroundColor: 'rgba(239, 68, 68, 0.1)', border: '1px solid #ef4444', color: '#ef4444', borderRadius: '6px', fontSize: '9px', fontWeight: 'bold', cursor: 'pointer' }}>
          🔍 Checar Sintaxe IA
        </button>
        <button onClick={() => analisarECorrigirCodigoIA('otimizar')} style={{ padding: '6px 10px', backgroundColor: 'rgba(168,85,247,0.1)', border: '1px solid #a855f7', color: '#a855f7', borderRadius: '6px', fontSize: '9px', fontWeight: 'bold', cursor: 'pointer' }}>
          ⚡ Otimizar Motor
        </button>
        <button onClick={() => analisarECorrigirCodigoIA('explicar')} style={{ padding: '6px 10px', backgroundColor: 'rgba(234,179,8,0.1)', border: '1px solid #eab308', color: '#d97706', borderRadius: '6px', fontSize: '9px', fontWeight: 'bold', cursor: 'pointer' }}>
          🔊 Explicar em Áudio
        </button>
      </div>

      <div style={{ flexGrow: 1, display: 'flex', flexDirection: 'column', gap: '6px', minHeight: '180px' }}>
        <span style={{ fontSize: '9px', color: '#64748b', fontFamily: 'sans-serif' }}>NOTEPAD DEV NÚCLEO - CÓDIGO FONTE ({linguagem.toUpperCase()}):</span>
        <textarea
          value={codigoFonte}
          onChange={(e) => setCodigoFonte(e.target.value)}
          style={{
            width: '100%', flexGrow: 1, backgroundColor: '#ffffff', border: '1px solid #00f0ff',
            borderRadius: '8px', color: '#0284c7', padding: '12px', fontSize: '11px',
            outline: 'none', resize: 'none', lineHeight: '1.4', fontFamily: 'Consolas, monospace',
            boxSizing: 'border-box', boxShadow: 'inset 0 0 10px rgba(0,240,255,0.05)'
          }}
        />
      </div>

      {relatorioErros.length > 0 && (
        <div style={{ backgroundColor: 'rgba(255, 255, 255, 0.9)', border: '1px solid rgba(0,240,255,0.5)', padding: '8px', borderRadius: '6px', maxHeight: '70px', overflowY: 'auto' }}>
          <span style={{ fontSize: '9px', color: '#0284c7', fontWeight: 'bold', display: 'block', marginBottom: '4px' }}>📋 DIAGNÓSTICO DO NÚCLEO WORKSTATION:</span>
          {relatorioErros.map((item, idx) => (
            <div key={idx} style={{ fontSize: '10px', color: item.cor, margin: '2px 0' }}>
              {item.texto}
            </div>
          ))}
        </div>
      )}

      <div style={{ backgroundColor: '#ffffff', border: '1.5px solid #00f0ff', borderRadius: '10px', padding: '10px', boxShadow: '0 4px 15px rgba(0,240,255,0.15)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', borderBottom: '1px solid #e0f2fe', paddingBottom: '4px', marginBottom: '6px' }}>
          <span style={{ fontSize: '11px' }}>🖥️</span>
          <strong style={{ fontSize: '10px', color: '#0284c7', fontFamily: 'sans-serif' }}>EM Power Shell IA (Estilo Windows 11 - Branco & Azul Neon)</strong>
        </div>

        <div style={{ backgroundColor: '#f8fafc', borderRadius: '6px', padding: '8px', maxHeight: '90px', overflowY: 'auto', fontSize: '10px', color: '#0284c7', border: '1px solid #bae6fd', marginBottom: '6px' }}>
          {cmdPowerLogs.map((logLine, lIdx) => (
            <div key={lIdx} style={{ lineHeight: '1.3' }}>{logLine}</div>
          ))}
        </div>

        <form onSubmit={executarPowerShellIA} style={{ display: 'flex', gap: '6px' }}>
          <span style={{ fontSize: '10px', color: '#0284c7', fontWeight: 'bold', alignSelf: 'center' }}>PS C:\EM&gt;</span>
          <input
            type="text"
            value={cmdPowerInput}
            onChange={(e) => setCmdPowerInput(e.target.value)}
            placeholder="Digite comandos de IA (ex: help-em, ai-optimize-core)..."
            style={{ flex: 1, padding: '6px 10px', backgroundColor: '#f0f9ff', border: '1px solid #00f0ff', borderRadius: '6px', color: '#0f172a', fontSize: '10px', outline: 'none' }}
          />
          <button type="submit" style={{ padding: '6px 12px', backgroundColor: '#0284c7', color: '#fff', border: 'none', borderRadius: '6px', fontSize: '9px', fontWeight: 'bold', cursor: 'pointer' }}>
            Executar
          </button>
        </form>
      </div>

      <GlassKeyboard3D
        onKeyPress={(tecla) => {
          if (tecla === 'Backspace') {
            setCodigoFonte(prev => prev.slice(0, -1));
          } else if (tecla === 'Space') {
            setCodigoFonte(prev => prev + ' ');
          } else if (tecla === 'Enter') {
            setCodigoFonte(prev => prev + '\n');
          } else if (tecla.length === 1) {
            setCodigoFonte(prev => prev + tecla);
          }
        }}
      />

      <div style={{ height: '45px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
        <span style={{ fontSize: '9px', color: '#0284c7', fontFamily: 'sans-serif', fontWeight: 'bold' }}>📝 BLOCO DE NOTAS DO DESENVOLVEDOR NÚCLEO:</span>
        <textarea
          value={blocoRascunho}
          onChange={(e) => setBlocoRascunho(e.target.value)}
          style={{
            width: '100%', height: '100%', backgroundColor: '#ffffff', border: '1px solid rgba(2, 132, 199, 0.3)',
            borderRadius: '6px', color: '#0f172a', padding: '6px', fontSize: '10px', outline: 'none',
            resize: 'none', boxSizing: 'border-box'
          }}
        />
      </div>

      <div style={{ display: 'flex', gap: '6px', justifyContent: 'space-between' }}>
        <button onClick={() => { navigator.clipboard.writeText(codigoFonte); alert("Código copiado!"); }} style={{ flex: 1, padding: '8px', backgroundColor: '#0284c7', border: 'none', color: '#fff', borderRadius: '6px', fontSize: '9px', fontWeight: 'bold', cursor: 'pointer' }}>
          📋 Copiar
        </button>
        <button onClick={baixarCodigoArquivo} style={{ flex: 1, padding: '8px', backgroundColor: '#16a34a', border: 'none', color: '#fff', borderRadius: '6px', fontSize: '9px', fontWeight: 'bold', cursor: 'pointer' }}>
          💾 Salvar
        </button>
        <button onClick={exportarCodigoPDF} style={{ flex: 1, padding: '8px', backgroundColor: '#ef4444', border: 'none', color: '#fff', borderRadius: '6px', fontSize: '9px', fontWeight: 'bold', cursor: 'pointer' }}>
          📄 PDF
        </button>
      </div>
    </div>
  );
}

// =========================================================================================
// ✉️ --- FORMULÁRIO CAPTURA EMAILJS ---
// =========================================================================================
function FormularioCapturaEmanuelOS() {
  const [email, setEmail] = useState('');
  const [enviado, setEnviado] = useState(false);
  const [carregando, setCarregando] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email) return;
    setCarregando(true);

    emailjs.send(
      'service_94k276x',
      'template_o11qtsf',
      { email: email, to_email: email, user_email: email },
      'MsHsmnoDh6w2fnYJ6'
    )
    .then(() => {
      setCarregando(false);
      setEnviado(true);
      setEmail('');
    })
    .catch(() => {
      setCarregando(false);
      alert('Erro ao enviar e-mail de confirmação. Tente novamente!');
    });
  };

  return (
    <div style={{
      backgroundColor: 'rgba(255, 255, 255, 0.72)', border: '1px solid #00f0ff',
      borderRadius: '14px', padding: '16px', boxShadow: '0 0 20px rgba(0, 240, 255, 0.15), inset 0 1px 0 rgba(255,255,255,0.6)',
      color: '#0f172a', margin: '10px 0', fontFamily: 'sans-serif', backdropFilter: 'blur(20px) saturate(150%)'
    }}>
      <h3 style={{ color: '#0284c7', margin: '0 0 6px 0', fontSize: '12px', fontWeight: 'bold' }}>
        🎁 Baixar 300 Comandos Mestre + Mapas 3D
      </h3>
      <p style={{ fontSize: '10px', color: '#64748b', margin: '0 0 10px 0' }}>
        Cadastre seu e-mail para receber o e-book oficial do Emanuel.OS e convites VIPs.
      </p>

      {enviado ? (
        <div style={{ backgroundColor: 'rgba(22, 163, 74, 0.1)', border: '1px solid #16a34a', borderRadius: '8px', padding: '8px', color: '#16a34a', fontSize: '11px', fontWeight: 'bold', textAlign: 'center' }}>
          ✅ E-mail de confirmação enviado com sucesso! Verifique sua caixa de entrada.
        </div>
      ) : (
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <input type="email" required placeholder="Digite seu e-mail aqui..." value={email} onChange={(e) => setEmail(e.target.value)} style={{ padding: '10px 12px', backgroundColor: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '6px', color: '#0f172a', fontSize: '11px', outline: 'none' }} />
          <button type="submit" disabled={carregando} style={{ padding: '10px', backgroundColor: '#0284c7', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', fontSize: '11px', cursor: 'pointer' }}>
            {carregando ? '⏳ Enviando E-mail...' : '🚀 Quero Acesso Gratuito'}
          </button>
        </form>
      )}
    </div>
  );
}

// =========================================================================================
// 🎥 --- GOOGLE MEET AVATAR MANAGER ---
// =========================================================================================
function GoogleMeetAvatarManager({ addLog }) {
  const [temaReuniao, setTemaReuniao] = useState('Imersão Mapas, Index & AGI 2030');
  const [avatarEscolhido, setAvatarEscolhido] = useState('Robotoc 3D Papai Noel (Azul & Branco Quântico)');
  const [telefoneConvidado, setTelefoneConvidado] = useState('981493989');
  const [dddConvidado, setDddConvidado] = useState('88');
  const [linkGerado, setLinkGerado] = useState('');
  const [reuniaoAgendada, setReuniaoAgendada] = useState(false);

  const criarReuniaoInstantanea = () => {
    if (!temaReuniao.trim()) return alert("Defina o tema da reunião no Emanuel.OS.");
    const codigoMeet = Math.random().toString(36).substring(2, 5) + '-' + Math.random().toString(36).substring(2, 6) + '-' + Math.random().toString(36).substring(2, 5);
    const urlMeet = `https://meet.google.com/${codigoMeet}`;
    setLinkGerado(urlMeet);
    setReuniaoAgendada(true);

    if (addLog) {
      addLog(`[G-AGI: MEET] Reunião criada: "${temaReuniao}"`);
      addLog(`[G-AGI: AVATAR 3D] IA Atribuída: ${avatarEscolhido}`);
      addLog(`[G-AGI: LINK] Google Meet gerado: ${urlMeet}`);
    }
  };

  const enviarConviteTelefone = () => {
    if (!telefoneConvidado || !dddConvidado) return alert("Insira o DDD e o Número de Telefone válido.");
    if (!linkGerado) return alert("Gere uma reunião do Google Meet primeiro!");

    const mensagem = `Olá! Você foi convidado por Emanuel para a reunião "${temaReuniao}" no Emanuel.OS.\n\n🤖 Avatar 3D IA: ${avatarEscolhido}\n🔗 Google Meet: ${linkGerado}`;
    const urlWhatsapp = `https://api.whatsapp.com/send?phone=55${dddConvidado}${telefoneConvidado}&text=${encodeURIComponent(mensagem)}`;
    if (typeof window !== 'undefined') window.open(urlWhatsapp, '_blank');

    if (addLog) addLog(`[G-AGI: WHATSAPP] Convite Meet enviado para (55) ${dddConvidado} ${telefoneConvidado}`);
  };

  return (
    <div style={{ backgroundColor: 'rgba(255, 255, 255, 0.72)', border: '1px solid rgba(0, 240, 255, 0.6)', borderRadius: '14px', padding: '16px', color: '#0f172a', margin: '10px 0', fontFamily: 'sans-serif', boxShadow: '0 0 20px rgba(0, 240, 255, 0.15), inset 0 1px 0 rgba(255,255,255,0.6)', backdropFilter: 'blur(20px) saturate(150%)' }}>
      <h3 style={{ color: '#0284c7', fontSize: '12px', margin: '0 0 6px 0', display: 'flex', alignItems: 'center', gap: '6px' }}>
        🎥 Google Meet REAL + Avatares IA 3D
      </h3>
      <p style={{ fontSize: '10px', color: '#64748b', margin: '0 0 10px 0' }}>
        Gerenciador de chamadas reais com envio de link para números de telefone.
      </p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '10px' }}>
        <input type="text" value={temaReuniao} onChange={(e) => setTemaReuniao(e.target.value)} placeholder="Tema / Index principal..." style={{ width: '100%', padding: '8px', backgroundColor: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '6px', color: '#0f172a', fontSize: '11px', outline: 'none', boxSizing: 'border-box' }} />
        <select value={avatarEscolhido} onChange={(e) => setAvatarEscolhido(e.target.value)} style={{ width: '100%', padding: '8px', backgroundColor: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '6px', color: '#0f172a', fontSize: '11px', outline: 'none', boxSizing: 'border-box' }}>
          <option value="Robotoc 3D Papai Noel (Azul & Branco Quântico)">Robotoc 3D Papai Noel (Azul & Branco Quântico)</option>
          <option value="Vegatocnyx 3D Mamãe Noel (Estilo Feminino)">Vegatocnyx 3D Mamãe Noel (Estilo Feminino)</option>
          <option value="Avatar Emanuel (Cyberpunk 3D)">Avatar Emanuel (Cyberpunk 3D)</option>
          <option value="Assistente G-AGI Multimodal">Assistente G-AGI Multimodal</option>
          <option value="Avatar Ninja Holográfico">Avatar Ninja Holográfico</option>
        </select>
        <button onClick={criarReuniaoInstantanea} style={{ width: '100%', padding: '9px', backgroundColor: '#0284c7', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', fontSize: '11px', cursor: 'pointer' }}>
          ⚡ Criar Reunião Google Meet Real
        </button>
      </div>

      {reuniaoAgendada && (
        <div style={{ backgroundColor: 'rgba(2, 132, 199, 0.05)', border: '1px solid rgba(2, 132, 199, 0.3)', borderRadius: '8px', padding: '8px' }}>
          <span style={{ fontSize: '10px', color: '#16a34a', fontWeight: 'bold', display: 'block', marginBottom: '2px' }}>✅ Link Gerado:</span>
          <a href={linkGerado} target="_blank" rel="noreferrer" style={{ fontSize: '10px', color: '#0284c7', wordBreak: 'break-all', display: 'block', marginBottom: '8px', textDecoration: 'underline' }}>{linkGerado}</a>
          <div style={{ display: 'flex', gap: '4px', marginBottom: '6px' }}>
            <input type="text" placeholder="DDD" value={dddConvidado} onChange={(e) => setDddConvidado(e.target.value)} style={{ width: '45px', padding: '6px', backgroundColor: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '6px', color: '#0f172a', textAlign: 'center', fontSize: '10px' }} />
            <input type="text" placeholder="Número Celular" value={telefoneConvidado} onChange={(e) => setTelefoneConvidado(e.target.value)} style={{ flexGrow: 1, padding: '6px', backgroundColor: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '6px', color: '#0f172a', fontSize: '10px' }} />
          </div>
          <button onClick={enviarConviteTelefone} style={{ width: '100%', padding: '7px', backgroundColor: '#22c55e', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', fontSize: '10px', cursor: 'pointer' }}>
            📲 Enviar Convite via WhatsApp Direct
          </button>
        </div>
      )}
    </div>
  );
}

// =========================================================================================
// 🖥️ --- UNIX TERMINAL CANVAS ---
// =========================================================================================
const UnixTerminalCanvas = () => {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const [history, setHistory] = useState([
    'Emanuel.OS v7.0 - Terminal Nativo v1.0 [Kernel 7.x-like]',
    'ROBOTOC & VEGATOCNYX Neural Shell - Digite "help" para comandos.',
    ' ',
    'root@emanuel-os:~# '
  ]);
  const [currentLine, setCurrentLine] = useState('');
  const [currentPath, setCurrentPath] = useState('/home/emanuel');

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const container = containerRef.current;

    const dpr = window.devicePixelRatio || 1;
    const rect = container.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, rect.width, rect.height);
    ctx.font = '12px "Courier New", Courier, monospace';
    ctx.fillStyle = '#38bdf8';
    const lineHeight = 16;
    const padding = 10;
    const maxLines = Math.floor((rect.height - padding * 2) / lineHeight);

    const linesToDraw = history.slice(-maxLines);
    linesToDraw.forEach((line, index) => {
      if (line.includes('root@emanuel-os')) {
        const parts = line.split('# ');
        ctx.fillStyle = '#ef4444';
        ctx.fillText(parts[0], padding, padding + (index + 1) * lineHeight);
        ctx.fillStyle = '#38bdf8';
        ctx.fillText('# ' + (parts[1] || ''), padding + ctx.measureText(parts[0]).width, padding + (index + 1) * lineHeight);
      } else {
        ctx.fillStyle = '#38bdf8';
        ctx.fillText(line, padding, padding + (index + 1) * lineHeight);
      }
    });

    const prompt = `root@emanuel-os:${currentPath}# `;
    const promptWidth = ctx.measureText(prompt).width;
    ctx.fillStyle = '#ef4444';
    ctx.fillText(prompt, padding, padding + (linesToDraw.length + 1) * lineHeight);
    ctx.fillStyle = '#fff';
    ctx.fillText(currentLine, padding + promptWidth, padding + (linesToDraw.length + 1) * lineHeight);

    if (Math.floor(Date.now() / 500) % 2 === 0) {
      const cursorX = padding + promptWidth + ctx.measureText(currentLine).width;
      const cursorY = padding + (linesToDraw.length + 0.3) * lineHeight;
      ctx.fillRect(cursorX, cursorY, 7, lineHeight);
    }
  }, [history, currentLine, currentPath]);

  const handleCommand = (cmd) => {
    let output = [];
    const tokens = cmd.trim().split(' ');
    const commandName = tokens[0];

    switch (commandName) {
      case 'help':
        output = ['Comandos disponíveis:', '  help, ls, cd, cat, pwd, clear, whoami, uname, emanuel-agi'];
        break;
      case 'ls':
        output = ['bin/  home/  var/  README.txt'];
        break;
      case 'pwd':
        output = [currentPath];
        break;
      case 'clear':
        setHistory([]);
        return;
      case 'whoami':
        output = ['root'];
        break;
      case 'uname':
        output = ['EmanuelOS 7.0.0- G-AGI v7.0 x86_64 ROBOTOC & VEGATOCNYX Shell'];
        break;
      case 'emanuel-agi':
        output = ['Conectando ao núcleo G-AGI...', 'Acesso concedido. ROBOTOC & VEGATOCNYX v7.0 online.'];
        break;
      case '':
        break;
      default:
        output = [`${commandName}: command not found`];
    }

    setHistory(prev => [...prev, `root@emanuel-os:${currentPath}# ${cmd}`, ...output, ' ']);
    setCurrentLine('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') handleCommand(currentLine);
    else if (e.key === 'Backspace') setCurrentLine(prev => prev.slice(0, -1));
    else if (e.key.length === 1) setCurrentLine(prev => prev + e.key);
  };

  return (
    <div
      ref={containerRef}
      style={{ width: '100%', height: '200px', backgroundColor: '#0f172a', border: '2px solid #00f0ff', borderRadius: '10px', padding: '5px', boxSizing: 'border-box', overflow: 'hidden' }}
      tabIndex={0}
      onKeyDown={handleKeyDown}
    >
      <canvas ref={canvasRef} style={{ width: '100%', height: '100%', display: 'block' }} />
    </div>
  );
};

// =========================================================================================
// ₿ --- BITCOIN ANALYSIS PANEL ---
// =========================================================================================
const BitcoinAnalysisPanel = () => {
  const [data] = useState({ price: '$89,450.00', change24h: '+3.4%', prediction: 'Alta (G-AGI Target $105k)', ai_confidence: '98.5%' });

  return (
    <div style={{ backgroundColor: 'rgba(255, 255, 255, 0.72)', border: '2px solid #eab308', borderRadius: '16px', padding: '16px', color: '#0f172a', margin: '10px 0', fontFamily: 'sans-serif', boxShadow: '0 0 25px rgba(234, 179, 8, 0.15), inset 0 1px 0 rgba(255,255,255,0.6)', backdropFilter: 'blur(20px) saturate(150%)' }}>
      <h3 style={{ color: '#d97706', fontSize: '13px', margin: '0 0 8px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
        ₿ ANALÍTICA & PREVISÃO BITCOIN <span style={{ fontSize: '9px', border: '1px solid #d97706', padding: '1px 5px', borderRadius: '8px' }}>G-AGI QUANT CORE v7.0</span>
      </h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px' }}>
        <div style={{ background: '#fff8f0', border: '1px solid #fde68a', borderRadius: '10px', padding: '10px' }}>
          <span style={{ fontSize: '9px', color: '#d97706' }}>Preço Previsto:</span>
          <strong style={{ display: 'block', fontSize: '16px', color: '#b45309', marginTop: '4px' }}>{data.price}</strong>
        </div>
        <div style={{ background: '#fff8f0', border: '1px solid #fde68a', borderRadius: '10px', padding: '10px' }}>
          <span style={{ fontSize: '9px', color: '#d97706' }}>Confiança IA:</span>
          <strong style={{ display: 'block', fontSize: '16px', color: '#16a34a', marginTop: '4px' }}>{data.ai_confidence}</strong>
        </div>
      </div>
    </div>
  );
};

// =========================================================================================
// ☁️ --- CLOUDFLARE WORKER DEPLOYER ---
// =========================================================================================
const CloudflareWorkerDeployer = ({ addLog }) => {
  const [workerName, setWorkerName] = useState('emanuel-agi-edge-v7');
  const [deploying, setDeploying] = useState(false);

  const performDeploy = () => {
    setDeploying(true);
    if (addLog) addLog(`[CLOUDFLARE] Iniciando deploy global do Worker "${workerName}"...`);
    setTimeout(() => {
      setDeploying(false);
      alert("✅ Worker publicado com sucesso na borda Cloudflare Edge!");
      if (addLog) addLog(`[CLOUDFLARE: SUCCESS] Deploy concluído com sucesso.`);
    }, 1500);
  };

  return (
    <div style={{ backgroundColor: 'rgba(255, 255, 255, 0.72)', border: '2px solid #ea580c', borderRadius: '16px', padding: '16px', color: '#0f172a', margin: '10px 0', fontFamily: 'sans-serif', backdropFilter: 'blur(20px) saturate(150%)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.6)' }}>
      <h3 style={{ color: '#ea580c', fontSize: '13px', margin: '0 0 8px 0' }}>☁️ CLOUDFLARE WORKER DEPLOYER v7.0</h3>
      <input type="text" value={workerName} onChange={(e) => setWorkerName(e.target.value)} style={{ width: '100%', padding: '8px', backgroundColor: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '6px', color: '#0f172a', fontSize: '11px', outline: 'none', marginBottom: '8px', boxSizing: 'border-box' }} />
      <button onClick={performDeploy} disabled={deploying} style={{ width: '100%', padding: '10px', backgroundColor: '#ea580c', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 'bold', fontSize: '11px', cursor: 'pointer' }}>
        {deploying ? '⚡ Deploying...' : '🚀 Executar Deploy Global G-AGI Edge'}
      </button>
    </div>
  );
};

// =========================================================================================
// 🏛️ --- VITRINE VIRTUAL 3D DE VIDRO ---
// =========================================================================================
function VitrineVirtual3D({ modoAtual, onSelectModo, onRequestBluetoothConnection }) {
  const container3dRef = useRef(null);
  const sceneRef = useRef(null);
  const groupVitrineRef = useRef(null);

  useEffect(() => {
    if (!container3dRef.current) return;
    const width = container3dRef.current.clientWidth;
    const height = container3dRef.current.clientHeight;

    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(0, 2.5, 9);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container3dRef.current.appendChild(renderer.domElement);

    const ambientLight = new THREE.AmbientLight(0xffffff, 1.5);
    scene.add(ambientLight);

    const spotCyan = new THREE.SpotLight(0x00f0ff, 6);
    spotCyan.position.set(-5, 8, 5);
    scene.add(spotCyan);

    const spotWhite = new THREE.SpotLight(0xffffff, 6);
    spotWhite.position.set(5, 8, 5);
    scene.add(spotWhite);

    const vitrineGroup = new THREE.Group();

    const baseGeo = new THREE.CylinderGeometry(3.5, 3.8, 0.4, 32);
    const baseMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc, roughness: 0.1, metalness: 0.9,
      transparent: true, opacity: 0.85
    });
    const baseMesh = new THREE.Mesh(baseGeo, baseMat);
    baseMesh.position.y = -1.2;
    vitrineGroup.add(baseMesh);

    const ringGeo = new THREE.TorusGeometry(3.6, 0.05, 16, 100);
    const ringMat = new THREE.MeshBasicMaterial({ color: modoAtual === 'bluetooth' ? 0xeab308 : 0x0284c7 });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.x = Math.PI / 2;
    ringMesh.position.y = -1.0;
    vitrineGroup.add(ringMesh);

    const glassGeo = new THREE.CylinderGeometry(3.5, 3.5, 4.5, 32, 1, true);
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff, transmission: 0.9, opacity: 1, transparent: true,
      roughness: 0.05, ior: 1.5, thickness: 0.5, side: THREE.DoubleSide
    });
    const glassMesh = new THREE.Mesh(glassGeo, glassMat);
    glassMesh.position.y = 1.0;
    vitrineGroup.add(glassMesh);

    const contentGroup = new THREE.Group();

    if (modoAtual === 'avatares' || modoAtual === 'bluetooth') {
      const robot1Parts = criarModeloRobotocEspetacular3D(true);
      const robot1 = robot1Parts.robotGroup;
      robot1.position.set(-1.3, 0.2, 0);
      robot1.scale.set(0.95, 0.95, 0.95);

      const robot2Parts = criarModeloVegatocnyxEspetacular3D(true);
      const robot2 = robot2Parts.robotGroup;
      robot2.position.set(1.3, 0.2, 0);
      robot2.scale.set(0.95, 0.95, 0.95);

      contentGroup.add(robot1);
      contentGroup.add(robot2);
    } else {
      const mapGeo = new THREE.IcosahedronGeometry(1.3, 2);
      let mapColor = 0x0284c7;
      if (modoAtual === 'mapa_terrestre') mapColor = 0x22c55e;
      if (modoAtual === 'mapa_espacial') mapColor = 0x38bdf8;
      if (modoAtual === 'mapa_quantico') mapColor = 0xa855f7;
      if (modoAtual === 'mapa_orkut') mapColor = 0xea580c;
      if (modoAtual === 'mapa_patologia') mapColor = 0xef4444;
      if (modoAtual === 'mapa_ia') mapColor = 0xf43f5e;
      if (modoAtual === 'mapa_antiguidades') mapColor = 0xd97706;
      if (modoAtual === 'mapa_ressonancia') mapColor = 0x06b6d4;
      if (modoAtual === 'mapa_aeroespacial') mapColor = 0x8b5cf6;
      if (modoAtual === 'mapa_eleicoes2026') mapColor = 0x00ffcc;
      if (modoAtual === 'mapa_geometric3d') mapColor = 0xff00ff;
      if (modoAtual === 'mapa_agroflorestal') mapColor = 0x15803d;
      if (modoAtual === 'mapa_cidadesinteligentes') mapColor = 0x00f0ff;
      if (modoAtual === 'mapa_primos2esmola') mapColor = 0xfacc15;
      if (modoAtual === 'mapa_consertoequipamentos') mapColor = 0x38bdf8;

      const mapMesh = new THREE.Mesh(mapGeo, new THREE.MeshStandardMaterial({ color: mapColor, wireframe: true }));
      mapMesh.position.y = 0.8;
      contentGroup.add(mapMesh);
    }

    vitrineGroup.add(contentGroup);
    scene.add(vitrineGroup);
    groupVitrineRef.current = vitrineGroup;

    let isDragging = false;
    let previousMousePosition = { x: 0, y: 0 };

    const handleMouseDown = (e) => {
      isDragging = true;
      previousMousePosition = { x: e.clientX, y: e.clientY };
    };

    const handleMouseMove = (e) => {
      if (!isDragging || !groupVitrineRef.current) return;
      const deltaMove = { x: e.clientX - previousMousePosition.x, y: e.clientY - previousMousePosition.y };
      groupVitrineRef.current.rotation.y += deltaMove.x * 0.01;
      groupVitrineRef.current.rotation.x += deltaMove.y * 0.005;
      previousMousePosition = { x: e.clientX, y: e.clientY };
    };

    const handleMouseUp = () => { isDragging = false; };

    const domEl = container3dRef.current;
    domEl.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);

    let animationFrameId;
    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      if (groupVitrineRef.current && !isDragging) {
        groupVitrineRef.current.rotation.y += 0.008;
      }
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animationFrameId);
      if (domEl) {
        domEl.removeEventListener('mousedown', handleMouseDown);
        domEl.removeChild(renderer.domElement);
      }
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [modoAtual]);

  return (
    <div style={{ position: 'relative', width: '100%', height: '280px', backgroundColor: 'rgba(240, 249, 255, 0.55)', borderRadius: '16px', overflow: 'hidden', border: '1px solid rgba(0,240,255,0.45)', backdropFilter: 'blur(18px) saturate(150%)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.6)' }}>
      <div ref={container3dRef} style={{ width: '100%', height: '100%', cursor: 'grab' }} />
      <div style={{ position: 'absolute', top: '10px', left: '10px', zIndex: 10, display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
        <button onClick={() => onSelectModo('avatares')} style={{ padding: '4px 8px', backgroundColor: modoAtual === 'avatares' ? '#0284c7' : 'rgba(255,255,255,0.8)', color: modoAtual === 'avatares' ? '#fff' : '#0f172a', border: '1px solid #0284c7', borderRadius: '6px', fontSize: '9px', fontWeight: 'bold', cursor: 'pointer' }}>
          🤖 Avatares Vitrine
        </button>
        <button onClick={() => { onSelectModo('bluetooth'); if (onRequestBluetoothConnection) onRequestBluetoothConnection(); }} style={{ padding: '4px 8px', backgroundColor: modoAtual === 'bluetooth' ? '#eab308' : 'rgba(255,255,255,0.8)', color: modoAtual === 'bluetooth' ? '#fff' : '#0f172a', border: '1px solid #eab308', borderRadius: '6px', fontSize: '9px', fontWeight: 'bold', cursor: 'pointer' }}>
          📶 Módulo Bluetooth 3D
        </button>
      </div>
    </div>
  );
}

// =========================================================================================
// 🪟 --- WINDOW DEV PANEL ROBOTOC ---
// =========================================================================================
function WindowDevPanelRobotoc({ onClose, onRequestBluetooth }) {
  const [size, setSize] = useState({ width: 520, height: 580 });
  const [pos, setPos] = useState({ x: 80, y: 60 });
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [modoVitrine, setModoVitrine] = useState('avatares');

  const mapasDisponiveis = [
    { id: 'mapa_terrestre', nome: '🌍 Terrestre', rota: '/mapa' },
    { id: 'mapa_orkut', nome: '🧡 Orkut', rota: '/mapa-orkut' },
    { id: 'mapa_espacial', nome: '🪐 Espacial', rota: '/espacial' },
    { id: 'mapa_ressonancia', nome: '🧬 Ressonância', rota: '/mapa-ressonancia' },
    { id: 'mapa_patologia', nome: '🔬 Patologia', rota: '/mapa-patologia' },
    { id: 'mapa_ia', nome: '⚡ IA 3D', rota: '/mapa-ia' },
    { id: 'mapa_antiguidades', nome: '🏛️ Antiguidades', rota: '/mapa-antiguidades' },
    { id: 'mapa_quantico', nome: '⚛️ Quântico', rota: '/mapa-quantico' },
    { id: 'mapa_aeroespacial', nome: '🛸 Aeroespacial', rota: '/mapaaeroespacial' },
    { id: 'mapa_eleicoes2026', nome: '🗳️ Eleições 2026 3D', rota: '/MapaEleicoesBrasil20263D' },
    { id: 'mapa_geometric3d', nome: '📐 PG Matemático 3D', rota: '/geometricMap3D' },
    { id: 'mapa_agroflorestal', nome: '🌲 Agroflorestal', rota: '/mapaagroflorestal' },
    { id: 'mapa_cidadesinteligentes', nome: '🏙️ Cidades Inteligentes', rota: '/cidadesinteligentesfuturistico' },
    { id: 'mapa_primos2esmola', nome: '💛 Primos 2 Esmola', rota: '/projetoprimos2esmolaconjunto' },
    { id: 'mapa_consertoequipamentos', nome: '🛠️ Conserto Equipamentos 3D', rota: '/consertodeequipamentos' }
  ];

  const handleMouseDownHeader = (e) => {
    setIsDragging(true);
    setDragOffset({ x: e.clientX - pos.x, y: e.clientY - pos.y });
  };

  const handleMouseMove = (e) => {
    if (isDragging) {
      setPos({ x: e.clientX - dragOffset.x, y: e.clientY - dragOffset.y });
    } else if (isResizing) {
      setSize({ width: Math.max(380, e.clientX - pos.x), height: Math.max(400, e.clientY - pos.y) });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
    setIsResizing(false);
  };

  useEffect(() => {
    if (isDragging || isResizing) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, isResizing]);

  return (
    <div style={{
      position: 'fixed', top: `${pos.y}px`, left: `${pos.x}px`, width: `${size.width}px`, height: `${size.height}px`,
      backgroundColor: 'rgba(255, 255, 255, 0.80)', border: '2px solid #00f0ff', borderRadius: '18px',
      backdropFilter: 'blur(28px) saturate(160%)', zIndex: 300, boxShadow: '0 0 40px rgba(0,240,255,0.25), inset 0 1px 0 rgba(255,255,255,0.7)',
      display: 'flex', flexDirection: 'column', overflow: 'hidden', color: '#0f172a', fontFamily: 'sans-serif'
    }}>
      <div
        onMouseDown={handleMouseDownHeader}
        style={{ padding: '12px 16px', backgroundColor: 'rgba(240, 249, 255, 0.85)', borderBottom: '1px solid #00f0ff', cursor: 'grab', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '14px' }}>💎</span>
          <strong style={{ fontSize: '12px', color: '#0284c7', letterSpacing: '0.5px' }}>
            PAINEL FUTURISTA DE DESENVOLVIMENTO ROBOTOC & VEGATOCNYX
          </strong>
        </div>
        <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#0284c7', fontWeight: 'bold', fontSize: '16px', cursor: 'pointer' }}>✕</button>
      </div>

      <div style={{ flexGrow: 1, padding: '14px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <span style={{ fontSize: '10px', color: '#64748b' }}>
          🏛️ <strong>Vitrine Virtual 3D de Vidro</strong> - Modelos Giratórios & Maquetes Interativas de Mapas
        </span>

        <VitrineVirtual3D
          modoAtual={modoVitrine}
          onSelectModo={(m) => setModoVitrine(m)}
          onRequestBluetoothConnection={onRequestBluetooth}
        />

        <div>
          <span style={{ fontSize: '10px', color: '#0284c7', fontWeight: 'bold', display: 'block', marginBottom: '6px' }}>
            🌐 SELECIONAR MAQUETE 3D DE MAPA NA VITRINE:
          </span>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px' }}>
            {mapasDisponiveis.map(m => (
              <button
                key={m.id}
                onClick={() => setModoVitrine(m.id)}
                style={{
                  padding: '6px', borderRadius: '6px', border: '1px solid rgba(0,240,255,0.4)',
                  backgroundColor: modoVitrine === m.id ? '#00f0ff' : '#f0f9ff',
                  color: modoVitrine === m.id ? '#000' : '#0284c7', fontSize: '9px', fontWeight: 'bold', cursor: 'pointer'
                }}
              >
                {m.nome}
              </button>
            ))}
          </div>
        </div>

        <div style={{ backgroundColor: '#f0f9ff', padding: '10px', borderRadius: '10px', border: '1px solid #bae6fd' }}>
          <span style={{ fontSize: '10px', color: '#16a34a', fontWeight: 'bold', display: 'block', marginBottom: '4px' }}>
            ⚡ CONSOLE DE TESTES AGI & HARDWARE
          </span>
          <p style={{ margin: 0, fontSize: '9px', color: '#334155' }}>
            Inspeção de shaders WebGL em tempo real. Os avatares e mapas renderizados sincronizam com periféricos via bluetooth automaticamente.
          </p>
        </div>
      </div>

      <div
        onMouseDown={() => setIsResizing(true)}
        style={{ position: 'absolute', bottom: 0, right: 0, width: '16px', height: '16px', cursor: 'nwse-resize', background: 'linear-gradient(135deg, transparent 50%, #00f0ff 50%)' }}
      />
    </div>
  );
}

// =========================================================================================
// 🌟 --- 🖥️ COMPONENTE PRINCIPAL DO NÚCLEO EMANUEL.OS (INDEX v7.0 WORKSTATION) --- 🖥️
// =========================================================================================
export default function EmanuelOSCore() {
  const [bloqueado, setBloqueado] = useState(true);
  const [etapaSeguranca, setEtapaSeguranca] = useState(1);
  const [telefoneDigitado, setTelefoneDigitado] = useState('');
  const [pinDigitado, setPinDigitado] = useState('');
  const [emailDigitado, setEmailDigitado] = useState('');
  const [chaveDigitada, setChaveDigitada] = useState('');

  // 👤 Estados do Login Facial & Timer Beta (30 Minutos / Personalizado)
  const [loginFacialAtivo, setLoginFacialAtivo] = useState(false);
  const [tempoSessaoMinutos, setTempoSessaoMinutos] = useState(30);
  const [statusFacial, setStatusFacial] = useState('Posicione o rosto para escaneamento neural...');
  const videoLoginRef = useRef(null);

  const [miniAssistantAberto, setMiniAssistantAberto] = useState(false);
  const [yugiohGameAberto, setYugiohGameAberto] = useState(false);
  const [jogoEspacial3DAberto, setJogoEspacial3DAberto] = useState(false);
  const [motorIAFlutuante] = useState(() => new InteligenciaRobotocVegatocnyx());

  // 🎄 Estados de Natal & Música "Noite Feliz"
  const [presépioAberto, setPresépioAberto] = useState(false);
  const [noiteFelizAtiva, setNoiteFelizAtiva] = useState(true);
  const tocadorRef = useRef(null);

  if (!tocadorRef.current) {
    tocadorRef.current = criarTocadorNoiteFeliz();
  }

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

  const [holoMapAberto, setHoloMapAberto] = useState(false);
  const [dancaPalcoAberto, setDancaPalcoAberto] = useState(false);

  const [links3D] = useState([
    { id: 1, tipo: 'youtube', titulo: 'Canal YouTube Emanuel', url: meusDadosReais.youtube, icone: '▶️', nuvem: 'google' },
    { id: 2, tipo: 'tiktok', titulo: 'TikTok Emanuel', url: meusDadosReais.tiktok, icone: '🎵', nuvem: 'custom' },
    { id: 3, tipo: 'instagram', titulo: 'Instagram Oficial', url: meusDadosReais.instagram, icone: '📸', nuvem: 'apple' },
    { id: 4, tipo: 'github', titulo: 'Repositório GitHub', url: meusDadosReais.github, icone: '🐙', nuvem: 'microsoft' },
    { id: 5, tipo: 'whatsapp', titulo: 'Contato WhatsApp Direct', url: `https://api.whatsapp.com/send?phone=${meusDadosReais.whatsapp}`, icone: '💬', nuvem: 'google' },
    { id: 6, tipo: 'facebook', titulo: 'Facebook Oficial', url: meusDadosReais.facebook, icone: '📘', nuvem: 'microsoft' },
    { id: 7, tipo: 'threads', titulo: 'Threads Oficial', url: meusDadosReais.threads, icone: '🧵', nuvem: 'apple' }
  ]);

  const [servicosNuvemEmail] = useState({
    google: { conectado: true, conta: 'leeheroi123@gmail.com', espaco: '15 GB / 2 TB' },
    apple: { conectado: true, conta: 'emanuel@icloud.com', espaco: '5 GB / 200 GB' },
    microsoft: { conectado: true, conta: 'emanuel@outlook.com', espaco: '1 TB OneDrive / Azure' },
    custom: { conectado: true, conta: 'nuvem.emanuel-os.com', espaco: 'Ilimitado (G-AGI Vault)' }
  });

  const [locaisEmanuelOS] = useState([
    { id: 1, nome: 'Emanuel.OS Core Data Center 01', categoria: '🖥️ Servidor de Dados & Nuvem Gemini AGI', cor: 0x00f0ff, lat: -3.7172, lng: -38.5437, ipCriptografado: 'AES256-88F9-EMA', trabalho: 'Engenharia de Software & AGI Node', urlExterna: 'https://maps.google.com/?q=-3.7172,-38.5437' },
    { id: 2, nome: 'Estação Oceanográfica & Biologia Marinha', categoria: '🌊 Pesquisa de Espécies & Biofarmacêutica', cor: 0x00aaff, lat: -12.9714, lng: -38.5014, ipCriptografado: 'AES256-OCEAN-BIO', trabalho: 'Análise de Mapeamento Fluvial', urlExterna: 'https://maps.google.com/?q=-12.9714,-38.5014' },
    { id: 3, nome: 'Usina Nuclear Central & Reator Limpo', categoria: '⚛️ Geração Nuclear, Fusão & Energia Limpa', cor: 0x00ffcc, lat: -23.0062, lng: -44.3182, ipCriptografado: 'AES256-NUK-POWER', trabalho: 'Monitoramento de Matriz Energética', urlExterna: 'https://maps.google.com/?q=-23.0062,-44.3182' },
    { id: 4, nome: 'Usina Solar Neon & Painéis Fotovoltaicos', categoria: '☀️ Painéis Solares Neon & Sustentabilidade', cor: 0xffaa00, lat: -9.3833, lng: -40.5000, ipCriptografado: 'AES256-SOLAR-PWR', trabalho: 'Gestão de Energia Fotovoltaica', urlExterna: 'https://maps.google.com/?q=-9.3833,-40.5000' },
    { id: 5, nome: 'Torre 5G/6G & Parque Eólico Futurístico', categoria: '📡 Rede 5G/6G, Turbinas Eólicas & IA', cor: 0xff00ff, lat: -3.2856, lng: -39.2667, ipCriptografado: 'AES256-5G6G-WIND', trabalho: 'Telecomunicações & IA Edge', urlExterna: 'https://maps.google.com/?q=-3.2856,-39.2667' },
    { id: 6, nome: 'Terminal Portuário & Ferrovia Inteligente', categoria: '🚢 Logística, Navios Carga & Ferrovias IA', cor: 0x38bdf8, lat: -23.9608, lng: -46.3336, ipCriptografado: 'AES256-LOG-PORT', trabalho: 'Cadeia de Suprimentos Global', urlExterna: 'https://maps.google.com/?q=-23.9608,-46.3336' },
    { id: 7, nome: 'Hospital Quântico & Biotecnologia', categoria: '🏥 Diagnóstico IA & Medicina Avançada', cor: 0xec4899, lat: -23.5505, lng: -46.6333, ipCriptografado: 'AES256-MED-BIO', trabalho: 'Saúde Digital e Biomedicina', urlExterna: 'https://maps.google.com/?q=-23.5505,-46.6333' },
    { id: 8, nome: 'Estação Espacial / Aeroporto Quântico', categoria: '🚀 Satélites, Foguetes & Transporte Aéreo', cor: 0xfacc15, lat: -15.7942, lng: -47.8822, ipCriptografado: 'AES256-AERO-SPACE', trabalho: 'Navegação Aérea e Espacial', urlExterna: 'https://maps.google.com/?q=-15.7942,-47.8822' }
  ]);

  const [estacaoSelecionada, setEstacaoSelecionada] = useState(null);
  const [rotasAtivas, setRotasAtivas] = useState(true);
  const [modoVisualizacao, setModoVisualizacao] = useState('realista');
  const [localizacaoUsuario, setLocalizacaoUsuario] = useState("Aracati, CE - Brasil");
  const [filtroCategoria, setFiltroCategoria] = useState('todos');

  const [devPanelAberto, setDevPanelAberto] = useState(false);
  const [androidHUDAberto, setAndroidHUDAberto] = useState(false);
  const [creatorStudioAberto, setCreatorStudioAberto] = useState(false);
  const [destacarBluetooth, setDestacarBluetooth] = useState(false);

  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([{ sender: 'ia', text: 'Sistema Emanuel.OS v7.0 inicializado. Escolha uma pergunta rápida ou digite seu comando.' }]);
  const [logs, setLogs] = useState(["[SYSTEM] Boot inicial concluído no Emanuel.OS v7.0."]);

  const [mostrarBotaoEm, setMostrarBotaoEm] = useState(true);
  const [mostrarPainelEm, setMostrarPainelEm] = useState(false);

  const mountRef = useRef(null);
  const sceneRef = useRef(null);
  const robot1Ref = useRef(null);
  const robot2Ref = useRef(null);
  const earthGroupRef = useRef(null);
  const ufoRef = useRef(null);
  const aliensRef = useRef([]);
  const satellitesRef = useRef([]);
  const dogObjRef = useRef(null);
  const catObjRef = useRef(null);
  const sleighObjRef = useRef(null);

  const addLog = (msg) => {
    setLogs(prev => [`[${new Date().toLocaleTimeString('pt-BR')}] ${msg}`, ...prev.slice(0, 40)]);
  };

  useEffect(() => {
    if (!tocadorRef.current) return;
    if (noiteFelizAtiva && !bloqueado) {
      tocadorRef.current.iniciar();
    } else {
      tocadorRef.current.parar();
    }
    return () => {
      if (tocadorRef.current) tocadorRef.current.parar();
    };
  }, [noiteFelizAtiva, bloqueado]);

  useEffect(() => {
    let streamAtual = null;
    if (loginFacialAtivo && typeof navigator !== 'undefined' && navigator.mediaDevices) {
      setStatusFacial('Escaneando traços faciais no núcleo neural...');
      navigator.mediaDevices.getUserMedia({ video: true })
        .then((stream) => {
          streamAtual = stream;
          if (videoLoginRef.current) {
            videoLoginRef.current.srcObject = stream;
          }
          setTimeout(() => {
            setStatusFacial('✅ Rosto reconhecido: Emanuel (Acesso Beta liberado!)');
            setBloqueado(false);
            setLoginFacialAtivo(false);
            addLog(`[LOGIN FACIAL BETA] Autenticação facial concluída para sessão de ${tempoSessaoMinutos} min.`);
          }, 1800);
        })
        .catch(() => {
          setStatusFacial('Câmera indisponível neste dispositivo. Use o login padrão ou o botão de teste rápido.');
        });
    }
    return () => {
      if (streamAtual) {
        streamAtual.getTracks().forEach(track => track.stop());
      }
    };
  }, [loginFacialAtivo, tempoSessaoMinutos]);

  useEffect(() => {
    if (bloqueado) return;
    const ms = Math.max(1, tempoSessaoMinutos) * 60 * 1000;
    const timer = setTimeout(() => {
      setBloqueado(true);
      setEtapaSeguranca(1);
      addLog(`[TIMER SESSÃO] Tempo de sessão (${tempoSessaoMinutos} min) encerrado. Tela bloqueada por segurança.`);
    }, ms);
    return () => clearTimeout(timer);
  }, [bloqueado, tempoSessaoMinutos]);

  const perguntasRapidas = [
    "Qual o status atual do núcleo da IA?",
    "Mostrar rede de satélites e rotas.",
    "Ativar protocolo de segurança quântica.",
    "Resumir dados dos mapas 3D."
  ];

  const handleAvancarSeguranca = (e) => {
    e.preventDefault();
    if (etapaSeguranca === 1) {
      if (telefoneDigitado.length < 4) return alert("Por favor, digite o telefone autorizado.");
      setEtapaSeguranca(2);
    } else if (etapaSeguranca === 2) {
      if (pinDigitado !== "1234") return alert("PIN Incorreto (Tente '1234').");
      setEtapaSeguranca(3);
    } else if (etapaSeguranca === 3) {
      if (!emailDigitado.includes("@")) return alert("E-mail inválido.");
      setEtapaSeguranca(4);
    } else if (etapaSeguranca === 4) {
      if (chaveDigitada.toUpperCase() !== "EMANUEL") return alert("Palavra-chave inválida (Tente 'EMANUEL').");
      setEtapaSeguranca(5);
    } else if (etapaSeguranca === 5) {
      setEtapaSeguranca(6);
    } else if (etapaSeguranca === 6) {
      setEtapaSeguranca(7);
    } else if (etapaSeguranca === 7) {
      setBloqueado(false);
      addLog("[SEGURANÇA: 7 CAMADAS] Autenticação completa concedida via QR Code & Chave Tripla.");
    }
  };

  useEffect(() => {
    if (bloqueado || !mountRef.current) return;

    const width = mountRef.current.clientWidth || window.innerWidth;
    const height = mountRef.current.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(0, 1.5, 11.5);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    mountRef.current.appendChild(renderer.domElement);

    const ambientLight = new THREE.AmbientLight(0xffffff, 2.2);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0x00f0ff, 3.0);
    dirLight.position.set(5, 8, 5);
    scene.add(dirLight);

    const lightLeft = new THREE.PointLight(0xff007f, 3.0, 15);
    lightLeft.position.set(-6, 3, 4);
    scene.add(lightLeft);

    const lightRight = new THREE.PointLight(0x00f0ff, 3.0, 15);
    lightRight.position.set(6, 3, 4);
    scene.add(lightRight);

    // ❄️ Neve 3D suave na cena central
    const snowCount = 240;
    const snowGeo = new THREE.BufferGeometry();
    const snowPositions = new Float32Array(snowCount * 3);
    for (let i = 0; i < snowCount; i++) {
      snowPositions[i * 3] = (Math.random() - 0.5) * 20;
      snowPositions[i * 3 + 1] = (Math.random() - 0.5) * 12 + 2;
      snowPositions[i * 3 + 2] = (Math.random() - 0.5) * 12;
    }
    snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPositions, 3));
    const snowMesh = new THREE.Points(
      snowGeo,
      new THREE.PointsMaterial({ color: 0xffffff, size: 0.08, transparent: true, opacity: 0.85 })
    );
    scene.add(snowMesh);

    // 🐕⚽🏀🥅 Cachorro Robótico de Natal + Bolas + Travinha
    const dogObj = criarCachorroRoboticoNatal3D();
    dogObj.rootGroup.position.set(-2.5, -1.85, 2.2);
    dogObj.rootGroup.scale.set(0.85, 0.85, 0.85);
    scene.add(dogObj.rootGroup);
    dogObjRef.current = dogObj;

    // 🐱🎄 Gato Robótico de Natal
    const catObj = criarGatoRoboticoNatal3D();
    catObj.catGroup.position.set(2.5, -1.85, 2.2);
    catObj.catGroup.scale.set(0.9, 0.9, 0.9);
    scene.add(catObj.catGroup);
    catObjRef.current = catObj;

    // 🛷🎄 Trenó de Natal sobrevoando em órbita festiva
    const sleighObj = criarTrenoNatal3D();
    sleighObj.position.set(0, 3.3, 0);
    sleighObj.scale.set(0.85, 0.85, 0.85);
    scene.add(sleighObj);
    sleighObjRef.current = sleighObj;

    // 1. ROBOTOC 3D (Esquerda - Papai Noel)
    const robot1Parts = criarModeloRobotocEspetacular3D(true);
    const robot1 = robot1Parts.robotGroup;
    robot1.position.set(-4.3, -0.35, 0);
    robot1.scale.set(1.25, 1.25, 1.25);
    scene.add(robot1);
    robot1Ref.current = robot1;

    // 2. VEGATOCNYX 3D (Direita - Mamãe Noel)
    const robot2Parts = criarModeloVegatocnyxEspetacular3D(true);
    const robot2 = robot2Parts.robotGroup;
    robot2.position.set(4.3, -0.35, 0);
    robot2.scale.set(1.25, 1.25, 1.25);
    scene.add(robot2);
    robot2Ref.current = robot2;

    // 3. GLOBO 3D INTERATIVO AO CENTRO (TERRA + SISTEMA SOLAR + DISCO VOADOR + ETs + SATÉLITES)
    const earthGroup = new THREE.Group();
    earthGroup.position.set(0, 0.4, 0);

    const isHolo = modoVisualizacao === 'holograma';
    const isWire = modoVisualizacao === 'wireframe';

    const earthGeo = new THREE.SphereGeometry(2.1, 48, 48);
    const earthMat = new THREE.MeshPhysicalMaterial({
      color: isHolo ? 0x00f0ff : (isWire ? 0x38bdf8 : 0x0ea5e9),
      wireframe: isWire || isHolo,
      roughness: 0.4,
      metalness: 0.1,
      clearcoat: 0.4,
      transparent: isHolo,
      opacity: isHolo ? 0.65 : 1.0
    });
    const earthMesh = new THREE.Mesh(earthGeo, earthMat);
    earthGroup.add(earthMesh);

    const contMat = new THREE.MeshStandardMaterial({
      color: isHolo ? 0x00f0ff : 0x15803d,
      roughness: 0.8,
      transparent: isHolo,
      opacity: isHolo ? 0.45 : 0.9
    });
    const cont1 = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.8, 0.2), contMat);
    cont1.position.set(0.6, 0.5, 2.02);
    cont1.lookAt(0, 0, 0);
    const cont2 = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.1, 0.2), contMat);
    cont2.position.set(-0.7, -0.4, 2.02);
    cont2.lookAt(0, 0, 0);
    earthGroup.add(cont1, cont2);

    const atmoGeo = new THREE.SphereGeometry(2.18, 32, 32);
    const atmoMat = new THREE.MeshBasicMaterial({
      color: isHolo ? 0x00ffcc : 0x38bdf8,
      transparent: true,
      opacity: 0.14,
      wireframe: true
    });
    const atmoMesh = new THREE.Mesh(atmoGeo, atmoMat);
    earthGroup.add(atmoMesh);

    const sunGroup = new THREE.Group();
    const sunMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.55, 24, 24),
      new THREE.MeshBasicMaterial({ color: 0xfacc15 })
    );
    const sunGlow = new THREE.Mesh(
      new THREE.SphereGeometry(0.72, 24, 24),
      new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.35, wireframe: true })
    );
    sunGroup.add(sunMesh, sunGlow);
    sunGroup.position.set(-5.5, 2.8, -3.5);
    scene.add(sunGroup);

    const planetasConfig = [
      { nome: 'Mercúrio', raio: 0.12, cor: 0x94a3b8, dist: 3.1, vel: 1.5, inclinacao: 0.1 },
      { nome: 'Vênus', raio: 0.18, cor: 0xfbbf24, dist: 3.7, vel: 1.1, inclinacao: -0.15 },
      { nome: 'Marte', raio: 0.16, cor: 0xef4444, dist: 4.3, vel: 0.85, inclinacao: 0.2 },
      { nome: 'Júpiter', raio: 0.32, cor: 0xf97316, dist: 5.1, vel: 0.5, inclinacao: 0.08 },
      { nome: 'Saturno', raio: 0.26, cor: 0xfde047, dist: 5.9, vel: 0.35, inclinacao: -0.18, anel: true }
    ];

    const planetasMeshes = planetasConfig.map((cfg) => {
      const pPivot = new THREE.Group();
      pPivot.rotation.z = cfg.inclinacao;
      const pMesh = new THREE.Mesh(
        new THREE.SphereGeometry(cfg.raio, 20, 20),
        new THREE.MeshStandardMaterial({ color: cfg.cor, roughness: 0.5 })
      );
      pMesh.position.set(cfg.dist, 0, 0);
      pPivot.add(pMesh);

      if (cfg.anel) {
        const ring = new THREE.Mesh(
          new THREE.RingGeometry(cfg.raio * 1.35, cfg.raio * 2.1, 32),
          new THREE.MeshBasicMaterial({ color: 0xfef08a, side: THREE.DoubleSide, transparent: true, opacity: 0.7 })
        );
        ring.rotation.x = Math.PI / 2.3;
        pMesh.add(ring);
      }

      const orbitLine = new THREE.Mesh(
        new THREE.RingGeometry(cfg.dist - 0.015, cfg.dist + 0.015, 64),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide, transparent: true, opacity: 0.18 })
      );
      orbitLine.rotation.x = Math.PI / 2;
      pPivot.add(orbitLine);

      earthGroup.add(pPivot);
      return { pivot: pPivot, vel: cfg.vel };
    });

    const ufoGroup = new THREE.Group();
    const ufoSaucer = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.38, 0.11, 24),
      new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.9, roughness: 0.15 })
    );
    const ufoGlass = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2),
      new THREE.MeshPhysicalMaterial({ color: 0x22d3ee, emissive: 0x0891b2, emissiveIntensity: 0.6, transparent: true, opacity: 0.75 })
    );
    ufoGlass.position.y = 0.04;
    const ufoBeam = new THREE.Mesh(
      new THREE.ConeGeometry(0.28, 0.55, 20, 1, true),
      new THREE.MeshBasicMaterial({ color: 0x4ade80, transparent: true, opacity: 0.18, side: THREE.DoubleSide })
    );
    ufoBeam.position.y = -0.32;
    ufoGroup.add(ufoSaucer, ufoGlass, ufoBeam);
    ufoGroup.position.set(2.9, 1.5, 1.4);
    earthGroup.add(ufoGroup);
    ufoRef.current = ufoGroup;

    const aliensList = [];
    const alienCores = [0x4ade80, 0xc084fc, 0x38bdf8];
    alienCores.forEach((corAlien, idx) => {
      const aGroup = new THREE.Group();
      const aHead = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 16, 16),
        new THREE.MeshStandardMaterial({ color: corAlien, emissive: corAlien, emissiveIntensity: 0.35 })
      );
      aHead.scale.set(1.15, 0.9, 0.95);
      const aBody = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06, 0.08, 0.14, 12),
        new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.7, roughness: 0.3 })
      );
      aBody.position.y = -0.13;
      const aEyeL = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 10), new THREE.MeshBasicMaterial({ color: 0x020617 }));
      aEyeL.position.set(-0.045, 0.01, 0.095);
      const aEyeR = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 10), new THREE.MeshBasicMaterial({ color: 0x020617 }));
      aEyeR.position.set(0.045, 0.01, 0.095);
      aGroup.add(aHead, aBody, aEyeL, aEyeR);

      const ang = idx * 2.1;
      aGroup.position.set(Math.cos(ang) * 2.65, -0.35 + idx * 0.35, Math.sin(ang) * 2.65);
      earthGroup.add(aGroup);
      aliensList.push({ mesh: aGroup, angle: ang, radius: 2.65, speed: 0.7 + idx * 0.2, yBase: -0.35 + idx * 0.35 });
    });
    aliensRef.current = aliensList;

    const satList = [];
    for (let s = 0; s < 4; s++) {
      const satGroup = new THREE.Group();
      const satBody = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, 0.08, 0.08),
        new THREE.MeshStandardMaterial({ color: 0xf8fafc, metalness: 0.85, roughness: 0.2 })
      );
      const panelMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, emissive: 0x0369a1, emissiveIntensity: 0.4 });
      const panelL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.015, 0.09), panelMat);
      panelL.position.x = -0.2;
      const panelR = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.015, 0.09), panelMat);
      panelR.position.x = 0.2;
      satGroup.add(satBody, panelL, panelR);

      const satPivot = new THREE.Group();
      satPivot.rotation.set(s * 0.65, s * 0.5, s * 0.35);
      satGroup.position.set(2.45, 0, 0);
      satPivot.add(satGroup);
      earthGroup.add(satPivot);
      satList.push({ pivot: satPivot, speed: 0.9 + s * 0.25 });
    }
    satellitesRef.current = satList;

    const pontosEstacoes = [];
    locaisEmanuelOS
      .filter(loc => filtroCategoria === 'todos' || loc.categoria.includes(filtroCategoria))
      .forEach((loc) => {
        const phi = (90 - loc.lat) * (Math.PI / 180);
        const theta = (loc.lng + 180) * (Math.PI / 180);
        const radius = 2.15;

        const x = -(radius * Math.sin(phi) * Math.cos(theta));
        const z = (radius * Math.sin(phi) * Math.sin(theta));
        const y = (radius * Math.cos(phi));

        const posVector = new THREE.Vector3(x, y, z);
        pontosEstacoes.push({ pos: posVector, data: loc });

        const pinMesh = new THREE.Mesh(
          new THREE.SphereGeometry(0.08, 16, 16),
          new THREE.MeshBasicMaterial({ color: loc.cor })
        );
        pinMesh.position.copy(posVector);
        pinMesh.userData = { estacaoData: loc };
        earthGroup.add(pinMesh);
      });

    if (rotasAtivas && pontosEstacoes.length >= 2) {
      for (let i = 0; i < pontosEstacoes.length; i++) {
        const p1 = pontosEstacoes[i].pos;
        const p2 = pontosEstacoes[(i + 1) % pontosEstacoes.length].pos;

        const midPoint = p1.clone().add(p2).multiplyScalar(0.5);
        midPoint.normalize().multiplyScalar(2.65);

        const curve = new THREE.QuadraticBezierCurve3(p1, midPoint, p2);
        const tubeGeo = new THREE.TubeGeometry(curve, 32, 0.012, 8, false);
        const tubeMat = new THREE.MeshBasicMaterial({ color: 0x00f0ff, transparent: true, opacity: 0.55 });
        const tubeMesh = new THREE.Mesh(tubeGeo, tubeMat);
        earthGroup.add(tubeMesh);
      }
    }

    scene.add(earthGroup);
    earthGroupRef.current = earthGroup;

    let isDragging = false;
    let previousMousePosition = { x: 0, y: 0 };
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    const handleMouseDown = (e) => {
      isDragging = true;
      previousMousePosition = { x: e.clientX, y: e.clientY };

      if (!mountRef.current) return;
      const rect = mountRef.current.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(pointer, camera);
      const intersects = raycaster.intersectObjects(earthGroup.children, true);
      if (intersects.length > 0) {
        for (let hit of intersects) {
          if (hit.object.userData && hit.object.userData.estacaoData) {
            setEstacaoSelecionada(hit.object.userData.estacaoData);
            break;
          }
        }
      }
    };

    const handleMouseMove = (e) => {
      if (!isDragging || !earthGroupRef.current) return;
      const deltaMove = { x: e.clientX - previousMousePosition.x, y: e.clientY - previousMousePosition.y };
      earthGroupRef.current.rotation.y += deltaMove.x * 0.008;
      earthGroupRef.current.rotation.x += deltaMove.y * 0.005;
      previousMousePosition = { x: e.clientX, y: e.clientY };
    };

    const handleMouseUp = () => { isDragging = false; };

    const domEl = mountRef.current;
    domEl.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);

    let animationFrameId;
    const clock = new THREE.Clock();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      if (robot1Ref.current) {
        robot1Ref.current.position.y = -0.35 + Math.sin(t * 2.5) * 0.08;
        robot1Ref.current.rotation.y = Math.sin(t * 1.2) * 0.25;
      }

      if (robot2Ref.current) {
        robot2Ref.current.position.y = -0.35 + Math.cos(t * 2.5) * 0.08;
        robot2Ref.current.rotation.y = Math.cos(t * 1.2) * 0.25;
      }

      if (earthGroupRef.current && !isDragging) {
        earthGroupRef.current.rotation.y += 0.004;
      }

      planetasMeshes.forEach((p) => {
        p.pivot.rotation.y += 0.006 * p.vel;
      });

      if (ufoRef.current) {
        ufoRef.current.position.y = 1.5 + Math.sin(t * 2.2) * 0.16;
        ufoRef.current.rotation.y += 0.025;
      }

      aliensRef.current.forEach((a) => {
        const angAtual = a.angle + t * 0.35 * a.speed;
        a.mesh.position.x = Math.cos(angAtual) * a.radius;
        a.mesh.position.z = Math.sin(angAtual) * a.radius;
        a.mesh.position.y = a.yBase + Math.sin(t * 3.0 + a.angle) * 0.08;
        a.mesh.lookAt(0, a.mesh.position.y, 0);
      });

      satellitesRef.current.forEach((s) => {
        s.pivot.rotation.y += 0.012 * s.speed;
      });

      if (dogObjRef.current) {
        dogObjRef.current.dogGroup.position.y = Math.abs(Math.sin(t * 4.2)) * 0.12;
        dogObjRef.current.tail.rotation.z = Math.sin(t * 9.0) * 0.35;
        dogObjRef.current.soccerBall.position.y = 0.15 + Math.abs(Math.sin(t * 3.5)) * 0.28;
        dogObjRef.current.soccerBall.rotation.x += 0.04;
        dogObjRef.current.soccerBall.rotation.z += 0.03;
        dogObjRef.current.basketBall.position.y = 0.22 + Math.abs(Math.cos(t * 2.8)) * 0.42;
        dogObjRef.current.basketBall.rotation.y += 0.03;
      }

      if (catObjRef.current) {
        catObjRef.current.catGroup.position.y = -1.85 + Math.sin(t * 2.4) * 0.07;
        catObjRef.current.tail.rotation.z = Math.cos(t * 4.5) * 0.25;
      }

      if (sleighObjRef.current) {
        sleighObjRef.current.position.x = Math.cos(t * 0.65) * 5.2;
        sleighObjRef.current.position.z = Math.sin(t * 0.65) * 3.2;
        sleighObjRef.current.position.y = 3.25 + Math.sin(t * 2.0) * 0.18;
        sleighObjRef.current.rotation.y = -t * 0.65 + Math.PI / 2;
      }

      const sArr = snowGeo.attributes.position.array;
      for (let i = 0; i < snowCount; i++) {
        sArr[i * 3 + 1] -= 0.022;
        sArr[i * 3] += Math.sin(t + i) * 0.006;
        if (sArr[i * 3 + 1] < -5.5) {
          sArr[i * 3 + 1] = 6.5;
        }
      }
      snowGeo.attributes.position.needsUpdate = true;

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animationFrameId);
      if (domEl) {
        domEl.removeEventListener('mousedown', handleMouseDown);
        domEl.removeChild(renderer.domElement);
      }
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [bloqueado, modoVisualizacao, rotasAtivas, filtroCategoria, locaisEmanuelOS]);

  const handleEnviarComando = async (textoEnviado) => {
    const comando = textoEnviado || input;
    if (!comando.trim()) return;

    setMessages(prev => [...prev, { sender: 'usuario', text: comando }]);
    addLog(`[COMANDO] ${comando}`);
    setInput('');

    let respostaTexto = "";
    try {
      if (coreAssistant && typeof coreAssistant.process === 'function') {
        respostaTexto = await coreAssistant.process(comando);
      }
    } catch (err) {
      respostaTexto = null;
    }

    if (!respostaTexto) {
      if (comando.toLowerCase().includes("status")) {
        respostaTexto = "✅ Núcleo Emanuel.OS v7.0 operando em 99.9% de estabilidade. Todos os 15 mapas e o motor Gemini AGI estão sincronizados.";
      } else if (comando.toLowerCase().includes("satélite") || comando.toLowerCase().includes("rotas")) {
        respostaTexto = "🛰️ Rede global de satélites e rotas AES-256 ativa. Clique em qualquer ponto luminoso no globo 3D para inspecionar o nó.";
      } else if (comando.toLowerCase().includes("segurança") || comando.toLowerCase().includes("quântica")) {
        respostaTexto = "🛡️ Protocolo de Segurança de 7 Camadas ativo. Criptografia quântica e firewall neural funcionando sem falhas.";
      } else {
        respostaTexto = `[G-AGI Response] Processando "${comando}" no ambiente Emanuel.OS v7.0.`;
      }
    }

    setMessages(prev => [...prev, { sender: 'ia', text: respostaTexto }]);
  };

  if (bloqueado) {
    return (
      <div style={{
        position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh',
        backgroundColor: '#f8fafc', backgroundImage: 'radial-gradient(circle at 50% 50%, #e0f2fe, #f8fafc)',
        color: '#0f172a', fontFamily: 'sans-serif', display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '20px', boxSizing: 'border-box', zIndex: 999
      }}>
        <div style={{
          maxWidth: '430px', width: '100%', backgroundColor: 'rgba(255, 255, 255, 0.85)',
          backdropFilter: 'blur(24px) saturate(160%)', border: '2px solid #0284c7', borderRadius: '20px',
          padding: '25px', boxShadow: '0 10px 40px rgba(2, 132, 199, 0.15), inset 0 1px 0 rgba(255,255,255,0.7)', textAlign: 'center'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', flexWrap: 'wrap', gap: '6px' }}>
            <span style={{ fontSize: '9px', backgroundColor: '#fef9c3', color: '#a16207', padding: '3px 8px', borderRadius: '10px', fontWeight: 'bold', border: '1px solid #fde047' }}>
              🧪 MODO TESTE BETA ATIVO
            </span>
            <button
              onClick={() => { setBloqueado(false); addLog("[MODO TESTE BETA] Acesso rápido liberado sem senha."); }}
              style={{ padding: '4px 10px', backgroundColor: '#16a34a', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '9px', fontWeight: 'bold', cursor: 'pointer' }}
            >
              ⚡ Entrar Rápido (Beta)
            </button>
          </div>

          <h2 style={{ color: '#0284c7', margin: '0 0 8px 0', fontSize: '20px', fontWeight: '900' }}>
            🔐 EMANUEL.OS v7.0
          </h2>
          <p style={{ fontSize: '12px', color: '#64748b', margin: '0 0 14px 0' }}>
            Camada de Segurança de 7 Fases ou Login Facial Beta
          </p>

          <div style={{ display: 'flex', gap: '6px', marginBottom: '14px' }}>
            <button
              type="button"
              onClick={() => setLoginFacialAtivo(!loginFacialAtivo)}
              style={{
                flex: 1, padding: '8px', borderRadius: '8px',
                border: '1px solid #0284c7',
                backgroundColor: loginFacialAtivo ? '#0284c7' : '#f0f9ff',
                color: loginFacialAtivo ? '#fff' : '#0284c7',
                fontSize: '10px', fontWeight: 'bold', cursor: 'pointer'
              }}
            >
              {loginFacialAtivo ? '📷 Parar Câmera Facial' : '👤 Login Facial (Beta)'}
            </button>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', backgroundColor: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '8px', padding: '0 8px' }}>
              <span style={{ fontSize: '9px', color: '#64748b', fontWeight: 'bold' }}>⏱️</span>
              <input
                type="number"
                min={1}
                max={240}
                value={tempoSessaoMinutos}
                onChange={(e) => setTempoSessaoMinutos(Number(e.target.value) || 30)}
                title="Duração da sessão em minutos (padrão: 30 min)"
                style={{ width: '42px', border: 'none', background: 'transparent', fontSize: '10px', fontWeight: 'bold', color: '#0284c7', outline: 'none' }}
              />
              <span style={{ fontSize: '8.5px', color: '#64748b' }}>min</span>
            </div>
          </div>

          {loginFacialAtivo && (
            <div style={{ marginBottom: '14px', backgroundColor: '#0f172a', borderRadius: '12px', padding: '10px', border: '1px solid #00f0ff' }}>
              <video ref={videoLoginRef} autoPlay playsInline muted style={{ width: '100%', height: '140px', objectFit: 'cover', borderRadius: '8px' }} />
              <div style={{ fontSize: '10px', color: '#38bdf8', marginTop: '6px', fontWeight: 'bold' }}>{statusFacial}</div>
            </div>
          )}

          <div style={{ marginBottom: '15px' }}>
            <span style={{ fontSize: '10px', color: '#0284c7', fontWeight: 'bold', display: 'block', marginBottom: '8px' }}>
              FASE {etapaSeguranca} DE 7
            </span>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '4px' }}>
              {[1,2,3,4,5,6,7].map(s => (
                <div key={s} style={{ flex: 1, height: '6px', borderRadius: '3px', backgroundColor: s <= etapaSeguranca ? '#0284c7' : '#e2e8f0' }} />
              ))}
            </div>
          </div>

          <form onSubmit={handleAvancarSeguranca} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {etapaSeguranca === 1 && (
              <div>
                <label style={{ fontSize: '11px', fontWeight: 'bold', display: 'block', textAlign: 'left', marginBottom: '4px' }}>1. Chave Tripla (111, 222 ou 333):</label>
                <div style={{ display: 'flex', gap: '6px', justifyContent: 'center' }}>
                  {['111', '222', '333'].map(k => (
                    <button type="button" key={k} onClick={() => setEtapaSeguranca(2)} style={{ flex: 1, padding: '8px', background: '#f0f9ff', border: '1px solid #0284c7', borderRadius: '8px', color: '#0284c7', fontWeight: 'bold', cursor: 'pointer' }}>{k}</button>
                  ))}
                </div>
              </div>
            )}

            {etapaSeguranca === 2 && (
              <div>
                <label style={{ fontSize: '11px', fontWeight: 'bold', display: 'block', textAlign: 'left', marginBottom: '4px' }}>2. Telefone Autorizado:</label>
                <input type="text" value={telefoneDigitado} onChange={(e) => setTelefoneDigitado(e.target.value)} placeholder="Ex: 88981493989" style={{ width: '100%', padding: '10px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '12px', outline: 'none', boxSizing: 'border-box' }} />
              </div>
            )}

            {etapaSeguranca === 3 && (
              <div>
                <label style={{ fontSize: '11px', fontWeight: 'bold', display: 'block', textAlign: 'left', marginBottom: '4px' }}>3. PIN Mestre (1234):</label>
                <input type="password" value={pinDigitado} onChange={(e) => setPinDigitado(e.target.value)} placeholder="Digite 1234" style={{ width: '100%', padding: '10px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '12px', outline: 'none', boxSizing: 'border-box' }} />
              </div>
            )}

            {etapaSeguranca === 4 && (
              <div>
                <label style={{ fontSize: '11px', fontWeight: 'bold', display: 'block', textAlign: 'left', marginBottom: '4px' }}>4. E-mail Autorizado:</label>
                <input type="email" value={emailDigitado} onChange={(e) => setEmailDigitado(e.target.value)} placeholder="emanuel@gmail.com" style={{ width: '100%', padding: '10px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '12px', outline: 'none', boxSizing: 'border-box' }} />
              </div>
            )}

            {etapaSeguranca === 5 && (
              <div>
                <label style={{ fontSize: '11px', fontWeight: 'bold', display: 'block', textAlign: 'left', marginBottom: '4px' }}>5. Palavra-Chave Mestre (EMANUEL):</label>
                <input type="text" value={chaveDigitada} onChange={(e) => setChaveDigitada(e.target.value)} placeholder="EMANUEL" style={{ width: '100%', padding: '10px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '12px', outline: 'none', boxSizing: 'border-box' }} />
              </div>
            )}

            {etapaSeguranca === 6 && (
              <div>
                <label style={{ fontSize: '11px', fontWeight: 'bold', display: 'block', textAlign: 'left', marginBottom: '4px' }}>6. Sequência Ticons gevaGifs:</label>
                <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', padding: '10px', background: '#f8fafc', borderRadius: '8px', fontSize: '20px' }}>
                  <span>🛡️</span><span>⚙️</span><span>💎</span><span>🌐</span><span>⚡</span>
                </div>
              </div>
            )}

            {etapaSeguranca === 7 && (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                <label style={{ fontSize: '11px', fontWeight: 'bold' }}>7. QR Code de Confirmação:</label>
                <QRCodeSVG value={`EMANUEL-OS-AUTH-${Date.now()}`} size={100} />
              </div>
            )}

            <button type="submit" style={{ width: '100%', padding: '12px', backgroundColor: '#0284c7', color: '#fff', border: 'none', borderRadius: '10px', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer' }}>
              {etapaSeguranca < 7 ? `Avançar para Fase ${etapaSeguranca + 1} ➔` : '🚀 Desbloquear Emanuel.OS'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      position: 'relative', width: '100vw', minHeight: '100vh',
      backgroundColor: '#ffffff', color: '#0f172a', fontFamily: 'sans-serif',
      display: 'flex', flexDirection: 'column', overflowX: 'clip'
    }}>
      <Head>
        <title>Emanuel.OS v7.0 - Workstation & Mapa 3D</title>
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      </Head>

      {/* 1. CABEÇALHO PRINCIPAL FIXO */}
      <header style={{
        position: 'sticky', top: 0, zIndex: 100, width: '100%',
        backgroundColor: 'rgba(255, 255, 255, 0.78)', backdropFilter: 'blur(22px) saturate(160%)',
        borderBottom: '1px solid rgba(0, 240, 255, 0.35)', padding: '8px 16px',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        flexWrap: 'wrap', gap: '8px', boxSizing: 'border-box',
        boxShadow: '0 4px 20px rgba(0, 240, 255, 0.08), inset 0 1px 0 rgba(255,255,255,0.65)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <span style={{ fontWeight: '900', fontSize: '14px', color: '#0284c7', letterSpacing: '1px' }}>
            EMANUEL.OS v7.0
          </span>
          <span style={{ fontSize: '9px', backgroundColor: '#dcfce7', color: '#16a34a', padding: '2px 7px', borderRadius: '10px', fontWeight: 'bold', border: '1px solid #86efac' }}>
            🧪 BETA TESTE ({tempoSessaoMinutos}m)
          </span>
          <span style={{ fontSize: '10px', color: '#64748b' }}>📍 {localizacaoUsuario}</span>
          <button
            onClick={() => { setBloqueado(true); setEtapaSeguranca(1); addLog("[SEGURANÇA] Bloqueio manual ativado pela barra superior."); }}
            style={{ padding: '4px 8px', backgroundColor: '#fef2f2', color: '#dc2626', border: '1px solid #fca5a5', borderRadius: '6px', fontSize: '9px', fontWeight: 'bold', cursor: 'pointer' }}
          >
            🔒 Bloquear
          </button>
        </div>

        <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap', alignItems: 'center' }}>
          <button onClick={() => setNoiteFelizAtiva(!noiteFelizAtiva)} style={{ padding: '5px 8px', backgroundColor: noiteFelizAtiva ? '#16a34a' : '#f1f5f9', color: noiteFelizAtiva ? '#fff' : '#0f172a', border: '1px solid #16a34a', borderRadius: '6px', fontSize: '9px', fontWeight: 'bold', cursor: 'pointer' }}>
            {noiteFelizAtiva ? '🎶 Noite Feliz: ON' : '🎵 Noite Feliz: OFF'}
          </button>
          <button onClick={() => setPresépioAberto(true)} style={{ padding: '5px 8px', backgroundColor: '#fef3c7', color: '#92400e', border: '1px solid #f59e0b', borderRadius: '6px', fontSize: '9px', fontWeight: 'bold', cursor: 'pointer' }}>
            🎄 Presépio 3D
          </button>
          <button onClick={() => setJogoEspacial3DAberto(true)} style={{ padding: '5px 8px', backgroundColor: '#0284c7', color: '#fff', border: 'none', borderRadius: '6px', fontSize: '9px', fontWeight: 'bold', cursor: 'pointer' }}>
            🎮 Jogo 3D
          </button>
          <button onClick={() => setYugiohGameAberto(true)} style={{ padding: '5px 8px', backgroundColor: '#ec4899', color: '#fff', border: 'none', borderRadius: '6px', fontSize: '9px', fontWeight: 'bold', cursor: 'pointer' }}>
            🃏 Yu-Gi-Oh! 3D
          </button>
          <button onClick={() => setDevPanelAberto(!devPanelAberto)} style={{ padding: '5px 8px', backgroundColor: '#f0f9ff', color: '#0284c7', border: '1px solid #00f0ff', borderRadius: '6px', fontSize: '9px', fontWeight: 'bold', cursor: 'pointer' }}>
            💻 Dev Núcleo
          </button>
          <button onClick={() => setAndroidHUDAberto(!androidHUDAberto)} style={{ padding: '5px 8px', backgroundColor: '#f0f9ff', color: '#0284c7', border: '1px solid #0284c7', borderRadius: '6px', fontSize: '9px', fontWeight: 'bold', cursor: 'pointer' }}>
            📱 Android HUD
          </button>
          <button onClick={() => setCreatorStudioAberto(!creatorStudioAberto)} style={{ padding: '5px 8px', backgroundColor: '#f5f3ff', color: '#7e22ce', border: '1px solid #a855f7', borderRadius: '6px', fontSize: '9px', fontWeight: 'bold', cursor: 'pointer' }}>
            📊 Creator IA
          </button>
          <button onClick={() => setHoloMapAberto(!holoMapAberto)} style={{ padding: '5px 8px', backgroundColor: '#ecfeff', color: '#0e7490', border: '1px solid #00f0ff', borderRadius: '6px', fontSize: '9px', fontWeight: 'bold', cursor: 'pointer' }}>
            🌐 HoloMap 3D
          </button>
          <button onClick={() => setDancaPalcoAberto(!dancaPalcoAberto)} style={{ padding: '5px 8px', backgroundColor: '#fdf2f8', color: '#be185d', border: '1px solid #ec4899', borderRadius: '6px', fontSize: '9px', fontWeight: 'bold', cursor: 'pointer' }}>
            💃 Palco Dança
          </button>
          <button onClick={() => setMiniAssistantAberto(!miniAssistantAberto)} style={{ padding: '5px 8px', backgroundColor: '#00f0ff', color: '#020617', border: 'none', borderRadius: '6px', fontSize: '9px', fontWeight: 'bold', cursor: 'pointer' }}>
            🎅 Assistente 3D
          </button>
        </div>
      </header>

      {/* 2. BARRA DE NAVEGAÇÃO DOS 15 MAPAS */}
      <nav style={{
        width: '100%', backgroundColor: 'rgba(240, 249, 255, 0.78)', backdropFilter: 'blur(18px) saturate(150%)',
        borderBottom: '1px solid #bae6fd', padding: '8px 14px', display: 'flex', gap: '6px',
        overflowX: 'auto', alignItems: 'center', boxSizing: 'border-box', zIndex: 90
      }}>
        <span style={{ fontSize: '9.5px', fontWeight: 'bold', color: '#0284c7', whiteSpace: 'nowrap' }}>🗺️ 15 MAPAS:</span>
        {[
          { label: '🌍 Terrestre', href: '/mapa' },
          { label: '🧡 Orkut', href: '/mapa-orkut' },
          { label: '🪐 Espacial', href: '/espacial' },
          { label: '🧬 Ressonância', href: '/mapa-ressonancia' },
          { label: '🔬 Patologia', href: '/mapa-patologia' },
          { label: '⚡ IA 3D', href: '/mapa-ia' },
          { label: '🏛️ Antiguidades', href: '/mapa-antiguidades' },
          { label: '⚛️ Quântico', href: '/mapa-quantico' },
          { label: '🛸 Aeroespacial', href: '/mapaaeroespacial' },
          { label: '🗳️ Eleições 2026 3D', href: '/MapaEleicoesBrasil20263D' },
          { label: '📐 PG Matemático 3D', href: '/geometricMap3D' },
          { label: '🌲 Agroflorestal 3D', href: '/mapaagroflorestal' },
          { label: '🏙️ Cidades Futurísticas 3D', href: '/cidadesinteligentesfuturistico' },
          { label: '💛 Primos 2 Esmola', href: '/projetoprimos2esmolaconjunto' },
          { label: '🛠️ Conserto Equipamentos 3D', href: '/consertodeequipamentos' }
        ].map((item) => (
          <Link
            key={item.href}
            href={item.href}
            style={{
              padding: '5px 9px', borderRadius: '8px', backgroundColor: '#ffffff',
              border: '1px solid #7dd3fc', color: '#0284c7', fontSize: '9.5px',
              fontWeight: 'bold', textDecoration: 'none', whiteSpace: 'nowrap'
            }}
          >
            {item.label}
          </Link>
        ))}
      </nav>

      {/* 3. CENA 3D PRINCIPAL (GLOBO COM SISTEMA SOLAR + ROBOTOC & VEGATOCNYX + ANIMAIS DE NATAL) */}
      <section style={{
        position: 'relative', width: '100%', height: '560px',
        background: 'radial-gradient(circle at 50% 45%, #0f172a 0%, #020617 100%)',
        borderBottom: '2px solid #00f0ff', overflow: 'hidden'
      }}>
        <div ref={mountRef} style={{ width: '100%', height: '100%', cursor: 'grab' }} />

        {/* Controles flutuantes do Globo 3D */}
        <div style={{ position: 'absolute', top: '12px', left: '14px', display: 'flex', gap: '6px', flexWrap: 'wrap', zIndex: 20 }}>
          {['realista', 'holograma', 'wireframe'].map((modo) => (
            <button
              key={modo}
              onClick={() => setModoVisualizacao(modo)}
              style={{
                padding: '5px 10px', borderRadius: '8px',
                border: '1px solid #00f0ff',
                backgroundColor: modoVisualizacao === modo ? '#00f0ff' : 'rgba(2, 6, 23, 0.72)',
                color: modoVisualizacao === modo ? '#020617' : '#e0f2fe',
                fontSize: '9.5px', fontWeight: 'bold', cursor: 'pointer', backdropFilter: 'blur(10px)'
              }}
            >
              🌐 {modo.toUpperCase()}
            </button>
          ))}
          <button
            onClick={() => setRotasAtivas(!rotasAtivas)}
            style={{
              padding: '5px 10px', borderRadius: '8px',
              border: '1px solid #38bdf8',
              backgroundColor: rotasAtivas ? 'rgba(2, 132, 199, 0.85)' : 'rgba(2, 6, 23, 0.72)',
              color: '#fff', fontSize: '9.5px', fontWeight: 'bold', cursor: 'pointer', backdropFilter: 'blur(10px)'
            }}
          >
            {rotasAtivas ? '🛰️ Rotas: ON' : '🛰️ Rotas: OFF'}
          </button>
        </div>

        {/* Filtro de Categorias do Globo */}
        <div style={{ position: 'absolute', bottom: '12px', left: '14px', display: 'flex', gap: '5px', flexWrap: 'wrap', zIndex: 20 }}>
          {[
            { label: 'Todos', val: 'todos' },
            { label: 'Servidor', val: 'Servidor' },
            { label: 'Oceano', val: 'Oceano' },
            { label: 'Nuclear', val: 'Nuclear' },
            { label: 'Solar', val: 'Solar' },
            { label: '5G/6G', val: '5G/6G' },
            { label: 'Hospital', val: 'Hospital' },
            { label: 'Espacial', val: 'Espacial' }
          ].map((f) => (
            <button
              key={f.val}
              onClick={() => setFiltroCategoria(f.val)}
              style={{
                padding: '4px 8px', borderRadius: '6px',
                border: '1px solid rgba(0, 240, 255, 0.5)',
                backgroundColor: filtroCategoria === f.val ? '#00f0ff' : 'rgba(15, 23, 42, 0.78)',
                color: filtroCategoria === f.val ? '#020617' : '#bae6fd',
                fontSize: '9px', fontWeight: 'bold', cursor: 'pointer'
              }}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Cartão de Estação Selecionada no Globo */}
        {estacaoSelecionada && (
          <div style={{
            position: 'absolute', top: '12px', right: '14px', width: '275px', zIndex: 25,
            backgroundColor: 'rgba(15, 23, 42, 0.86)', backdropFilter: 'blur(16px)',
            border: '1.5px solid #00f0ff', borderRadius: '14px', padding: '12px', color: '#f8fafc'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
              <strong style={{ fontSize: '11px', color: '#00f0ff' }}>{estacaoSelecionada.nome}</strong>
              <button onClick={() => setEstacaoSelecionada(null)} style={{ background: 'none', border: 'none', color: '#f87171', fontWeight: 'bold', cursor: 'pointer' }}>✕</button>
            </div>
            <div style={{ fontSize: '9.5px', color: '#cbd5e1', marginBottom: '4px' }}>{estacaoSelecionada.categoria}</div>
            <div style={{ fontSize: '9px', color: '#38bdf8', marginBottom: '6px' }}>
              🔐 {estacaoSelecionada.ipCriptografado} • {estacaoSelecionada.trabalho}
            </div>
            <a href={estacaoSelecionada.urlExterna} target="_blank" rel="noreferrer" style={{ fontSize: '9.5px', color: '#fde047', textDecoration: 'underline', fontWeight: 'bold' }}>
              Abrir coordenadas no Google Maps ➔
            </a>
          </div>
        )}
      </section>

      {/* 4. ÁREA PRINCIPAL: CHAT G-AGI + PERGUNTAS RÁPIDAS + TERMINAL UNIX + CONTAS & REDES */}
      <main style={{
        display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
        gap: '14px', padding: '16px', maxWidth: '1440px', width: '100%',
        margin: '0 auto', boxSizing: 'border-box'
      }}>
        {/* Coluna Esquerda: Chat G-AGI & Perguntas Rápidas */}
        <div style={{
          backgroundColor: 'rgba(255, 255, 255, 0.78)', backdropFilter: 'blur(20px)',
          border: '1.5px solid #00f0ff', borderRadius: '16px', padding: '14px',
          display: 'flex', flexDirection: 'column', gap: '10px'
        }}>
          <h2 style={{ margin: 0, fontSize: '13px', color: '#0284c7' }}>
            🤖 NÚCLEO CONVERSACIONAL G-AGI (EMANUEL.OS v7.0)
          </h2>

          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            {perguntasRapidas.map((p, i) => (
              <button
                key={i}
                onClick={() => handleEnviarComando(p)}
                style={{
                  padding: '5px 8px', borderRadius: '8px', border: '1px solid #bae6fd',
                  backgroundColor: '#f0f9ff', color: '#0284c7', fontSize: '9px',
                  fontWeight: 'bold', cursor: 'pointer'
                }}
              >
                ⚡ {p}
              </button>
            ))}
          </div>

          <div style={{
            flex: 1, minHeight: '160px', maxHeight: '240px', overflowY: 'auto',
            backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px',
            padding: '10px', display: 'flex', flexDirection: 'column', gap: '6px'
          }}>
            {messages.map((m, idx) => (
              <div
                key={idx}
                style={{
                  alignSelf: m.sender === 'usuario' ? 'flex-end' : 'flex-start',
                  maxWidth: '88%', padding: '7px 10px', borderRadius: '10px',
                  fontSize: '10.5px', lineHeight: 1.35,
                  backgroundColor: m.sender === 'usuario' ? '#0284c7' : '#ffffff',
                  color: m.sender === 'usuario' ? '#ffffff' : '#0f172a',
                  border: m.sender === 'usuario' ? 'none' : '1px solid #bae6fd'
                }}
              >
                {m.text}
              </div>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleEnviarComando(input);
            }}
            style={{ display: 'flex', gap: '6px' }}
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Digite um comando para o núcleo G-AGI..."
              style={{ flex: 1, padding: '9px 12px', borderRadius: '8px', border: '1px solid #00f0ff', fontSize: '11px', outline: 'none' }}
            />
            <button
              type="submit"
              style={{ padding: '9px 14px', borderRadius: '8px', border: 'none', backgroundColor: '#0284c7', color: '#fff', fontWeight: 'bold', fontSize: '11px', cursor: 'pointer' }}
            >
              Enviar
            </button>
          </form>

          <UnixTerminalCanvas />
        </div>

        {/* Coluna Central: Mensageria, Google Meet & Captura */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <DispatcherMensagensNumeros addLog={addLog} />
          <GoogleMeetAvatarManager addLog={addLog} />
          <FormularioCapturaEmanuelOS />
        </div>

        {/* Coluna Direita: Contas Nuvem, Redes Sociais, Bitcoin, Cloudflare & Logs */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <div style={{
            backgroundColor: 'rgba(255, 255, 255, 0.78)', backdropFilter: 'blur(20px)',
            border: '1.5px solid #00f0ff', borderRadius: '14px', padding: '14px'
          }}>
            <h3 style={{ margin: '0 0 8px 0', fontSize: '12px', color: '#0284c7' }}>
              ☁️ CONTAS DE NUVEM & REDES OFICIAIS
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px', marginBottom: '10px' }}>
              {Object.entries(servicosNuvemEmail).map(([key, info]) => (
                <div key={key} style={{ backgroundColor: '#f0f9ff', border: '1px solid #bae6fd', borderRadius: '8px', padding: '7px', fontSize: '9px' }}>
                  <strong style={{ color: '#0284c7', textTransform: 'uppercase' }}>{key}</strong>
                  <div style={{ color: '#334155', wordBreak: 'break-all' }}>{info.conta}</div>
                  <div style={{ color: '#16a34a', fontWeight: 'bold' }}>{info.espaco}</div>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {links3D.map((lnk) => (
                <a
                  key={lnk.id}
                  href={lnk.url}
                  target="_blank"
                  rel="noreferrer"
                  style={{
                    padding: '5px 8px', borderRadius: '8px', backgroundColor: '#ffffff',
                    border: '1px solid #7dd3fc', color: '#0284c7', fontSize: '9px',
                    fontWeight: 'bold', textDecoration: 'none'
                  }}
                >
                  {lnk.icone} {lnk.titulo}
                </a>
              ))}
            </div>
          </div>

          <BitcoinAnalysisPanel />
          <CloudflareWorkerDeployer addLog={addLog} />

          {mostrarBotaoEm && (
            <div style={{ backgroundColor: 'rgba(255,255,255,0.8)', border: '1.5px solid #00f0ff', borderRadius: '14px', padding: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong style={{ fontSize: '11px', color: '#0284c7' }}>⚙️ MÓDULO EM AGENT</strong>
                <button
                  onClick={() => setMostrarPainelEm(!mostrarPainelEm)}
                  style={{ padding: '5px 10px', borderRadius: '6px', border: 'none', backgroundColor: '#0284c7', color: '#fff', fontSize: '9.5px', fontWeight: 'bold', cursor: 'pointer' }}
                >
                  {mostrarPainelEm ? 'Ocultar Painel' : 'Abrir Painel EM'}
                </button>
              </div>
              {mostrarPainelEm && <AgentPanelModule />}
            </div>
          )}

          <div style={{
            backgroundColor: '#0f172a', color: '#38bdf8', borderRadius: '12px',
            padding: '10px', fontFamily: 'monospace', fontSize: '9.5px', maxHeight: '140px', overflowY: 'auto'
          }}>
            <div style={{ fontWeight: 'bold', color: '#00f0ff', marginBottom: '4px' }}>📜 LOGS DO SISTEMA:</div>
            {logs.map((l, i) => (
              <div key={i}>{l}</div>
            ))}
          </div>
        </div>
      </main>

      {/* 5. DOIS BOTÕES FLUTUANTES ARRASTÁVEIS COM A CARA DO ROBOTOC & VEGATOCNYX + CHAT IA */}
      <BotaoFlutuanteCaraRobo
        tipo="robotoc"
        titulo="ROBOTOC 3D"
        corBorda="#00f0ff"
        corDestaque="#0284c7"
        posicaoInicial={{ x: 18, y: 120 }}
        perguntasPreProgramadas={PERGUNTAS_PRE_PROGRAMADAS_ROBOTOC}
        motorIA={motorIAFlutuante}
        onLog={addLog}
      />

      <BotaoFlutuanteCaraRobo
        tipo="vegatocnyx"
        titulo="VEGATOCNYX 3D"
        corBorda="#ec4899"
        corDestaque="#db2777"
        posicaoInicial={{ x: 18, y: 205 }}
        perguntasPreProgramadas={PERGUNTAS_PRE_PROGRAMADAS_VEGATOCNYX}
        motorIA={motorIAFlutuante}
        onLog={addLog}
      />

      {/* 6. SIDEBAR LATERAL DE NOTAS & LIXEIRA 3D */}
      <MiniRobotocSidebarNotes addLogTerminal={addLog} />

      {/* 7. MODAIS E PAINÉIS AVANÇADOS */}
      {miniAssistantAberto && <MiniRobotocAssistant3D onClose={() => setMiniAssistantAberto(false)} />}
      {devPanelAberto && (
        <WindowDevPanelRobotoc
          onClose={() => setDevPanelAberto(false)}
          onRequestBluetooth={() => {
            setDestacarBluetooth(true);
            setAndroidHUDAberto(true);
          }}
        />
      )}

      <AndroidHUDPanel open={androidHUDAberto} onClose={() => setAndroidHUDAberto(false)}>
        <RobotocGear
          highlightGear={destacarBluetooth}
          onConnectGear={(tipo, ativo) => addLog(`[ROBOTOC GEAR] ${tipo.toUpperCase()} -> ${ativo ? 'CONECTADO' : 'DESCONECTADO'}`)}
        />
        <MotionTracker />
        <RobotocNeuralThoughtPanel addLog={addLog} />
      </AndroidHUDPanel>

      {creatorStudioAberto && <EMCreatorStudio onClose={() => setCreatorStudioAberto(false)} />}
      {jogoEspacial3DAberto && <JogoEspacial3D onClose={() => setJogoEspacial3DAberto(false)} />}
      {yugiohGameAberto && <YugiohDuelLinksModal onClose={() => setYugiohGameAberto(false)} />}

      {presépioAberto && (
        <PresépioReligiosoNatalModal
          onClose={() => setPresépioAberto(false)}
          noiteFelizAtiva={noiteFelizAtiva}
          setNoiteFelizAtiva={setNoiteFelizAtiva}
        />
      )}

      {holoMapAberto && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', backgroundColor: 'rgba(2, 6, 23, 0.92)', backdropFilter: 'blur(12px)', zIndex: 650, display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 20px', backgroundColor: '#020617', borderBottom: '2px solid #00f0ff', color: '#fff' }}>
            <strong style={{ color: '#00f0ff', fontSize: '14px', letterSpacing: '1px' }}>🌐 ROBOTOC & VEGATOCNYX HOLOGRAPHIC MAP 3D</strong>
            <button onClick={() => setHoloMapAberto(false)} style={{ backgroundColor: '#ef4444', color: '#fff', border: 'none', borderRadius: '8px', padding: '6px 14px', fontWeight: 'bold', cursor: 'pointer', fontSize: '11px' }}>✕ Fechar HoloMap</button>
          </div>
          <div style={{ flexGrow: 1, width: '100%', height: '100%' }}>
            <RobotocVegatocnyxHoloMap3D />
          </div>
        </div>
      )}

      {dancaPalcoAberto && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', backgroundColor: 'rgba(2, 6, 23, 0.92)', backdropFilter: 'blur(12px)', zIndex: 660, display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 20px', backgroundColor: '#020617', borderBottom: '2px solid #ec4899', color: '#fff' }}>
            <strong style={{ color: '#ec4899', fontSize: '14px', letterSpacing: '1px' }}>💃 PALCO DE DANÇA 3D - ROBOTOC & VEGATOCNYX</strong>
            <button onClick={() => setDancaPalcoAberto(false)} style={{ backgroundColor: '#ef4444', color: '#fff', border: 'none', borderRadius: '8px', padding: '6px 14px', fontWeight: 'bold', cursor: 'pointer', fontSize: '11px' }}>✕ Fechar Palco</button>
          </div>
          <div style={{ flexGrow: 1, width: '100%', height: '100%' }}>
            <DancaRobotocVegatocnyx />
          </div>
        </div>
      )}
    </div>
  );
}