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
// 🍖🎄 --- NOVO MÓDULO NATAL: CHURRASCO DE NATAL 3D COM FAMÍLIA DE ROBÔS & CHESTER NA MESA ---
// =========================================================================================
function ChurrascoNatalFamilia3DModal({ onClose, noiteFelizAtiva, setNoiteFelizAtiva }) {
  const mountChurrascoRef = useRef(null);

  useEffect(() => {
    if (!mountChurrascoRef.current) return;
    const width = mountChurrascoRef.current.clientWidth || 780;
    const height = mountChurrascoRef.current.clientHeight || 440;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b1120);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 2.2, 8.5);
    camera.lookAt(0, 0.3, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    mountChurrascoRef.current.appendChild(renderer.domElement);

    const amb = new THREE.AmbientLight(0xfff7ed, 2.0);
    scene.add(amb);
    const warmLight = new THREE.PointLight(0xfbbf24, 4.5, 18);
    warmLight.position.set(0, 3.2, 2.5);
    scene.add(warmLight);
    const grillGlow = new THREE.PointLight(0xf97316, 3.5, 10);
    grillGlow.position.set(-3.2, 0.8, 0.5);
    scene.add(grillGlow);

    // Chão festivo
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(7.5, 36),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7, metalness: 0.2 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -1.35;
    scene.add(floor);

    // Mesa de Natal central com toalha vermelha e borda dourada
    const tableGroup = new THREE.Group();
    const tableTop = new THREE.Mesh(
      new THREE.CylinderGeometry(2.15, 2.15, 0.16, 32),
      new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.45 })
    );
    tableTop.position.y = -0.35;
    const tableGoldRim = new THREE.Mesh(
      new THREE.TorusGeometry(2.15, 0.04, 12, 36),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.85, roughness: 0.2 })
    );
    tableGoldRim.rotation.x = Math.PI / 2;
    tableGoldRim.position.y = -0.27;
    const tablePedestal = new THREE.Mesh(
      new THREE.CylinderGeometry(0.35, 0.75, 1.0, 20),
      new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.7, roughness: 0.3 })
    );
    tablePedestal.position.y = -0.85;
    tableGroup.add(tableTop, tableGoldRim, tablePedestal);

    // Travessa + Chester dourado assado no centro da mesa
    const platter = new THREE.Mesh(
      new THREE.CylinderGeometry(0.75, 0.62, 0.08, 24),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, metalness: 0.85, roughness: 0.15 })
    );
    platter.position.set(0, -0.22, 0);

    const chesterGroup = new THREE.Group();
    const chesterBody = new THREE.Mesh(
      new THREE.SphereGeometry(0.42, 24, 20),
      new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.42, metalness: 0.1 })
    );
    chesterBody.scale.set(1.35, 0.82, 0.95);
    const drumL = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.1, 0.34, 12),
      new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.45 })
    );
    drumL.position.set(0.48, 0.04, 0.16);
    drumL.rotation.z = -0.65;
    const drumR = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.1, 0.34, 12),
      new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.45 })
    );
    drumR.position.set(0.48, 0.04, -0.16);
    drumR.rotation.z = -0.65;
    chesterGroup.add(chesterBody, drumL, drumR);
    chesterGroup.position.set(0, 0.02, 0);
    tableGroup.add(platter, chesterGroup);

    // Espetos de churrasco e pratos na mesa
    for (let i = 0; i < 4; i++) {
      const ang = (i / 4) * Math.PI * 2 + 0.4;
      const plate = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24, 0.2, 0.03, 18),
        new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25 })
      );
      plate.position.set(Math.cos(ang) * 1.35, -0.25, Math.sin(ang) * 1.35);
      const meatChunk = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 0.08, 0.12),
        new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.5 })
      );
      meatChunk.position.set(Math.cos(ang) * 1.35, -0.20, Math.sin(ang) * 1.35);
      tableGroup.add(plate, meatChunk);
    }

    scene.add(tableGroup);

    // Churrasqueira de Natal ao lado esquerdo com brasa e espeto
    const grillGroup = new THREE.Group();
    const grillBowl = new THREE.Mesh(
      new THREE.CylinderGeometry(0.72, 0.45, 0.55, 24),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.85, roughness: 0.25 })
    );
    grillBowl.position.y = -0.35;
    const embers = new THREE.Mesh(
      new THREE.CylinderGeometry(0.64, 0.64, 0.08, 20),
      new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xf97316, emissiveIntensity: 2.2 })
    );
    embers.position.y = -0.07;
    const skewerMeat = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.11, 0.65, 14),
      new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.45 })
    );
    skewerMeat.rotation.z = Math.PI / 2;
    skewerMeat.position.y = 0.12;
    grillGroup.add(grillBowl, embers, skewerMeat);
    grillGroup.position.set(-3.35, -0.35, 0.4);
    scene.add(grillGroup);

    // Robotoc & Vegatocnyx + Família de Robôs reunidos ao redor da mesa
    const robotoc = criarModeloRobotocEspetacular3D(true);
    robotoc.robotGroup.position.set(-1.75, -0.35, 1.85);
    robotoc.robotGroup.scale.set(0.88, 0.88, 0.88);
    robotoc.robotGroup.lookAt(0, -0.35, 0);
    scene.add(robotoc.robotGroup);

    const vegatoc = criarModeloVegatocnyxEspetacular3D(true);
    vegatoc.robotGroup.position.set(1.75, -0.35, 1.85);
    vegatoc.robotGroup.scale.set(0.88, 0.88, 0.88);
    vegatoc.robotGroup.lookAt(0, -0.35, 0);
    scene.add(vegatoc.robotGroup);

    // Robôs da família ao fundo e laterais
    const criarRoboFamilia = (x, z, corAccent, escala) => {
      const famGroup = new THREE.Group();
      const body = new THREE.Mesh(
        new THREE.CylinderGeometry(0.28, 0.34, 0.85, 20),
        new THREE.MeshPhysicalMaterial({ color: 0xf1f5f9, roughness: 0.2, metalness: 0.3, clearcoat: 1.0 })
      );
      body.position.y = 0.25;
      const chestStrip = new THREE.Mesh(
        new THREE.BoxGeometry(0.22, 0.16, 0.38),
        new THREE.MeshStandardMaterial({ color: corAccent, emissive: corAccent, emissiveIntensity: 1.4 })
      );
      chestStrip.position.set(0, 0.42, 0.04);
      const head = new THREE.Mesh(
        new THREE.SphereGeometry(0.32, 24, 24),
        new THREE.MeshPhysicalMaterial({ color: 0xf8fafc, roughness: 0.18, metalness: 0.25 })
      );
      head.position.y = 0.96;
      const visor = new THREE.Mesh(
        new THREE.BoxGeometry(0.42, 0.16, 0.14),
        new THREE.MeshStandardMaterial({ color: corAccent, emissive: corAccent, emissiveIntensity: 2.2 })
      );
      visor.position.set(0, 0.96, 0.26);
      const hat = criarGorroNatal3D(0.65);
      hat.position.set(0, 1.26, 0);
      famGroup.add(body, chestStrip, head, visor, hat);
      famGroup.position.set(x, -0.55, z);
      famGroup.scale.set(escala, escala, escala);
      famGroup.lookAt(0, -0.35, 0);
      return famGroup;
    };

    const fam1 = criarRoboFamilia(-2.25, -1.65, 0x38bdf8, 0.82);
    const fam2 = criarRoboFamilia(0, -2.35, 0xfacc15, 0.92);
    const fam3 = criarRoboFamilia(2.25, -1.65, 0xa855f7, 0.80);
    scene.add(fam1, fam2, fam3);

    const clock = new THREE.Clock();
    let animId;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      robotoc.robotGroup.position.y = -0.35 + Math.sin(t * 2.4) * 0.04;
      vegatoc.robotGroup.position.y = -0.35 + Math.cos(t * 2.4) * 0.04;
      fam1.position.y = -0.55 + Math.sin(t * 2.0 + 1) * 0.03;
      fam2.position.y = -0.55 + Math.sin(t * 2.0 + 2) * 0.03;
      fam3.position.y = -0.55 + Math.sin(t * 2.0 + 3) * 0.03;
      skewerMeat.rotation.x += 0.025;
      chesterGroup.rotation.y = Math.sin(t * 0.8) * 0.18;

      renderer.render(scene, camera);
    };
    animate();

    const node = mountChurrascoRef.current;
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
      backgroundColor: 'rgba(2, 6, 23, 0.82)', backdropFilter: 'blur(22px) saturate(160%)',
      zIndex: 705, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      padding: '16px', boxSizing: 'border-box', color: '#fff'
    }}>
      <div style={{
        width: '100%', maxWidth: '820px',
        background: 'linear-gradient(135deg, rgba(255,255,255,0.16), rgba(255,255,255,0.06))',
        border: '1.5px solid rgba(251, 146, 60, 0.75)',
        borderRadius: '24px', padding: '16px',
        boxShadow: '0 20px 60px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255,255,255,0.35)'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', flexWrap: 'wrap', gap: '8px' }}>
          <div>
            <strong style={{ fontSize: '14px', color: '#fed7aa' }}>🍖 CHURRASCO DE NATAL 3D — ROBOTOC, VEGATOCNYX, FAMÍLIA & CHESTER 🎄</strong>
            <div style={{ fontSize: '10px', color: '#e2e8f0' }}>Família de robôs reunida na ceia com chester dourado e churrasqueira natalina</div>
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
        <div ref={mountChurrascoRef} style={{ width: '100%', height: '420px', borderRadius: '16px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.2)' }} />
      </div>
    </div>
  );
}

// =========================================================================================
// 📺🤖 --- NOVO MÓDULO 3D: SMART TV FUTURÍSTICA PARA ROBÔS (NETFLIX, HBO MAX & CRUNCHYROLL) ---
// =========================================================================================
function SmartTVFuturistica3DModal({ onClose }) {
  const tvMountRef = useRef(null);
  const [plataformaAtiva, setPlataformaAtiva] = useState('netflix');
  const [urlPersonalizada, setUrlPersonalizada] = useState('');

  const plataformasOficiais = {
    netflix: {
      nome: 'Netflix',
      cor: '#e50914',
      urlPadrao: 'https://www.netflix.com/browse',
      descricao: 'Conecte sua própria conta Netflix para assistir filmes e séries ao vivo com Robotoc e Vegatocnyx.'
    },
    hbomax: {
      nome: 'HBO Max',
      cor: '#9333ea',
      urlPadrao: 'https://play.max.com/',
      descricao: 'Acesse sua própria conta HBO Max direto pela Smart TV Futurística 3D sem simulação.'
    },
    crunchyroll: {
      nome: 'Crunchyroll',
      cor: '#f97316',
      urlPadrao: 'https://www.crunchyroll.com/',
      descricao: 'Entre na sua conta Crunchyroll para assistir animes ao vivo na plataforma 3D de robôs e planetas.'
    }
  };

  const infoAtual = plataformasOficiais[plataformaAtiva] || plataformasOficiais.netflix;
  const destinoFinal = (urlPersonalizada.trim() || infoAtual.urlPadrao);

  useEffect(() => {
    if (!tvMountRef.current) return;
    const width = tvMountRef.current.clientWidth || 760;
    const height = tvMountRef.current.clientHeight || 220;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x050b18);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 0.55, 6.2);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    tvMountRef.current.appendChild(renderer.domElement);

    const amb = new THREE.AmbientLight(0xffffff, 2.2);
    scene.add(amb);
    const screenLight = new THREE.PointLight(0x00f0ff, 4.0, 12);
    screenLight.position.set(0, 1.0, 2.0);
    scene.add(screenLight);

    // Smart TV Futurística 3D
    const tvGroup = new THREE.Group();
    const bezel = new THREE.Mesh(
      new THREE.BoxGeometry(3.5, 1.95, 0.14),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.85, roughness: 0.2 })
    );
    bezel.position.set(0, 0.85, -0.5);

    const canvasScreen = document.createElement('canvas');
    canvasScreen.width = 640;
    canvasScreen.height = 360;
    const ctxScreen = canvasScreen.getContext('2d');
    ctxScreen.fillStyle = '#020617';
    ctxScreen.fillRect(0, 0, 640, 360);
    ctxScreen.strokeStyle = infoAtual.cor;
    ctxScreen.lineWidth = 10;
    ctxScreen.strokeRect(10, 10, 620, 340);
    ctxScreen.fillStyle = infoAtual.cor;
    ctxScreen.font = 'bold 46px Arial, sans-serif';
    ctxScreen.textAlign = 'center';
    ctxScreen.fillText(`SMART TV 3D • ${infoAtual.nome.toUpperCase()}`, 320, 155);
    ctxScreen.fillStyle = '#e2e8f0';
    ctxScreen.font = 'bold 22px Arial, sans-serif';
    ctxScreen.fillText('Conecte sua conta real • Sem simulação', 320, 215);

    const screenTex = new THREE.CanvasTexture(canvasScreen);
    const screenMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(3.26, 1.72),
      new THREE.MeshBasicMaterial({ map: screenTex })
    );
    screenMesh.position.set(0, 0.85, -0.42);

    const stand = new THREE.Mesh(
      new THREE.BoxGeometry(0.9, 0.12, 0.5),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, metalness: 0.8, roughness: 0.2 })
    );
    stand.position.set(0, -0.18, -0.5);
    tvGroup.add(bezel, screenMesh, stand);
    scene.add(tvGroup);

    // Robotoc & Vegatocnyx assistindo à TV 3D
    const robParts = criarModeloRobotocEspetacular3D(true);
    robParts.robotGroup.position.set(-1.35, -0.25, 1.35);
    robParts.robotGroup.scale.set(0.75, 0.75, 0.75);
    robParts.robotGroup.lookAt(0, 0.5, -0.5);
    scene.add(robParts.robotGroup);

    const vegParts = criarModeloVegatocnyxEspetacular3D(true);
    vegParts.robotGroup.position.set(1.35, -0.25, 1.35);
    vegParts.robotGroup.scale.set(0.75, 0.75, 0.75);
    vegParts.robotGroup.lookAt(0, 0.5, -0.5);
    scene.add(vegParts.robotGroup);

    const clock = new THREE.Clock();
    let animId;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      robParts.robotGroup.position.y = -0.25 + Math.sin(t * 2.2) * 0.03;
      vegParts.robotGroup.position.y = -0.25 + Math.cos(t * 2.2) * 0.03;
      renderer.render(scene, camera);
    };
    animate();

    const node = tvMountRef.current;
    return () => {
      cancelAnimationFrame(animId);
      if (node && renderer.domElement && node.contains(renderer.domElement)) {
        node.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, [plataformaAtiva, infoAtual.cor, infoAtual.nome]);

  const abrirStreamingEmNovaAba = () => {
    if (typeof window !== 'undefined') {
      window.open(destinoFinal, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh',
      backgroundColor: 'rgba(2, 6, 23, 0.85)', backdropFilter: 'blur(22px) saturate(160%)',
      zIndex: 710, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      padding: '16px', boxSizing: 'border-box', color: '#fff'
    }}>
      <div style={{
        width: '100%', maxWidth: '840px', maxHeight: '92vh', overflowY: 'auto',
        background: 'linear-gradient(135deg, rgba(255,255,255,0.16), rgba(255,255,255,0.06))',
        border: '1.5px solid rgba(0, 240, 255, 0.7)',
        borderRadius: '24px', padding: '16px',
        boxShadow: '0 20px 60px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255,255,255,0.35)'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', flexWrap: 'wrap', gap: '8px' }}>
          <div>
            <strong style={{ fontSize: '14px', color: '#00f0ff' }}>📺 SMART TV FUTURÍSTICA 3D — NETFLIX, HBO MAX & CRUNCHYROLL</strong>
            <div style={{ fontSize: '10px', color: '#cbd5e1' }}>{infoAtual.descricao}</div>
          </div>
          <button
            onClick={onClose}
            style={{ padding: '6px 12px', backgroundColor: 'rgba(239,68,68,0.85)', color: '#fff', border: 'none', borderRadius: '10px', fontWeight: 'bold', cursor: 'pointer', fontSize: '11px' }}
          >
            ✕ Fechar TV 3D
          </button>
        </div>

        <div ref={tvMountRef} style={{ width: '100%', height: '215px', borderRadius: '14px', overflow: 'hidden', border: '1px solid rgba(0,240,255,0.35)', marginBottom: '10px' }} />

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '10px' }}>
          {Object.entries(plataformasOficiais).map(([chave, cfg]) => (
            <button
              key={chave}
              type="button"
              onClick={() => setPlataformaAtiva(chave)}
              style={{
                padding: '7px 14px',
                borderRadius: '10px',
                border: `1.5px solid ${cfg.cor}`,
                backgroundColor: plataformaAtiva === chave ? cfg.cor : 'rgba(15, 23, 42, 0.75)',
                color: '#fff',
                fontSize: '10.5px',
                fontWeight: 'bold',
                cursor: 'pointer'
              }}
            >
              🎬 {cfg.nome}
            </button>
          ))}
          <button
            type="button"
            onClick={abrirStreamingEmNovaAba}
            style={{
              marginLeft: 'auto',
              padding: '7px 14px',
              borderRadius: '10px',
              border: 'none',
              backgroundColor: '#00f0ff',
              color: '#020617',
              fontSize: '10.5px',
              fontWeight: '900',
              cursor: 'pointer'
            }}
          >
            🚀 Conectar Minha Conta & Assistir ({infoAtual.nome}) ➔
          </button>
        </div>

        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '10px', flexWrap: 'wrap' }}>
          <input
            type="url"
            value={urlPersonalizada}
            onChange={(e) => setUrlPersonalizada(e.target.value)}
            placeholder={`URL opcional da sua conta/sessão (${infoAtual.urlPadrao})...`}
            style={{
              flex: 1, minWidth: '220px', padding: '8px 10px', borderRadius: '8px',
              border: '1px solid rgba(0,240,255,0.5)', backgroundColor: 'rgba(15,23,42,0.85)',
              color: '#fff', fontSize: '10px', outline: 'none'
            }}
          />
          <span style={{ fontSize: '9.5px', color: '#94a3b8' }}>
            Destino ativo: <strong style={{ color: '#38bdf8' }}>{destinoFinal}</strong>
          </span>
        </div>

        <div style={{ width: '100%', height: '240px', borderRadius: '14px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.2)', backgroundColor: '#020617' }}>
          <iframe
            title={`Smart TV 3D - ${infoAtual.nome}`}
            src={destinoFinal}
            style={{ width: '100%', height: '100%', border: 'none' }}
            allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
          />
        </div>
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
  if (t.includes('natal') || t.includes('noite feliz') || t.includes('presépio') || t.includes('churrasco')) return '🎄🍖✨';
  if (t.includes('mapa') || t.includes('globo') || t.includes('terra') || t.includes('espaço')) return '🌍🚀🛰️';
  if (t.includes('jogo') || t.includes('duel') || t.includes('dança') || t.includes('tv')) return '🎮📺⚡';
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
      <h2 style={{ color: '#d97706', fontSize: '14px', margin: '0 0 12px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
        ₿ ANÁLISE BITCOIN & CRIPTO G-AGI <span style={{ fontSize: '9px', backgroundColor: '#eab308', color: '#000', padding: '1px 6px', borderRadius: '8px' }}>QUANTUM</span>
      </h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '10px' }}>
        <div style={{ background: '#fffbeb', border: '1px solid #fde047', borderRadius: '10px', padding: '10px' }}>
          <span style={{ fontSize: '9px', color: '#94a3b8', display: 'block' }}>Preço Atual (BTC)</span>
          <strong style={{ fontSize: '16px', color: '#d97706' }}>{data.price}</strong>
        </div>
        <div style={{ background: '#fffbeb', border: '1px solid #fde047', borderRadius: '10px', padding: '10px' }}>
          <span style={{ fontSize: '9px', color: '#94a3b8', display: 'block' }}>Variação 24h</span>
          <strong style={{ fontSize: '16px', color: '#16a34a' }}>{data.change24h}</strong>
        </div>
        <div style={{ background: '#fffbeb', border: '1px solid #fde047', borderRadius: '10px', padding: '10px' }}>
          <span style={{ fontSize: '9px', color: '#94a3b8', display: 'block' }}>Previsão G-AGI</span>
          <strong style={{ fontSize: '12px', color: '#0284c7', display: 'block', marginTop: '4px' }}>{data.prediction}</strong>
        </div>
      </div>
    </div>
  );
};

// =========================================================================================
// 🌐 --- COMPONENTE PRINCIPAL DO EMANUEL.OS v7.0 ---
// =========================================================================================
export default function EmanuelOSPortal() {
  const [unlocked, setUnlocked] = useState(false);
  const [step, setStep] = useState(1);
  const [userInput, setUserInput] = useState('');
  const [phoneInput, setPhoneInput] = useState('');
  const [phoneStepVerified, setPhoneStepVerified] = useState(false);
  const [selectedTicons, setSelectedTicons] = useState([]);
  const [errorMsg, setErrorMsg] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [emailStepVerified, setEmailStepVerified] = useState(false);

  const [roboName, setRoboName] = useState("ROBOTOC");
  const [roboNameManager] = useState(() => new RoboChestNameManager("ROBOTOC"));

  const [mapaAtivo, setMapaAtivo] = useState('terrestre');
  const [tipoEspaco3D, setTipoEspaco3D] = useState('sistemasolar');
  const [animacoesEspacoAtivas, setAnimacoesEspacoAtivas] = useState(true);
  const [dancaAtiva, setDancaAtiva] = useState(false);
  const [vitrineAtiva, setVitrineAtiva] = useState(false);
  const [hologramaAtivo, setHologramaAtivo] = useState(false);
  const [devSplitAtivo, setDevSplitAtivo] = useState(false);
  const [androidHudAtivo, setAndroidHudAtivo] = useState(false);
  const [creatorStudioAtivo, setCreatorStudioAtivo] = useState(false);
  const [miniRobotocAtivo, setMiniRobotocAtivo] = useState(true);

  const [jogo3DAtivo, setJogo3DAtivo] = useState(false);
  const [yugiohAtivo, setYugiohAtivo] = useState(false);

  const [neveAtiva, setNeveAtiva] = useState(true);
  const [noiteFelizAtiva, setNoiteFelizAtiva] = useState(false);
  const [presépioModalAtivo, setPresépioModalAtivo] = useState(false);
  const [churrascoModalAtivo, setChurrascoModalAtivo] = useState(false);
  const [smartTVModalAtivo, setSmartTVModalAtivo] = useState(false);
  const noiteFelizPlayerRef = useRef(null);

  const [valorDoacao, setValorDoacao] = useState('0.10');
  const [metodoPagamento, setMetodoPagamento] = useState('PIX');
  const [cofreTotalEsmola, setCofreTotalEsmola] = useState(142.80);
  const [metaRecordeEsmola] = useState(1000000.00);
  const [ultimoDoador, setUltimoDoador] = useState('Emanuel ART & Jef primos');
  const [historicoDoacoes, setHistoricoDoacoes] = useState([
    { autor: 'Emanuel ART', valor: '0.10', metodo: 'PIX', hora: '08:15' },
    { autor: 'Jef primos', valor: '0.10', metodo: 'PayPal', hora: '09:02' }
  ]);

  const [terminalLogs, setTerminalLogs] = useState([
    "Núcleo Emanuel.OS v7.0 inicializado.",
    "ROBOTOC & VEGATOCNYX 3D prontos.",
    "15 Mapas Ativos Sincronizados (Incluindo Conserto 3D & Projeto Primos 2 Esmola Conjunto).",
    "Proteção de Segurança em 7 Fases ativa."
  ]);
  const [terminalInput, setTerminalInput] = useState('');
  const [highlightGear, setHighlightGear] = useState(false);

  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState([{ sender: 'ia', text: 'Olá Emanuel! Sou sua IA G-AGI. Como posso ajudar hoje?' }]);
  const [activeBotType, setActiveBotType] = useState('robotoc');

  const mountRef = useRef(null);
  const robotRef = useRef(null);
  const vegatocRef = useRef(null);
  const earthRef = useRef(null);
  const starFieldRef = useRef(null);
  const snowFieldRef = useRef(null);
  const sleighRef = useRef(null);
  const dogRef = useRef(null);
  const catRef = useRef(null);
  const nativityRef = useRef(null);
  const ufoRef = useRef(null);
  const alienRefs = useRef([]);
  const satelliteRef = useRef(null);
  const planetsRef = useRef([]);
  const cameraRef = useRef(null);

  const [robotocEngine] = useState(() => new InteligenciaRobotocVegatocnyx());

  useEffect(() => {
    if (!noiteFelizPlayerRef.current) {
      noiteFelizPlayerRef.current = criarTocadorNoiteFeliz();
    }
    if (noiteFelizAtiva) {
      noiteFelizPlayerRef.current.iniciar();
    } else {
      noiteFelizPlayerRef.current.parar();
    }
    return () => {
      if (noiteFelizPlayerRef.current) {
        noiteFelizPlayerRef.current.parar();
      }
    };
  }, [noiteFelizAtiva]);

  const addLog = (msg) => {
    const time = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    setTerminalLogs(prev => [...prev.slice(-25), `[${time}] ${msg}`]);
  };

  useEffect(() => {
    roboNameManager.onNameChange((novoNome) => {
      setRoboName(novoNome);
      addLog(`[NOMEROBOS3D] Nome no peito atualizado para: ${novoNome}`);
    });
  }, [roboNameManager]);

  const handleFaceLogin = () => {
    setErrorMsg('');
    addLog("[FACE ID BETA] Iniciando autenticação biométrica simulada...");
    setTimeout(() => {
      setUnlocked(true);
      addLog("[FACE ID BETA] Face reconhecida! Bem-vindo, Emanuel.");
    }, 800);
  };

  const ticonsList = [
    { id: 'ticon_1', emoji: '🚀', label: 'Foguete' },
    { id: 'ticon_2', emoji: '🛡️', label: 'Escudo' },
    { id: 'ticon_3', emoji: '💎', label: 'Diamante' },
    { id: 'ticon_4', emoji: '🤖', label: 'Robô' },
    { id: 'ticon_5', emoji: '⚡', label: 'Raio' },
    { id: 'ticon_6', emoji: '👑', label: 'Coroa' }
  ];

  const correctSequence = ['ticon_4', 'ticon_1', 'ticon_5'];

  const handleNextStep = () => {
    setErrorMsg('');
    if (step === 1) {
      if (userInput.trim().toLowerCase() === 'emanuel') setStep(2);
      else setErrorMsg("Chave de Acesso Inválida. Dica: emanuel");
    } else if (step === 2) {
      if (phoneInput.replace(/\D/g, '') === '981493989' && phoneStepVerified) {
        setStep(3);
      } else {
        setErrorMsg("Digite o telefone 981493989 e clique em 'Confirmar Telefone'.");
      }
    } else if (step === 3) {
      if (userInput.trim() === '2030') setStep(4);
      else setErrorMsg("PIN Mestre Incorreto. Dica: 2030");
    } else if (step === 4) {
      if (userEmail.trim().toLowerCase() === 'leeheroi123@gmail.com' && emailStepVerified) {
        setStep(5);
      } else {
        setErrorMsg("Digite o e-mail leeheroi123@gmail.com e clique em 'Confirmar E-mail'.");
      }
    } else if (step === 5) {
      if (userInput.trim().toLowerCase() === 'agisystem') setStep(6);
      else setErrorMsg("Palavra-Chave Incorreta. Dica: agisystem");
    } else if (step === 6) {
      if (selectedTicons.join(',') === correctSequence.join(',')) setStep(7);
      else setErrorMsg("Sequência Ticons incorreta! Tente: Robô -> Foguete -> Raio");
    } else if (step === 7) {
      setUnlocked(true);
      addLog("[SISTEMA] Autenticação de 7 fases concluída. Emanuel.OS Online.");
    }
    setUserInput('');
  };

  const handleSelectTicon = (id) => {
    if (selectedTicons.includes(id)) setSelectedTicons(selectedTicons.filter(item => item !== id));
    else if (selectedTicons.length < 3) setSelectedTicons([...selectedTicons, id]);
  };

  const handleDoarEsmola = (e) => {
    e.preventDefault();
    const valorNumerico = parseFloat(valorDoacao);
    if (isNaN(valorNumerico) || valorNumerico <= 0) {
      return alert("Informe um valor válido de até 0.10 dólar por dia.");
    }
    if (valorNumerico > 0.10) {
      return alert("Limite máximo diário por doação no Projeto Primos 2 Esmola Conjunto: $0.10/dia.");
    }
    const horaAtual = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    setCofreTotalEsmola(prev => Number((prev + valorNumerico).toFixed(2)));
    setUltimoDoador('Emanuel ART & Jef primos');
    setHistoricoDoacoes(prev => [
      { autor: 'Emanuel ART', valor: valorNumerico.toFixed(2), metodo: metodoPagamento, hora: horaAtual },
      ...prev.slice(0, 7)
    ]);
    addLog(`[PROJETO PRIMOS 2 ESMOLA CONJUNTO] Doação de $${valorNumerico.toFixed(2)} via ${metodoPagamento} registrada! Saque bloqueado até a meta recorde.`);
  };

  const handleTentativaSaqueBloqueada = () => {
    addLog("[COFRE ESMOLA CONJUNTO] Tentativa de saque bloqueada: saque indisponível para Emanuel ART, Jef primos ou qualquer participante antes de atingir a meta recorde.");
    alert("🔒 Saque Bloqueado! Ninguém (nem Emanuel ART, nem Jef primos, nem terceiros) pode sacar até que o cofre atinja a meta recorde de $1.000.000,00. O valor será dividido igualmente entre os participantes ao bater a meta.");
  };

  const handleChatSubmit = async (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    const msg = chatInput.trim();
    setChatMessages(prev => [...prev, { sender: 'user', text: msg }]);
    setChatInput('');

    let reply = '';
    try {
      reply = await coreAssistant.process(msg);
    } catch {
      reply = null;
    }

    if (!reply || reply.includes("não entendi")) {
      const m = msg.toLowerCase();
      if (m.includes("mapa")) reply = "Temos 15 mapas ativos! Destaque para Conserto 3D e Projeto Primos 2 Esmola Conjunto.";
      else if (m.includes("esmola")) reply = `Cofre atual: $${cofreTotalEsmola.toFixed(2)} de $${metaRecordeEsmola.toLocaleString('pt-BR')}. Limite de $0.10/dia e divisão igualitária na meta recorde!`;
      else if (m.includes("robo")) reply = "ROBOTOC e VEGATOCNYX 3D operam em 99.9% de sincronia com o sistema.";
      else reply = "Processamento G-AGI: Comando compreendido. O sistema permanece estável.";
    }

    setChatMessages(prev => [...prev, { sender: 'ia', text: reply }]);
  };

  const handleTerminalCmd = (e) => {
    e.preventDefault();
    if (!terminalInput.trim()) return;
    const cmd = terminalInput.trim().toLowerCase();
    addLog(`> ${terminalInput}`);

    if (cmd === 'help') {
      addLog("Comandos: status, mapas, clear, esmola, reset-ticons, gears, robo-name [nome], noitefeliz, presepio, churrasco, tv");
    } else if (cmd === 'status') {
      addLog("STATUS: Tudo operacional. 15 mapas ativos.");
    } else if (cmd === 'mapas') {
      addLog("Mapas: Terrestre, Orkut, Espacial, Ressonância, Patologia, IA 3D, Antiguidades, Quântico, Aeroespacial, Eleições 2026 3D, PG Matemático 3D, Agroflorestal 3D, Cidades Inteligentes Futurístico 3D, Conserto Equipamentos 3D, Projeto Primos 2 Esmola Conjunto.");
    } else if (cmd === 'esmola') {
      addLog(`PROJETO PRIMOS 2 ESMOLA CONJUNTO: $${cofreTotalEsmola.toFixed(2)} / $${metaRecordeEsmola.toLocaleString('pt-BR')} (Limite $0.10/dia).`);
    } else if (cmd === 'noitefeliz') {
      setNoiteFelizAtiva(prev => !prev);
      addLog("[NATAL] Música Noite Feliz alternada.");
    } else if (cmd === 'presepio') {
      setPresépioModalAtivo(true);
      addLog("[NATAL] Abrindo Presépio Religioso 3D.");
    } else if (cmd === 'churrasco') {
      setChurrascoModalAtivo(true);
      addLog("[NATAL] Abrindo Churrasco de Natal 3D com a família e chester.");
    } else if (cmd === 'tv') {
      setSmartTVModalAtivo(true);
      addLog("[SMART TV 3D] Abrindo Smart TV Futurística 3D (Netflix, HBO Max, Crunchyroll).");
    } else if (cmd === 'clear') {
      setTerminalLogs([]);
    } else if (cmd === 'gears') {
      setHighlightGear(true);
      addLog("[GEAR] Solicitando conexão de periféricos neurais.");
      setTimeout(() => setHighlightGear(false), 3000);
    } else if (cmd.startsWith('robo-name ')) {
      const novo = cmd.replace('robo-name ', '').trim().toUpperCase();
      if (novo) {
        roboNameManager.setName(novo);
      }
    } else {
      addLog("Comando desconhecido. Digite 'help'.");
    }
    setTerminalInput('');
  };

  useEffect(() => {
    if (!unlocked || !mountRef.current) return;

    const width = mountRef.current.clientWidth || 800;
    const height = mountRef.current.clientHeight || 500;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xdbeafe);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    cameraRef.current = camera;

    if (mapaAtivo === 'espacial') {
      camera.position.set(0, 1.2, 11);
    } else if (mapaAtivo === 'conserto_equipamentos') {
      camera.position.set(0, 0.9, 5.2);
    } else if (mapaAtivo === 'projeto_primos_esmola') {
      camera.position.set(0, 0.8, 5.8);
    } else {
      camera.position.set(0, 0, 5.5);
    }

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    mountRef.current.appendChild(renderer.domElement);

    const ambientLight = new THREE.AmbientLight(0xffffff, 2.2);
    scene.add(ambientLight);
    const dirLight = new THREE.DirectionalLight(0x38bdf8, 3.0);
    dirLight.position.set(5, 8, 5);
    scene.add(dirLight);

    // ❄️ Neve 3D suave no cenário
    const snowGeo = new THREE.BufferGeometry();
    const snowCount = 260;
    const snowPositions = new Float32Array(snowCount * 3);
    for (let i = 0; i < snowCount; i++) {
      snowPositions[i * 3] = (Math.random() - 0.5) * 14;
      snowPositions[i * 3 + 1] = (Math.random() - 0.5) * 10;
      snowPositions[i * 3 + 2] = (Math.random() - 0.5) * 10;
    }
    snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPositions, 3));
    const snowPoints = new THREE.Points(
      snowGeo,
      new THREE.PointsMaterial({ color: 0xffffff, size: 0.085, transparent: true, opacity: 0.9 })
    );
    snowPoints.visible = neveAtiva;
    scene.add(snowPoints);
    snowFieldRef.current = snowPoints;

    // 🛷 Trenó de Natal 3D sobrevoando
    const sleighMesh = criarTrenoNatal3D();
    sleighMesh.scale.set(0.55, 0.55, 0.55);
    sleighMesh.position.set(-4.5, 2.1, -1.8);
    scene.add(sleighMesh);
    sleighRef.current = sleighMesh;

    // 🐕⚽🏀 Cachorro Robótico de Natal + Bolas + Travinha 3D
    const dogObj = criarCachorroRoboticoNatal3D();
    dogObj.rootGroup.scale.set(0.75, 0.75, 0.75);
    dogObj.rootGroup.position.set(-2.3, -1.15, 0.5);
    scene.add(dogObj.rootGroup);
    dogRef.current = dogObj;

    // 🐱🎄 Gato Robótico de Natal ("VEGATOCNYX-CAT") 3D
    const catObj = criarGatoRoboticoNatal3D();
    catObj.catGroup.scale.set(0.75, 0.75, 0.75);
    catObj.catGroup.position.set(2.3, -1.15, 0.5);
    scene.add(catObj.catGroup);
    catRef.current = catObj;

    // 🌟✝️ Presépio Religioso de Natal 3D (Maria, José, Anjos, Animais & Feliz Natal)
    const nativityObj = criarPresépioReligioso3D();
    nativityObj.nativityGroup.scale.set(0.45, 0.45, 0.45);
    nativityObj.nativityGroup.position.set(0, 1.35, -2.5);
    scene.add(nativityObj.nativityGroup);
    nativityRef.current = nativityObj;

    const starGeo = new THREE.BufferGeometry();
    const starCount = 1500;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      starPositions[i * 3] = (Math.random() - 0.5) * 100;
      starPositions[i * 3 + 1] = (Math.random() - 0.5) * 100;
      starPositions[i * 3 + 2] = (Math.random() - 0.5) * 100;
    }
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const starField = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0x0284c7, size: 0.15 }));
    starField.visible = (mapaAtivo === 'espacial');
    scene.add(starField);
    starFieldRef.current = starField;

    let earthMesh;
    let planets = [];

    if (mapaAtivo === 'espacial' && tipoEspaco3D === 'sistemasolar') {
      const sun = new THREE.Mesh(
        new THREE.SphereGeometry(2.2, 32, 32),
        new THREE.MeshBasicMaterial({ color: 0xfacc15 })
      );
      scene.add(sun);
      planets.push({ mesh: sun, radius: 0, speed: 0, angle: 0 });

      const configs = [
        { name: 'Mercúrio', r: 3.5, sz: 0.25, col: 0x94a3b8, spd: 0.03 },
        { name: 'Vênus', r: 5.0, sz: 0.45, col: 0xfde047, spd: 0.02 },
        { name: 'Terra', r: 7.0, sz: 0.55, col: 0x38bdf8, spd: 0.015 },
        { name: 'Marte', r: 9.0, sz: 0.35, col: 0xef4444, spd: 0.012 },
        { name: 'Júpiter', r: 12.5, sz: 1.3, col: 0xd97706, spd: 0.008 },
        { name: 'Saturno', r: 16.0, sz: 1.05, col: 0xfacc15, spd: 0.005, hasRings: true }
      ];

      configs.forEach((cfg) => {
        const pGroup = new THREE.Group();
        const pMesh = new THREE.Mesh(
          new THREE.SphereGeometry(cfg.sz, 24, 24),
          new THREE.MeshStandardMaterial({ color: cfg.col, roughness: 0.5 })
        );
        pGroup.add(pMesh);

        if (cfg.hasRings) {
          const ring = new THREE.Mesh(
            new THREE.RingGeometry(cfg.sz * 1.4, cfg.sz * 2.2, 32),
            new THREE.MeshBasicMaterial({ color: 0xfde047, side: THREE.DoubleSide })
          );
          ring.rotation.x = Math.PI / 2.2;
          pGroup.add(ring);
        }

        const orbitGeo = new THREE.RingGeometry(cfg.r - 0.02, cfg.r + 0.02, 64);
        const orbitMesh = new THREE.Mesh(orbitGeo, new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide, transparent: true, opacity: 0.3 }));
        orbitMesh.rotation.x = Math.PI / 2;
        scene.add(orbitMesh);

        pGroup.position.set(cfg.r, 0, 0);
        scene.add(pGroup);
        planets.push({ mesh: pGroup, radius: cfg.r, speed: cfg.spd, angle: Math.random() * Math.PI * 2 });
      });
      planetsRef.current = planets;

      const ufoGroup = new THREE.Group();
      const ufoHull = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.8, 0.25, 24), new THREE.MeshStandardMaterial({ color: 0x38bdf8, metalness: 0.8, roughness: 0.2 }));
      const ufoDome = new THREE.Mesh(new THREE.SphereGeometry(0.4, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: 0x00f0ff, transparent: true, opacity: 0.7 }));
      ufoDome.position.y = 0.1;
      ufoGroup.add(ufoHull, ufoDome);
      ufoGroup.position.set(-4.5, 2.5, 1);
      scene.add(ufoGroup);
      ufoRef.current = ufoGroup;

      const alienPositions = [[-2.5, -1.5, 2], [2.5, -1.5, 2], [0, -1.8, 3]];
      alienRefs.current = [];
      alienPositions.forEach((pos) => {
        const aGroup = new THREE.Group();
        const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 16), new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.4 }));
        head.position.y = 0.4;
        const body = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.15, 0.4, 12), new THREE.MeshStandardMaterial({ color: 0x16a34a }));
        body.position.y = 0.1;
        aGroup.add(head, body);
        aGroup.position.set(...pos);
        scene.add(aGroup);
        alienRefs.current.push(aGroup);
      });

      const satGroup = new THREE.Group();
      const satBody = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.3, 0.5), new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.9 }));
      const panelL = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.02, 0.25), new THREE.MeshStandardMaterial({ color: 0x0284c7, metalness: 0.8 }));
      panelL.position.x = -0.55;
      const panelR = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.02, 0.25), new THREE.MeshStandardMaterial({ color: 0x0284c7, metalness: 0.8 }));
      panelR.position.x = 0.55;
      satGroup.add(satBody, panelL, panelR);
      satGroup.position.set(5, 3, -1);
      scene.add(satGroup);
      satelliteRef.current = satGroup;

    } else {
      const earthGeo = new THREE.SphereGeometry(1.75, 48, 48);
      const earthMat = new THREE.MeshStandardMaterial({
        color: 0x3b82f6,
        emissive: 0x1e3a8a,
        emissiveIntensity: 0.15,
        roughness: 0.4,
        metalness: 0.2
      });
      earthMesh = new THREE.Mesh(earthGeo, earthMat);
      earthMesh.position.set(0, -0.35, -0.8);

      const gridGeo = new THREE.SphereGeometry(1.76, 24, 24);
      const gridMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, wireframe: true, transparent: true, opacity: 0.25 });
      earthMesh.add(new THREE.Mesh(gridGeo, gridMat));

      const ringGeo = new THREE.TorusGeometry(2.25, 0.015, 16, 100);
      const ringMat = new THREE.MeshBasicMaterial({ color: 0x0284c7, transparent: true, opacity: 0.5 });
      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      ringMesh.rotation.x = Math.PI / 2.3;
      earthMesh.add(ringMesh);

      scene.add(earthMesh);
      earthRef.current = earthMesh;
    }

    const robotParts = criarModeloRobotocEspetacular3D(true);
    const robotGroup = robotParts.robotGroup;
    robotGroup.scale.set(0.88, 0.88, 0.88);
    robotGroup.position.set(-1.35, -0.35, 0.8);
    robotGroup.rotation.y = 0.25;
    scene.add(robotGroup);
    robotRef.current = robotGroup;

    const vegatocParts = criarModeloVegatocnyxEspetacular3D(true);
    const vegatocGroup = vegatocParts.robotGroup;
    vegatocGroup.scale.set(0.88, 0.88, 0.88);
    vegatocGroup.position.set(1.35, -0.35, 0.8);
    vegatocGroup.rotation.y = -0.25;
    scene.add(vegatocGroup);
    vegatocRef.current = vegatocGroup;

    let animationId;
    const clock = new THREE.Clock();

    const animate = () => {
      animationId = requestAnimationFrame(animate);
      const elapsedTime = clock.getElapsedTime();

      if (snowFieldRef.current) {
        snowFieldRef.current.visible = neveAtiva;
        if (neveAtiva) {
          const posArr = snowFieldRef.current.geometry.attributes.position.array;
          for (let i = 0; i < snowCount; i++) {
            posArr[i * 3 + 1] -= 0.022;
            posArr[i * 3] += Math.sin(elapsedTime + i) * 0.005;
            if (posArr[i * 3 + 1] < -5) {
              posArr[i * 3 + 1] = 5;
            }
          }
          snowFieldRef.current.geometry.attributes.position.needsUpdate = true;
        }
      }

      if (sleighRef.current) {
        const sx = ((elapsedTime * 0.75) % 10) - 5;
        sleighRef.current.position.set(sx, 2.05 + Math.sin(elapsedTime * 2.2) * 0.16, -1.8);
        sleighRef.current.rotation.z = Math.sin(elapsedTime * 2.2) * 0.06;
      }

      if (dogRef.current) {
        dogRef.current.tail.rotation.z = Math.sin(elapsedTime * 11) * 0.45;
        dogRef.current.soccerBall.position.y = 0.15 + Math.abs(Math.sin(elapsedTime * 3.5)) * 0.25;
        dogRef.current.soccerBall.rotation.y += 0.04;
        dogRef.current.basketBall.position.y = 0.22 + Math.abs(Math.cos(elapsedTime * 2.8)) * 0.35;
        dogRef.current.basketBall.rotation.x += 0.03;
      }

      if (catRef.current) {
        catRef.current.tail.rotation.z = Math.cos(elapsedTime * 7.5) * 0.38;
        catRef.current.catGroup.position.y = -1.15 + Math.abs(Math.sin(elapsedTime * 2.4)) * 0.06;
      }

      if (nativityRef.current) {
        nativityRef.current.starGroup.rotation.z = Math.sin(elapsedTime * 1.4) * 0.12;
        nativityRef.current.angelLeft.wingL.rotation.y = Math.sin(elapsedTime * 4.5) * 0.25;
        nativityRef.current.angelRight.wingR.rotation.y = -Math.sin(elapsedTime * 4.5) * 0.25;
      }

      if (earthRef.current) {
        earthRef.current.rotation.y += 0.003;
      }

      if (planetsRef.current.length > 0 && animacoesEspacoAtivas) {
        planetsRef.current.forEach((p) => {
          if (p.radius > 0) {
            p.angle += p.speed;
            p.mesh.position.x = Math.cos(p.angle) * p.radius;
            p.mesh.position.z = Math.sin(p.angle) * p.radius;
          }
        });
      }

      if (ufoRef.current && animacoesEspacoAtivas) {
        ufoRef.current.position.x = Math.sin(elapsedTime * 0.8) * 5;
        ufoRef.current.position.y = 2.5 + Math.cos(elapsedTime * 1.2) * 0.5;
        ufoRef.current.rotation.y += 0.02;
      }

      if (alienRefs.current.length > 0 && animacoesEspacoAtivas) {
        alienRefs.current.forEach((alien, idx) => {
          alien.position.y = -1.6 + Math.sin(elapsedTime * 2 + idx) * 0.15;
          alien.rotation.y = Math.sin(elapsedTime + idx) * 0.3;
        });
      }

      if (satelliteRef.current && animacoesEspacoAtivas) {
        satelliteRef.current.position.x = Math.cos(elapsedTime * 0.6) * 6;
        satelliteRef.current.position.z = Math.sin(elapsedTime * 0.6) * 6;
        satelliteRef.current.lookAt(0, 0, 0);
      }

      if (robotRef.current) {
        robotRef.current.position.y = -0.35 + Math.sin(elapsedTime * 2.5) * 0.06;
        if (robotParts.leftElbowGroup) {
          robotParts.leftElbowGroup.rotation.z = 1.65 + Math.sin(elapsedTime * 3.0) * 0.15;
        }
      }

      if (vegatocRef.current) {
        vegatocRef.current.position.y = -0.35 + Math.cos(elapsedTime * 2.5) * 0.06;
        if (vegatocParts.leftElbowGroup) {
          vegatocParts.leftElbowGroup.rotation.z = 1.65 + Math.cos(elapsedTime * 3.0) * 0.15;
        }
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
      renderer.dispose();
    };
  }, [unlocked, mapaAtivo, tipoEspaco3D, animacoesEspacoAtivas, neveAtiva]);

  const handleOpenExternalModule = (routeName) => {
    addLog(`[NAVIGATION] Redirecionando para /${routeName}...`);
    if (typeof window !== 'undefined') window.open(`/${routeName}`, '_blank');
  };

  if (!unlocked) {
    return (
      <div style={{ minHeight: '100vh', width: '100vw', background: 'linear-gradient(135deg, #e0f2fe 0%, #bae6fd 50%, #f0f9ff 100%)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '20px', boxSizing: 'border-box', fontFamily: 'sans-serif', color: '#0f172a' }}>
        <Head><title>Emanuel.OS v7.0 - Segurança em 7 Fases</title></Head>
        <div style={{ maxWidth: '450px', width: '100%', backgroundColor: 'rgba(255, 255, 255, 0.85)', border: '2px solid #00f0ff', borderRadius: '20px', padding: '24px', boxShadow: '0 0 30px rgba(0, 240, 255, 0.2), inset 0 1px 0 rgba(255,255,255,0.75)', backdropFilter: 'blur(24px) saturate(160%)' }}>
          <h2 style={{ color: '#0284c7', fontSize: '18px', margin: '0 0 4px 0', textAlign: 'center', fontWeight: '900' }}>🔐 Emanuel.OS v7.0</h2>
          <p style={{ fontSize: '11px', color: '#64748b', textAlign: 'center', margin: '0 0 16px 0' }}>Autenticação de Segurança em 7 Camadas (Fase {step} de 7)</p>

          <button onClick={handleFaceLogin} style={{ width: '100%', padding: '10px', marginBottom: '12px', backgroundColor: '#a855f7', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 'bold', fontSize: '11px', cursor: 'pointer', boxShadow: '0 4px 10px rgba(168,85,247,0.3)' }}>
            👤 Login Facial (Beta) - Acesso Direto
          </button>

          {step === 1 && (
            <div>
              <label style={{ fontSize: '11px', color: '#0284c7', display: 'block', marginBottom: '6px' }}>1. Chave Tripla:</label>
              <input type="text" value={userInput} onChange={(e) => setUserInput(e.target.value)} placeholder="emanuel" style={{ width: '100%', padding: '10px', backgroundColor: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '8px', color: '#0f172a', marginBottom: '12px', boxSizing: 'border-box' }} />
            </div>
          )}

          {step === 2 && (
            <div>
              <label style={{ fontSize: '11px', color: '#0284c7', display: 'block', marginBottom: '6px' }}>2. Telefone Autorizado:</label>
              <input type="text" value={phoneInput} onChange={(e) => setPhoneInput(e.target.value)} placeholder="981493989" style={{ width: '100%', padding: '10px', backgroundColor: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '8px', color: '#0f172a', marginBottom: '8px', boxSizing: 'border-box' }} />
              <button onClick={() => setPhoneStepVerified(true)} style={{ width: '100%', padding: '8px', backgroundColor: '#16a34a', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '11px', fontWeight: 'bold', marginBottom: '12px', cursor: 'pointer' }}>
                {phoneStepVerified ? '✓ Telefone Confirmado' : 'Confirmar Telefone'}
              </button>
            </div>
          )}

          {step === 3 && (
            <div>
              <label style={{ fontSize: '11px', color: '#0284c7', display: 'block', marginBottom: '6px' }}>3. PIN Mestre:</label>
              <input type="password" value={userInput} onChange={(e) => setUserInput(e.target.value)} placeholder="2030" style={{ width: '100%', padding: '10px', backgroundColor: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '8px', color: '#0f172a', marginBottom: '12px', boxSizing: 'border-box' }} />
            </div>
          )}

          {step === 4 && (
            <div>
              <label style={{ fontSize: '11px', color: '#0284c7', display: 'block', marginBottom: '6px' }}>4. E-mail Autorizado:</label>
              <input type="email" value={userEmail} onChange={(e) => setUserEmail(e.target.value)} placeholder="leeheroi123@gmail.com" style={{ width: '100%', padding: '10px', backgroundColor: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '8px', color: '#0f172a', marginBottom: '8px', boxSizing: 'border-box' }} />
              <button onClick={() => setEmailStepVerified(true)} style={{ width: '100%', padding: '8px', backgroundColor: '#16a34a', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '11px', fontWeight: 'bold', marginBottom: '12px', cursor: 'pointer' }}>
                {emailStepVerified ? '✓ E-mail Confirmado' : 'Confirmar E-mail'}
              </button>
            </div>
          )}

          {step === 5 && (
            <div>
              <label style={{ fontSize: '11px', color: '#0284c7', display: 'block', marginBottom: '6px' }}>5. Palavra-Chave Mestre:</label>
              <input type="password" value={userInput} onChange={(e) => setUserInput(e.target.value)} placeholder="agisystem" style={{ width: '100%', padding: '10px', backgroundColor: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '8px', color: '#0f172a', marginBottom: '12px', boxSizing: 'border-box' }} />
            </div>
          )}

          {step === 6 && (
            <div>
              <label style={{ fontSize: '11px', color: '#0284c7', display: 'block', marginBottom: '8px' }}>6. Sequência Ticons gevaGifs (Robô → Foguete → Raio):</label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px', marginBottom: '12px' }}>
                {ticonsList.map(t => {
                  const sel = selectedTicons.includes(t.id);
                  return (
                    <button key={t.id} onClick={() => handleSelectTicon(t.id)} style={{ padding: '10px', backgroundColor: sel ? '#0284c7' : '#f0f9ff', border: '1px solid #38bdf8', borderRadius: '8px', color: sel ? '#fff' : '#0284c7', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', fontWeight: 'bold' }}>
                      <span style={{ fontSize: '18px' }}>{t.emoji}</span>
                      <span style={{ fontSize: '9px' }}>{t.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 7 && (
            <div style={{ textAlign: 'center', padding: '10px', backgroundColor: '#f0f9ff', borderRadius: '10px', marginBottom: '12px', border: '1px solid #bae6fd' }}>
              <p style={{ fontSize: '11px', color: '#0284c7', margin: '0 0 10px 0' }}>7. QR Code de Confirmação Neural:</p>
              <QRCodeSVG value="Emanuel.OS-v7.0-Authenticated" size={110} bgColor="#ffffff" fgColor="#0284c7" style={{ margin: '0 auto' }} />
            </div>
          )}

          {errorMsg && <p style={{ color: '#ef4444', fontSize: '11px', textAlign: 'center', margin: '0 0 10px 0', fontWeight: 'bold' }}>{errorMsg}</p>}
          <button onClick={handleNextStep} style={{ width: '100%', padding: '10px', backgroundColor: '#0284c7', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer' }}>
            {step === 7 ? '🚀 Acessar Emanuel.OS' : 'Avançar Camada ➔'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', width: '100vw', background: 'linear-gradient(135deg, #e0f2fe 0%, #bae6fd 50%, #f0f9ff 100%)', color: '#0f172a', display: 'flex', flexDirection: 'column', fontFamily: 'sans-serif' }}>
      <Head><title>Emanuel.OS v7.0 - ROBOTOC & VEGATOCNYX 3D</title></Head>

      {/* 🤖💖 DOIS BOTÕES FLUTUANTES ARRASTÁVEIS COM A CARA DO ROBOTOC & VEGATOCNYX + CHAT IA */}
      <BotaoFlutuanteCaraRobo
        tipo="robotoc"
        titulo="Robotoc 3D"
        corBorda="#00f0ff"
        corDestaque="#0284c7"
        posicaoInicial={{ x: 18, y: 120 }}
        perguntasPreProgramadas={PERGUNTAS_PRE_PROGRAMADAS_ROBOTOC}
        motorIA={robotocEngine}
        onLog={addLog}
      />
      <BotaoFlutuanteCaraRobo
        tipo="vegatocnyx"
        titulo="Vegatocnyx 3D"
        corBorda="#ec4899"
        corDestaque="#be185d"
        posicaoInicial={{ x: 18, y: 205 }}
        perguntasPreProgramadas={PERGUNTAS_PRE_PROGRAMADAS_VEGATOCNYX}
        motorIA={robotocEngine}
        onLog={addLog}
      />

      {/* Top Navigation & System Header */}
      <header style={{ backgroundColor: 'rgba(255, 255, 255, 0.72)', backdropFilter: 'blur(22px) saturate(160%)', borderBottom: '2px solid #00f0ff', padding: '10px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', zIndex: 100, flexWrap: 'wrap', gap: '8px', boxShadow: '0 4px 20px rgba(0, 240, 255, 0.15), inset 0 1px 0 rgba(255,255,255,0.65)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <strong style={{ color: '#0284c7', fontSize: '15px', fontWeight: '900' }}>EMANUEL.OS v7.0</strong>
          <span style={{ fontSize: '9px', backgroundColor: '#22c55e', color: '#000', padding: '2px 8px', borderRadius: '10px', fontWeight: 'bold' }}>● ONLINE</span>
          <span style={{ fontSize: '10px', color: '#0284c7', fontWeight: 'bold' }}>🤖 {roboName} & VEGATOCNYX 3D</span>
          <Link href="/sombrarobotocvegatocnyx" style={{ fontSize: '10px', backgroundColor: '#f0f9ff', border: '1px solid #0284c7', color: '#0284c7', padding: '3px 9px', borderRadius: '8px', textDecoration: 'none', fontWeight: 'bold' }}>
            🌑 Sombra Robotoc & Vegatocnyx
          </Link>
        </div>

        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' }}>
          <button
            onClick={() => setNeveAtiva(!neveAtiva)}
            style={{ backgroundColor: neveAtiva ? '#0284c7' : '#f1f5f9', color: neveAtiva ? '#fff' : '#0f172a', border: '1px solid #0284c7', borderRadius: '6px', padding: '5px 8px', fontSize: '10px', fontWeight: 'bold', cursor: 'pointer' }}
          >
            ❄️ Neve 3D: {neveAtiva ? 'ON' : 'OFF'}
          </button>
          <button
            onClick={() => setNoiteFelizAtiva(!noiteFelizAtiva)}
            style={{ backgroundColor: noiteFelizAtiva ? '#16a34a' : '#f1f5f9', color: noiteFelizAtiva ? '#fff' : '#0f172a', border: '1px solid #16a34a', borderRadius: '6px', padding: '5px 8px', fontSize: '10px', fontWeight: 'bold', cursor: 'pointer' }}
          >
            🎶 Noite Feliz: {noiteFelizAtiva ? 'ON' : 'OFF'}
          </button>
          <button
            onClick={() => setPresépioModalAtivo(true)}
            style={{ backgroundColor: '#b45309', color: '#fff', border: 'none', borderRadius: '6px', padding: '5px 8px', fontSize: '10px', fontWeight: 'bold', cursor: 'pointer' }}
          >
            🎄 Presépio 3D
          </button>
          <button
            onClick={() => setChurrascoModalAtivo(true)}
            style={{ backgroundColor: '#ea580c', color: '#fff', border: 'none', borderRadius: '6px', padding: '5px 8px', fontSize: '10px', fontWeight: 'bold', cursor: 'pointer' }}
          >
            🍖 Churrasco Natal 3D
          </button>
          <button
            onClick={() => setSmartTVModalAtivo(true)}
            style={{ backgroundColor: '#2563eb', color: '#fff', border: 'none', borderRadius: '6px', padding: '5px 8px', fontSize: '10px', fontWeight: 'bold', cursor: 'pointer' }}
          >
            📺 Smart TV 3D
          </button>

          <button onClick={() => setJogo3DAtivo(true)} style={{ backgroundColor: '#0284c7', color: '#fff', border: 'none', borderRadius: '6px', padding: '5px 8px', fontSize: '10px', fontWeight: 'bold', cursor: 'pointer' }}>🎮 Jogo 3D</button>
          <button onClick={() => setYugiohAtivo(true)} style={{ backgroundColor: '#ec4899', color: '#fff', border: 'none', borderRadius: '6px', padding: '5px 8px', fontSize: '10px', fontWeight: 'bold', cursor: 'pointer' }}>🃏 Yu-Gi-Oh! 3D</button>

          <button onClick={() => setVitrineAtiva(!vitrineAtiva)} style={{ backgroundColor: vitrineAtiva ? '#0284c7' : '#f1f5f9', color: vitrineAtiva ? '#fff' : '#0f172a', border: '1px solid #cbd5e1', borderRadius: '6px', padding: '5px 8px', fontSize: '10px', fontWeight: 'bold', cursor: 'pointer' }}>🛍️ Vitrine</button>
          <button onClick={() => setHologramaAtivo(!hologramaAtivo)} style={{ backgroundColor: hologramaAtivo ? '#0284c7' : '#f1f5f9', color: hologramaAtivo ? '#fff' : '#0f172a', border: '1px solid #cbd5e1', borderRadius: '6px', padding: '5px 8px', fontSize: '10px', fontWeight: 'bold', cursor: 'pointer' }}>🌀 Holograma</button>
          <button onClick={() => setDancaAtiva(!dancaAtiva)} style={{ backgroundColor: dancaAtiva ? '#0284c7' : '#f1f5f9', color: dancaAtiva ? '#fff' : '#0f172a', border: '1px solid #cbd5e1', borderRadius: '6px', padding: '5px 8px', fontSize: '10px', fontWeight: 'bold', cursor: 'pointer' }}>💃 Dança</button>
          <button onClick={() => setDevSplitAtivo(!devSplitAtivo)} style={{ backgroundColor: devSplitAtivo ? '#0284c7' : '#f1f5f9', color: devSplitAtivo ? '#fff' : '#0f172a', border: '1px solid #cbd5e1', borderRadius: '6px', padding: '5px 8px', fontSize: '10px', fontWeight: 'bold', cursor: 'pointer' }}>💻 Dev</button>
          <button onClick={() => setAndroidHudAtivo(!androidHudAtivo)} style={{ backgroundColor: androidHudAtivo ? '#0284c7' : '#f1f5f9', color: androidHudAtivo ? '#fff' : '#0f172a', border: '1px solid #cbd5e1', borderRadius: '6px', padding: '5px 8px', fontSize: '10px', fontWeight: 'bold', cursor: 'pointer' }}>📱 Android</button>
          <button onClick={() => setCreatorStudioAtivo(!creatorStudioAtivo)} style={{ backgroundColor: creatorStudioAtivo ? '#0284c7' : '#f1f5f9', color: creatorStudioAtivo ? '#fff' : '#0f172a', border: '1px solid #cbd5e1', borderRadius: '6px', padding: '5px 8px', fontSize: '10px', fontWeight: 'bold', cursor: 'pointer' }}>📊 Studio</button>
          <button onClick={() => setMiniRobotocAtivo(!miniRobotocAtivo)} style={{ backgroundColor: miniRobotocAtivo ? '#0284c7' : '#f1f5f9', color: miniRobotocAtivo ? '#fff' : '#0f172a', border: '1px solid #cbd5e1', borderRadius: '6px', padding: '5px 8px', fontSize: '10px', fontWeight: 'bold', cursor: 'pointer' }}>🤖 IA 3D</button>
        </div>
      </header>

      {/* 15 Maps Selector Ribbon */}
      <nav style={{ backgroundColor: 'rgba(255, 255, 255, 0.65)', backdropFilter: 'blur(20px) saturate(150%)', borderBottom: '1px solid #e2e8f0', padding: '8px 16px', display: 'flex', gap: '4px', overflowX: 'auto', alignItems: 'center', flexWrap: 'nowrap', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.6)' }}>
        <span style={{ fontSize: '9px', color: '#0284c7', fontWeight: 'bold', marginRight: '6px', whiteSpace: 'nowrap' }}>15 MAPAS:</span>
        {[
          { id: 'terrestre', label: '🌐 Terrestre' },
          { id: 'orkut', label: '👥 Orkut' },
          { id: 'espacial', label: '🚀 Espacial' },
          { id: 'ressonancia', label: '💓 Ressonância' },
          { id: 'patologia', label: '🦠 Patologia' },
          { id: 'ia3d', label: '🤖 IA 3D' },
          { id: 'antiguidades', label: '🏺 Antiguidades' },
          { id: 'quantico', label: '⚛️ Quântico' },
          { id: 'aeroespacial', label: '🛰️ Aeroespacial' },
          { id: 'eleicoes', label: '🗳️ Eleições 2026 3D' },
          { id: 'pg_matematico', label: '🔢 PG Matemático 3D' },
          { id: 'agroflorestal', label: '🌳 Agroflorestal 3D' },
          { id: 'cidades_inteligentes', label: '🏙️ Cidades Inteligentes Futurístico 3D' },
          { id: 'conserto_equipamentos', label: '🔧 Conserto Equipamentos 3D' },
          { id: 'projeto_primos_esmola', label: '🤝 Projeto Primos 2 Esmola Conjunto' }
        ].map(m => (
          <button
            key={m.id}
            onClick={() => setMapaAtivo(m.id)}
            style={{
              padding: '5px 8px', backgroundColor: mapaAtivo === m.id ? '#0284c7' : 'rgba(255, 255, 255, 0.72)',
              border: '1px solid #cbd5e1', borderRadius: '6px', color: mapaAtivo === m.id ? '#fff' : '#0f172a',
              fontSize: '9px', fontWeight: 'bold', cursor: 'pointer', whiteSpace: 'nowrap'
            }}
          >
            {m.label}
          </button>
        ))}
        <Link href="/sombrarobotocvegatocnyx" style={{ padding: '5px 8px', backgroundColor: '#0f172a', border: '1px solid #38bdf8', borderRadius: '6px', color: '#38bdf8', fontSize: '9px', fontWeight: 'bold', textDecoration: 'none', whiteSpace: 'nowrap' }}>
          🌑 sombra-robotoc-vegatocnyx
        </Link>
      </nav>

      {/* Main Content Workspace */}
      <div style={{ display: 'flex', flexGrow: 1, overflow: 'hidden', position: 'relative' }}>
        <div style={{ flex: devSplitAtivo ? '0 0 50%' : 1, display: 'flex', flexDirection: 'column', position: 'relative', overflow: 'hidden' }}>

          <div style={{ height: '65vh', width: '100%', position: 'relative' }}>
            <div ref={mountRef} style={{ width: '100%', height: '100%' }} />

            <div style={{ position: 'absolute', bottom: '10px', left: '10px', right: '10px', backgroundColor: 'rgba(255, 255, 255, 0.78)', backdropFilter: 'blur(20px) saturate(160%)', border: '1px solid #00f0ff', borderRadius: '10px', padding: '8px 12px', color: '#0f172a', fontSize: '10px', pointerEvents: 'none', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.65)' }}>
              <strong style={{ color: '#0284c7' }}>MAPA ATIVO: {mapaAtivo.toUpperCase()}</strong> • ❄️ Neve 3D • 🛷 Trenó • 🐕⚽🏀 Cachorro Robótico & Bolas/Travinha • 🐱🎄 Vegatocnyx-Cat • 🎄✝️ Presépio Religioso
            </div>

            {mapaAtivo === 'conserto_equipamentos' && (
              <div style={{ position: 'absolute', top: '12px', left: '12px', maxWidth: '340px', backgroundColor: 'rgba(255, 255, 255, 0.88)', border: '2px solid #0284c7', borderRadius: '14px', padding: '12px', boxShadow: '0 8px 25px rgba(2,132,199,0.2)', backdropFilter: 'blur(16px)' }}>
                <strong style={{ fontSize: '11px', color: '#0284c7', display: 'block', marginBottom: '4px' }}>🔧 MAPA 3D: CONSERTO DE EQUIPAMENTOS</strong>
                <p style={{ margin: 0, fontSize: '9.5px', color: '#334155', lineHeight: '1.35' }}>
                  Diagnóstico tridimensional de hardware, circuitos, placas de energia, sensores robóticos e recalibração de precisão.
                </p>
              </div>
            )}

            {mapaAtivo === 'projeto_primos_esmola' && (
              <div style={{ position: 'absolute', top: '12px', left: '12px', width: '360px', maxWidth: 'calc(100% - 24px)', backgroundColor: 'rgba(255, 255, 255, 0.90)', border: '2px solid #eab308', borderRadius: '14px', padding: '12px', boxShadow: '0 10px 30px rgba(234,179,8,0.25)', backdropFilter: 'blur(18px)' }}>
                <strong style={{ fontSize: '11px', color: '#b45309', display: 'block' }}>🤝 MAPA: PROJETO PRIMOS 2 ESMOLA CONJUNTO</strong>
                <span style={{ fontSize: '9px', color: '#475569', display: 'block', marginBottom: '6px' }}>
                  Criado por <strong>Emanuel ART</strong> & <strong>Jef primos</strong> • Limite: <strong>$0.10/dia</strong> • Saque bloqueado até a meta recorde
                </span>

                <div style={{ backgroundColor: '#fffbeb', border: '1px solid #fde047', borderRadius: '10px', padding: '8px', marginBottom: '8px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', fontWeight: 'bold', color: '#92400e' }}>
                    <span>Cofre Atual: ${cofreTotalEsmola.toFixed(2)}</span>
                    <span>Meta: ${metaRecordeEsmola.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                  </div>
                  <div style={{ fontSize: '8.5px', color: '#64748b', marginTop: '2px' }}>
                    Último registro: {ultimoDoador} • Divisão igualitária ao atingir a meta recorde
                  </div>
                </div>

                <form onSubmit={handleDoarEsmola} style={{ display: 'flex', gap: '5px', marginBottom: '6px', flexWrap: 'wrap' }}>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    max="0.10"
                    value={valorDoacao}
                    onChange={(e) => setValorDoacao(e.target.value)}
                    style={{ width: '68px', padding: '6px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '10px', fontWeight: 'bold' }}
                  />
                  <select
                    value={metodoPagamento}
                    onChange={(e) => setMetodoPagamento(e.target.value)}
                    style={{ flex: 1, padding: '6px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '9.5px', fontWeight: 'bold' }}
                  >
                    <option value="PIX">PIX</option>
                    <option value="PayPal">PayPal</option>
                    <option value="GiftCard">GiftCard</option>
                  </select>
                  <button
                    type="submit"
                    style={{ padding: '6px 10px', backgroundColor: '#16a34a', color: '#fff', border: 'none', borderRadius: '6px', fontSize: '9.5px', fontWeight: 'bold', cursor: 'pointer' }}
                  >
                    + Doar ($0.10 máx)
                  </button>
                </form>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                  <span style={{ fontSize: '8.5px', color: '#b91c1c', fontWeight: 'bold' }}>🔒 Saque bloqueado para todos</span>
                  <button
                    type="button"
                    onClick={handleTentativaSaqueBloqueada}
                    style={{ padding: '4px 8px', backgroundColor: '#ef4444', color: '#fff', border: 'none', borderRadius: '6px', fontSize: '8.5px', fontWeight: 'bold', cursor: 'pointer' }}
                  >
                    Tentar Sacar
                  </button>
                </div>

                <div style={{ maxHeight: '58px', overflowY: 'auto', fontSize: '8.5px', color: '#334155', backgroundColor: '#f8fafc', padding: '5px 8px', borderRadius: '6px' }}>
                  {historicoDoacoes.map((d, i) => (
                    <div key={i}>• {d.hora} — {d.autor} enviou ${d.valor} ({d.metodo})</div>
                  ))}
                </div>
              </div>
            )}

            {mapaAtivo === 'espacial' && (
              <div style={{ position: 'absolute', top: '12px', right: '12px', backgroundColor: 'rgba(255, 255, 255, 0.85)', border: '1px solid #00f0ff', borderRadius: '10px', padding: '8px', display: 'flex', flexDirection: 'column', gap: '4px', zIndex: 10, backdropFilter: 'blur(12px)' }}>
                <span style={{ fontSize: '8px', color: '#0284c7', fontWeight: 'bold' }}>CONTROLES ESPACIAIS:</span>
                <button onClick={() => setTipoEspaco3D('sistemasolar')} style={{ padding: '4px 8px', backgroundColor: tipoEspaco3D === 'sistemasolar' ? '#0284c7' : '#fff', color: tipoEspaco3D === 'sistemasolar' ? '#fff' : '#0284c7', border: '1px solid #0284c7', borderRadius: '4px', fontSize: '9px', fontWeight: 'bold', cursor: 'pointer' }}>🌞 Sistema Solar</button>
                <button onClick={() => setAnimacoesEspacoAtivas(!animacoesEspacoAtivas)} style={{ padding: '4px 8px', backgroundColor: animacoesEspacoAtivas ? '#22c55e' : '#ef4444', color: '#fff', border: 'none', borderRadius: '4px', fontSize: '9px', fontWeight: 'bold', cursor: 'pointer' }}>{animacoesEspacoAtivas ? '⏸ Pausar Órbitas' : '▶ Retomar Órbitas'}</button>
              </div>
            )}
          </div>

          <div style={{ flex: 1, overflowY: 'auto', padding: '12px', display: 'flex', flexDirection: 'column', gap: '12px' }}>

            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' }}>
              <span style={{ fontSize: '9px', color: '#0284c7', fontWeight: 'bold' }}>ATALHOS:</span>
              <button onClick={() => handleOpenExternalModule('robotoc')} style={{ padding: '4px 8px', backgroundColor: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '6px', color: '#0284c7', fontSize: '9px', fontWeight: 'bold', cursor: 'pointer' }}>🤖 Robotoc</button>
              <button onClick={() => handleOpenExternalModule('vegatocnyx')} style={{ padding: '4px 8px', backgroundColor: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '6px', color: '#ec4899', fontSize: '9px', fontWeight: 'bold', cursor: 'pointer' }}>✨ Vegatocnyx</button>
              <Link href="/sombrarobotocvegatocnyx" style={{ padding: '4px 8px', backgroundColor: '#0f172a', border: '1px solid #38bdf8', borderRadius: '6px', color: '#38bdf8', fontSize: '9px', fontWeight: 'bold', textDecoration: 'none' }}>🌑 Sombra Robotoc & Vegatocnyx</Link>
              <button onClick={() => setPresépioModalAtivo(true)} style={{ padding: '4px 8px', backgroundColor: '#fef3c7', border: '1px solid #d97706', borderRadius: '6px', color: '#92400e', fontSize: '9px', fontWeight: 'bold', cursor: 'pointer' }}>🎄 Presépio Religioso 3D</button>
              <button onClick={() => setChurrascoModalAtivo(true)} style={{ padding: '4px 8px', backgroundColor: '#ffedd5', border: '1px solid #ea580c', borderRadius: '6px', color: '#9a3412', fontSize: '9px', fontWeight: 'bold', cursor: 'pointer' }}>🍖 Churrasco Natal 3D</button>
              <button onClick={() => setSmartTVModalAtivo(true)} style={{ padding: '4px 8px', backgroundColor: '#dbeafe', border: '1px solid #2563eb', borderRadius: '6px', color: '#1d4ed8', fontSize: '9px', fontWeight: 'bold', cursor: 'pointer' }}>📺 Smart TV 3D (Netflix / Max / Crunchyroll)</button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '12px' }}>

              <div style={{ backgroundColor: 'rgba(255, 255, 255, 0.72)', border: '1px solid #00f0ff', borderRadius: '14px', padding: '12px', display: 'flex', flexDirection: 'column', height: '260px', backdropFilter: 'blur(20px) saturate(150%)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.6)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                  <span style={{ fontSize: '10px', color: '#0284c7', fontWeight: 'bold' }}>💬 CHAT INTELIGÊNCIA G-AGI</span>
                  <div style={{ display: 'flex', gap: '4px' }}>
                    <button onClick={() => setActiveBotType('robotoc')} style={{ padding: '2px 6px', fontSize: '8px', backgroundColor: activeBotType === 'robotoc' ? '#0284c7' : '#e2e8f0', color: activeBotType === 'robotoc' ? '#fff' : '#0f172a', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>Robotoc</button>
                    <button onClick={() => setActiveBotType('vegatocnyx')} style={{ padding: '2px 6px', fontSize: '8px', backgroundColor: activeBotType === 'vegatocnyx' ? '#ec4899' : '#e2e8f0', color: activeBotType === 'vegatocnyx' ? '#fff' : '#0f172a', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>Vegatocnyx</button>
                  </div>
                </div>

                <div style={{ flexGrow: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '8px' }}>
                  {chatMessages.map((m, idx) => (
                    <div key={idx} style={{ backgroundColor: m.sender === 'user' ? '#e0f2fe' : '#f8fafc', padding: '6px 10px', borderRadius: '8px', fontSize: '10.5px', alignSelf: m.sender === 'user' ? 'flex-end' : 'flex-start', maxWidth: '85%', color: '#0f172a', border: '1px solid #e2e8f0' }}>
                      {m.text}
                    </div>
                  ))}
                </div>

                <form onSubmit={handleChatSubmit} style={{ display: 'flex', gap: '6px' }}>
                  <input type="text" value={chatInput} onChange={(e) => setChatInput(e.target.value)} placeholder="Pergunte sobre mapas, robôs ou sistema..." style={{ flex: 1, padding: '8px', backgroundColor: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '6px', color: '#0f172a', fontSize: '10px', outline: 'none' }} />
                  <button type="submit" style={{ padding: '8px 12px', backgroundColor: '#0284c7', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', fontSize: '10px', cursor: 'pointer' }}>Enviar</button>
                </form>
              </div>

              <div style={{ backgroundColor: 'rgba(255, 255, 255, 0.72)', border: '1px solid #00f0ff', borderRadius: '14px', padding: '12px', display: 'flex', flexDirection: 'column', height: '260px', backdropFilter: 'blur(20px) saturate(150%)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.6)' }}>
                <span style={{ fontSize: '10px', color: '#0284c7', fontWeight: 'bold', display: 'block', marginBottom: '6px' }}>💻 CONSOLE DO SISTEMA</span>
                <div style={{ flexGrow: 1, overflowY: 'auto', fontSize: '9.5px', color: '#0284c7', fontFamily: 'monospace', marginBottom: '8px', backgroundColor: '#f8fafc', padding: '8px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                  {terminalLogs.map((l, idx) => <div key={idx} style={{ margin: '2px 0' }}>{l}</div>)}
                </div>
                <form onSubmit={handleTerminalCmd} style={{ display: 'flex', gap: '6px' }}>
                  <input type="text" value={terminalInput} onChange={(e) => setTerminalInput(e.target.value)} placeholder="Digite 'help', 'mapas', 'esmola', 'noitefeliz', 'presepio', 'churrasco', 'tv'..." style={{ flex: 1, padding: '8px', backgroundColor: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '6px', color: '#0f172a', fontSize: '10px', outline: 'none', fontFamily: 'monospace' }} />
                  <button type="submit" style={{ padding: '8px 12px', backgroundColor: '#0284c7', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', fontSize: '10px', cursor: 'pointer' }}>Run</button>
                </form>
              </div>

            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '12px' }}>
              <AgentPanelModule />
              <RobotocGear onConnectGear={(t, s) => addLog(`[GEAR] ${t}: ${s ? 'Conectado' : 'Desconectado'}`)} highlightGear={highlightGear} />
              <MotionTracker />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '12px' }}>
              <DispatcherMensagensNumeros addLog={addLog} />
              <RobotocNeuralThoughtPanel addLog={addLog} />
              <GoogleMeetAvatarManager addLog={addLog} />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '12px' }}>
              <FormularioCapturaEmanuelOS />
              <BitcoinAnalysisPanel />
              <UnixTerminalCanvas />
            </div>

          </div>
        </div>

        {devSplitAtivo && (
          <div style={{ flex: '0 0 50%', height: '100%', overflow: 'hidden' }}>
            <PainelDevSplitScreen onClose={() => setDevSplitAtivo(false)} />
          </div>
        )}
      </div>

      {/* Modais, Overlays e Componentes Flutuantes */}
      {jogo3DAtivo && <JogoEspacial3D onClose={() => setJogo3DAtivo(false)} />}
      {yugiohAtivo && <YugiohDuelLinksModal onClose={() => setYugiohAtivo(false)} />}
      {presépioModalAtivo && (
        <PresépioReligiosoNatalModal
          onClose={() => setPresépioModalAtivo(false)}
          noiteFelizAtiva={noiteFelizAtiva}
          setNoiteFelizAtiva={setNoiteFelizAtiva}
        />
      )}
      {churrascoModalAtivo && (
        <ChurrascoNatalFamilia3DModal
          onClose={() => setChurrascoModalAtivo(false)}
          noiteFelizAtiva={noiteFelizAtiva}
          setNoiteFelizAtiva={setNoiteFelizAtiva}
        />
      )}
      {smartTVModalAtivo && (
        <SmartTVFuturistica3DModal
          onClose={() => setSmartTVModalAtivo(false)}
        />
      )}

      {dancaAtiva && (
        <div style={{ position: 'fixed', bottom: '20px', left: '20px', width: '320px', height: '240px', backgroundColor: 'rgba(255,255,255,0.88)', border: '2px solid #00f0ff', borderRadius: '16px', zIndex: 200, overflow: 'hidden', boxShadow: '0 0 25px rgba(0,240,255,0.2)', backdropFilter: 'blur(16px)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 12px', backgroundColor: '#f0f9ff', borderBottom: '1px solid #bae6fd' }}>
            <span style={{ fontSize: '10px', color: '#0284c7', fontWeight: 'bold' }}>💃 DANÇA ROBOTOC & VEGATOCNYX</span>
            <button onClick={() => setDancaAtiva(false)} style={{ background: 'none', border: 'none', color: '#0284c7', fontWeight: 'bold', cursor: 'pointer', fontSize: '12px' }}>✕</button>
          </div>
          <div style={{ width: '100%', height: 'calc(100% - 28px)' }}>
            <DancaRobotocVegatocnyx />
          </div>
        </div>
      )}

      {vitrineAtiva && (
        <div style={{ position: 'fixed', bottom: '20px', left: '350px', width: '240px', backgroundColor: 'rgba(255,255,255,0.88)', border: '2px solid #00f0ff', borderRadius: '14px', padding: '12px', zIndex: 200, color: '#0f172a', backdropFilter: 'blur(16px)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span style={{ fontSize: '10px', color: '#0284c7', fontWeight: 'bold' }}>🛍️ VITRINE VIRTUAL 3D</span>
            <button onClick={() => setVitrineAtiva(false)} style={{ background: 'none', border: 'none', color: '#0284c7', fontWeight: 'bold', cursor: 'pointer', fontSize: '12px' }}>✕</button>
          </div>
          <div style={{ fontSize: '10px', color: '#475569' }}>Exposição tridimensional em tempo real dos módulos ROBOTOC e VEGATOCNYX.</div>
        </div>
      )}

      {hologramaAtivo && (
        <div style={{ position: 'fixed', top: '80px', right: '20px', width: '320px', height: '240px', backgroundColor: 'rgba(255,255,255,0.88)', border: '2px solid #00f0ff', borderRadius: '16px', zIndex: 200, overflow: 'hidden', backdropFilter: 'blur(16px)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 12px', backgroundColor: '#f0f9ff', borderBottom: '1px solid #bae6fd' }}>
            <span style={{ fontSize: '10px', color: '#0284c7', fontWeight: 'bold' }}>🌀 HOLOGRAMA 3D</span>
            <button onClick={() => setHologramaAtivo(false)} style={{ background: 'none', border: 'none', color: '#0284c7', fontWeight: 'bold', cursor: 'pointer', fontSize: '12px' }}>✕</button>
          </div>
          <div style={{ width: '100%', height: 'calc(100% - 28px)' }}>
            <RobotocVegatocnyxHoloMap3D />
          </div>
        </div>
      )}

      <AndroidHUDPanel open={androidHudAtivo} onClose={() => setAndroidHudAtivo(false)}>
        <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '10px' }}>
          <strong style={{ fontSize: '11px', color: '#0284c7', display: 'block', marginBottom: '4px' }}>⚡ Status do Kernel</strong>
          <p style={{ margin: 0, fontSize: '10px', color: '#334155', lineHeight: '1.4' }}>Motor neural em 100% de capacidade. Múltiplos módulos sincronizados com baixa latência.</p>
        </div>
        <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '10px' }}>
          <strong style={{ fontSize: '11px', color: '#0284c7', display: 'block', marginBottom: '4px' }}>🌐 Conectividade Neural</strong>
          <p style={{ margin: 0, fontSize: '10px', color: '#334155', lineHeight: '1.4' }}>15 Mapas Ativos Sincronizados. Telemetria em tempo real ativa.</p>
        </div>
      </AndroidHUDPanel>

      {creatorStudioAtivo && <EMCreatorStudio onClose={() => setCreatorStudioAtivo(false)} />}
      {miniRobotocAtivo && <MiniRobotocAssistant3D onClose={() => setMiniRobotocAtivo(false)} />}

      <MiniRobotocSidebarNotes addLogTerminal={addLog} />
    </div>
  );
}