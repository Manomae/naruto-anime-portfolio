import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import * as THREE from 'three';

/**
- Cria o Mapa 3D Completo de Patologia (2 andares, ponte de vidro, escadas,
- bancadas detalhadas, microscópios, centrífugas, computadores, papelada e o robô Robotoc).
- Estética: Branco, Níquel Metálico e Azul/Ciano Brilhante.
 */
export function criarMapaPatologia(scene) {
    const grupoPatologia = new THREE.Group();
    grupoPatologia.name = 'MapaPatologia3D';

    // --- PALETA DE MATERIAIS (Branco, Níquel e Azul/Ciano) ---
    const matBrancoPiso = new THREE.MeshStandardMaterial({ color: 0xf4f8fc, roughness: 0.25, metalness: 0.1 });
    const matBrancoParede = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4, metalness: 0.05 });
    const matNiquel = new THREE.MeshStandardMaterial({ color: 0xb8c4d0, roughness: 0.25, metalness: 0.85 });
    const matNiquelEscuro = new THREE.MeshStandardMaterial({ color: 0x4a5568, roughness: 0.35, metalness: 0.8 });
    const matAzulNeon = new THREE.MeshStandardMaterial({
        color: 0x00d8ff,
        emissive: 0x00aaff,
        emissiveIntensity: 1.4,
        roughness: 0.2
    });
    const matAzulEscuro = new THREE.MeshStandardMaterial({ color: 0x004488, roughness: 0.3, metalness: 0.5 });
    const matVidro = new THREE.MeshPhysicalMaterial({
        color: 0xaeeeff,
        transparent: true,
        opacity: 0.38,
        roughness: 0.08,
        metalness: 0.1,
        transmission: 0.6
    });
    const matPapel = new THREE.MeshStandardMaterial({ color: 0xfdfdfd, roughness: 0.85 });

    // --- ILUMINAÇÃO DEDICADA ---
    const luzAmbiente = new THREE.AmbientLight(0xdff4ff, 0.75);
    grupoPatologia.add(luzAmbiente);

    const luzTeto1 = new THREE.PointLight(0xffffff, 1.3, 45);
    luzTeto1.position.set(-8, 11, 0);
    grupoPatologia.add(luzTeto1);

    const luzTeto2 = new THREE.PointLight(0x88e5ff, 1.2, 45);
    luzTeto2.position.set(8, 11, 0);
    grupoPatologia.add(luzTeto2);

    // --- ESTRUTURA: PISO 1º ANDAR, PAREDES E 2º ANDAR (MEZANINO) ---
    const pisoTerreo = new THREE.Mesh(new THREE.BoxGeometry(34, 0.5, 26), matBrancoPiso);
    pisoTerreo.position.set(0, -0.25, 0);
    pisoTerreo.receiveShadow = true;
    grupoPatologia.add(pisoTerreo);

    // Linhas luminosas no piso térreo
    for (let x = -14; x <= 14; x += 7) {
        const faixa = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.02, 24), matAzulNeon);
        faixa.position.set(x, 0.01, 0);
        grupoPatologia.add(faixa);
    }

    // Paredes periféricas (Fundo e Laterais)
    const paredeFundo = new THREE.Mesh(new THREE.BoxGeometry(34, 12, 0.5), matBrancoParede);
    paredeFundo.position.set(0, 6, -13);
    grupoPatologia.add(paredeFundo);

    const paredeEsq = new THREE.Mesh(new THREE.BoxGeometry(0.5, 12, 26), matBrancoParede);
    paredeEsq.position.set(-17, 6, 0);
    grupoPatologia.add(paredeEsq);

    const paredeDir = new THREE.Mesh(new THREE.BoxGeometry(0.5, 12, 26), matBrancoParede);
    paredeDir.position.set(17, 6, 0);
    grupoPatologia.add(paredeDir);

    // Frisos azuis nas paredes
    const frisoFundo = new THREE.Mesh(new THREE.BoxGeometry(33.5, 0.25, 0.6), matAzulNeon);
    frisoFundo.position.set(0, 5.2, -12.9);
    grupoPatologia.add(frisoFundo);

    // --- 2º ANDAR: PLATAFORMAS E PONTE DE VIDRO ---
    const altura2Andar = 5.2;

    // Plataforma Esquerda (2º Andar)
    const platEsq = new THREE.Mesh(new THREE.BoxGeometry(10, 0.4, 24), matBrancoPiso);
    platEsq.position.set(-11.5, altura2Andar, -0.5);
    grupoPatologia.add(platEsq);

    // Plataforma Direita (2º Andar)
    const platDir = new THREE.Mesh(new THREE.BoxGeometry(10, 0.4, 24), matBrancoPiso);
    platDir.position.set(11.5, altura2Andar, -0.5);
    grupoPatologia.add(platDir);

    // Ponte de Vidro conectando as duas plataformas do 2º andar
    const ponteVidro = new THREE.Mesh(new THREE.BoxGeometry(13, 0.25, 4.5), matVidro);
    ponteVidro.position.set(0, altura2Andar, -4);
    grupoPatologia.add(ponteVidro);

    // Estrutura metálica e neon da Ponte de Vidro
    [-6.1, -1.9].forEach(zPos => {
        const viga = new THREE.Mesh(new THREE.BoxGeometry(13.2, 0.3, 0.25), matNiquel);
        viga.position.set(0, altura2Andar, zPos);
        grupoPatologia.add(viga);

        const guardaCorpo = new THREE.Mesh(new THREE.BoxGeometry(13.2, 1.1, 0.08), matVidro);
        guardaCorpo.position.set(0, altura2Andar + 0.65, zPos);
        grupoPatologia.add(guardaCorpo);

        const corrimaoNeon = new THREE.Mesh(new THREE.BoxGeometry(13.2, 0.08, 0.14), matAzulNeon);
        corrimaoNeon.position.set(0, altura2Andar + 1.2, zPos);
        grupoPatologia.add(corrimaoNeon);
    });

    // Guarda-corpos das bordas internas do 2º andar
    const guardaEsq = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.1, 24), matVidro);
    guardaEsq.position.set(-6.55, altura2Andar + 0.65, -0.5);
    grupoPatologia.add(guardaEsq);

    const guardaDir = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.1, 24), matVidro);
    guardaDir.position.set(6.55, altura2Andar + 0.65, -0.5);
    grupoPatologia.add(guardaDir);

    // --- ESCADAS DE ACESSO AO 2º ANDAR ---
    function criarEscada(xBase, zBase, rotY = 0) {
        const escada = new THREE.Group();
        const degraus = 14;
        const alturaDegrau = altura2Andar / degraus;
        const profDegrau = 0.45;

        for (let i = 0; i < degraus; i++) {
            const degrau = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.14, profDegrau), matBrancoPiso);
            degrau.position.set(0, (i + 1) * alturaDegrau, -i * profDegrau);
            escada.add(degrau);

            const bordaNeon = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.04, 0.06), matAzulNeon);
            bordaNeon.position.set(0, (i + 1) * alturaDegrau + 0.06, -i * profDegrau + profDegrau / 2);
            escada.add(bordaNeon);
        }

        // Longarinas laterais de níquel
        [-1.25, 1.25].forEach(lx => {
            const viga = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.35, 8.2), matNiquel);
            viga.position.set(lx, altura2Andar / 2, -3.1);
            viga.rotation.x = Math.atan2(altura2Andar, degraus * profDegrau);
            escada.add(viga);
        });

        escada.position.set(xBase, 0, zBase);
        escada.rotation.y = rotY;
        return escada;
    }

    grupoPatologia.add(criarEscada(-13.5, 9.5, 0));
    grupoPatologia.add(criarEscada(13.5, 9.5, 0));

    // --- FUNÇÕES DE MOBILIÁRIO E EQUIPAMENTOS 3D DETALHADOS ---

    // 1. Computador 3D completo (Monitor curvo/widescreen, base, teclado, mouse, gabinete)
    function criarComputador3D(x, y, z, rotY = 0) {
        const pc = new THREE.Group();
        // Base e haste
        const base = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.03, 0.25), matNiquel);
        const haste = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.32, 0.06), matNiquel);
        haste.position.set(0, 0.16, -0.06);
        pc.add(base, haste);

        // Monitor
        const moldura = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.48, 0.05), matBrancoParede);
        moldura.position.set(0, 0.42, -0.03);
        const tela = new THREE.Mesh(new THREE.BoxGeometry(0.79, 0.42, 0.01), matAzulNeon);
        tela.position.set(0, 0.42, 0.002);
        pc.add(moldura, tela);

        // Teclado
        const teclado = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.02, 0.17), matNiquel);
        teclado.position.set(0, 0.01, 0.22);
        pc.add(teclado);

        // Mouse
        const mouse = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.03, 0.12), matBrancoParede);
        mouse.position.set(0.34, 0.015, 0.22);
        const ledMouse = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.032, 0.06), matAzulNeon);
        ledMouse.position.set(0.34, 0.016, 0.22);
        pc.add(mouse, ledMouse);

        // CPU / Gabinete lateral
        const torre = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.52, 0.48), matNiquelEscuro);
        torre.position.set(-0.62, 0.26, -0.05);
        const faixaTorre = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.44, 0.03), matAzulNeon);
        faixaTorre.position.set(-0.5, 0.26, 0.19);
        pc.add(torre, faixaTorre);

        pc.position.set(x, y, z);
        pc.rotation.y = rotY;
        return pc;
    }

    // 2. Papeladas, Prontuários e Arquivos 3D
    function criarPapeladaEArquivos(x, y, z) {
        const grp = new THREE.Group();
        // Pilha de folhas
        for (let i = 0; i < 6; i++) {
            const folha = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.008, 0.34), matPapel);
            folha.position.set(0, i * 0.009, 0);
            folha.rotation.y = (i % 2 === 0 ? 1 : -1) * 0.08;
            grp.add(folha);
        }
        // Pastas de arquivo (azul e branca)
        const pasta1 = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.04, 0.36), matAzulEscuro);
        pasta1.position.set(0.34, 0.02, 0.04);
        pasta1.rotation.y = -0.15;
        const pasta2 = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.035, 0.36), matNiquel);
        pasta2.position.set(0.35, 0.058, 0.02);
        pasta2.rotation.y = 0.1;

        // Organizador vertical de arquivos
        const suporte = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.32, 0.28), matNiquel);
        suporte.position.set(-0.36, 0.16, -0.05);
        for (let j = -1; j <= 1; j++) {
            const dossie = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.34, 0.25), j === 0 ? matAzulNeon : matPapel);
            dossie.position.set(-0.36 + j * 0.09, 0.18, -0.04);
            grp.add(dossie);
        }

        grp.add(pasta1, pasta2, suporte);
        grp.position.set(x, y, z);
        return grp;
    }

    // 3. Microscópio Digital 3D e Rack de Tubos de Ensaio
    function criarEquipamentoPatologia(x, y, z) {
        const labItem = new THREE.Group();

        // Base do Microscópio
        const base = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.06, 0.42), matBrancoParede);
        base.position.y = 0.03;
        const braco = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.45, 0.1), matNiquel);
        braco.position.set(0, 0.25, -0.12);
        const platina = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.03, 0.22), matNiquelEscuro);
        platina.position.set(0, 0.2, 0.02);
        const cabeca = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.22, 16), matBrancoParede);
        cabeca.position.set(0, 0.46, 0);
        const ocular = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.14, 12), matAzulNeon);
        ocular.position.set(0, 0.58, 0.05);
        ocular.rotation.x = 0.45;
        labItem.add(base, braco, platina, cabeca, ocular);

        // Estante de Tubos de Ensaio (Patologia)
        const rack = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.12, 0.14), matNiquel);
        rack.position.set(0.45, 0.06, 0.05);
        labItem.add(rack);

        for (let t = -2; t <= 2; t++) {
            const tubo = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.22, 12), matVidro);
            tubo.position.set(0.45 + t * 0.06, 0.14, 0.05);
            const amostra = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.1, 12), matAzulNeon);
            amostra.position.set(0.45 + t * 0.06, 0.09, 0.05);
            labItem.add(tubo, amostra);
        }

        labItem.position.set(x, y, z);
        return labItem;
    }

    // 4. Bancada de Laboratório completa com gaveteiros e itens
    function criarBancadaCompleta(x, y, z, largura = 4.6, rotY = 0) {
        const bancada = new THREE.Group();
        const alturaMesa = 0.92;

        // Tampo branco brilhante com borda azul
        const tampo = new THREE.Mesh(new THREE.BoxGeometry(largura, 0.08, 1.4), matBrancoParede);
        tampo.position.y = alturaMesa;
        const bordaNeon = new THREE.Mesh(new THREE.BoxGeometry(largura + 0.02, 0.03, 1.42), matAzulNeon);
        bordaNeon.position.y = alturaMesa - 0.03;
        bancada.add(tampo, bordaNeon);

        // Gaveteiros laterais em níquel
        [-largura / 2 + 0.45, largura / 2 - 0.45].forEach(gx => {
            const gabinete = new THREE.Mesh(new THREE.BoxGeometry(0.75, alturaMesa - 0.04, 1.25), matNiquel);
            gabinete.position.set(gx, (alturaMesa - 0.04) / 2, 0);
            bancada.add(gabinete);
        });

        // Itens sobre a bancada
        bancada.add(criarComputador3D(-largura * 0.25, alturaMesa + 0.04, -0.1, 0));
        bancada.add(criarEquipamentoPatologia(0.25, alturaMesa + 0.04, 0.05));
        bancada.add(criarPapeladaEArquivos(largura * 0.3, alturaMesa + 0.04, 0.12));

        bancada.position.set(x, y, z);
        bancada.rotation.y = rotY;
        return bancada;
    }

    // Populando 1º e 2º andares com bancadas
    grupoPatologia.add(criarBancadaCompleta(-8, 0, -5, 5.2, 0));
    grupoPatologia.add(criarBancadaCompleta(8, 0, -5, 5.2, 0));
    grupoPatologia.add(criarBancadaCompleta(-8, 0, 2.5, 5.2, Math.PI));
    grupoPatologia.add(criarBancadaCompleta(8, 0, 2.5, 5.2, Math.PI));

    // Bancadas no 2º Andar
    grupoPatologia.add(criarBancadaCompleta(-11.5, altura2Andar + 0.2, -5, 4.8, Math.PI / 2));
    grupoPatologia.add(criarBancadaCompleta(11.5, altura2Andar + 0.2, -5, 4.8, -Math.PI / 2));

    // --- MÁQUINAS DE ANÁLISE PATOLÓGICA AUTOMATIZADA (3D) ---
    function criarAnalisadorPatologia3D(x, y, z) {
        const maq = new THREE.Group();
        const corpo = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.1, 1.6), matBrancoParede);
        corpo.position.y = 1.05;
        const baseNiquel = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.25, 1.7), matNiquelEscuro);
        baseNiquel.position.y = 0.125;

        // Câmara de análise transparente iluminada
        const visor = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.85, 0.1), matVidro);
        visor.position.set(-0.3, 1.35, 0.8);
        const nucleoAzul = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.65, 20), matAzulNeon);
        nucleoAzul.position.set(-0.3, 1.3, 0.35);

        // Painel touch lateral
        const painel = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.8, 0.08), matAzulNeon);
        painel.position.set(0.85, 1.35, 0.81);

        maq.add(corpo, baseNiquel, visor, nucleoAzul, painel);
        maq.position.set(x, y, z);
        return maq;
    }

    grupoPatologia.add(criarAnalisadorPatologia3D(0, 0, -10.5));
    grupoPatologia.add(criarAnalisadorPatologia3D(-5.5, 0, -10.5));
    grupoPatologia.add(criarAnalisadorPatologia3D(5.5, 0, -10.5));

    // --- ROBÔ 3D: ROBOTOC (Branco, Níquel e Azul/Ciano com Placa Peitoral) ---
    function criarRoboRobotoc(x, y, z) {
        const robotoc = new THREE.Group();
        robotoc.name = 'Robotoc';

        // Pernas articuladas
        [-0.26, 0.26].forEach(px => {
            const perna = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.12, 0.95, 16), matNiquel);
            perna.position.set(px, 0.55, 0);
            const caneleira = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.52, 0.26), matBrancoParede);
            caneleira.position.set(px, 0.42, 0.03);
            const pe = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.14, 0.42), matNiquelEscuro);
            pe.position.set(px, 0.07, 0.08);
            const ledJoelho = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.28), matAzulNeon);
            ledJoelho.position.set(px, 0.72, 0.02);
            robotoc.add(perna, caneleira, pe, ledJoelho);
        });

        // Torso blindado branco e níquel
        const torso = new THREE.Mesh(new THREE.BoxGeometry(0.88, 1.05, 0.52), matBrancoParede);
        torso.position.set(0, 1.55, 0);
        const cintura = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.28, 16), matNiquelEscuro);
        cintura.position.set(0, 1.02, 0);
        robotoc.add(torso, cintura);

        // Placa Peitoral com Canvas Texture ("ROBOTOC")
        const canvas = document.createElement('canvas');
        canvas.width = 512;
        canvas.height = 160;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#07192d';
        ctx.fillRect(0, 0, 512, 160);
        ctx.strokeStyle = '#00e5ff';
        ctx.lineWidth = 10;
        ctx.strokeRect(8, 8, 496, 144);
        ctx.fillStyle = '#00f0ff';
        ctx.font = 'bold 64px Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('ROBOTOC', 256, 82);

        const texPlaca = new THREE.CanvasTexture(canvas);
        const placaPeito = new THREE.Mesh(
            new THREE.BoxGeometry(0.64, 0.22, 0.05),
            new THREE.MeshStandardMaterial({ map: texPlaca, emissive: 0x004466, emissiveIntensity: 0.7 })
        );
        placaPeito.position.set(0, 1.72, 0.27);
        robotoc.add(placaPeito);

        // Reator peitoral azul
        const reator = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.06, 20), matAzulNeon);
        reator.rotation.x = Math.PI / 2;
        reator.position.set(0, 1.42, 0.26);
        robotoc.add(reator);

        // Braços articulados
        [-0.58, 0.58].forEach(bx => {
            const ombro = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 16), matNiquel);
            ombro.position.set(bx, 1.92, 0);
            const braco = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.1, 0.78, 14), matBrancoParede);
            braco.position.set(bx, 1.48, 0.06);
            braco.rotation.x = -0.25;
            const pulsoNeon = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.025, 10, 20), matAzulNeon);
            pulsoNeon.rotation.x = Math.PI / 2;
            pulsoNeon.position.set(bx, 1.12, 0.15);
            robotoc.add(ombro, braco, pulsoNeon);
        });

        // Cabeça e visor azul brilhante
        const cabeca = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.42, 0.44), matBrancoParede);
        cabeca.position.set(0, 2.34, 0);
        const visor = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.14, 0.06), matAzulNeon);
        visor.position.set(0, 2.36, 0.21);
        const antena = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.24, 10), matNiquel);
        antena.position.set(0.24, 2.52, 0);
        robotoc.add(cabeca, visor, antena);

        robotoc.position.set(x, y, z);
        return robotoc;
    }

    // Posiciona o Robotoc no centro do laboratório de Patologia
    const robotoc = criarRoboRobotoc(0, 0, -1.5);
    grupoPatologia.add(robotoc);

    if (scene) scene.add(grupoPatologia);
    return { grupo: grupoPatologia, robotoc };
}

// =========================================================================================
// 🌐 COMPONENTE REACT DEFAULT EXIGIDO PELO NEXT.JS (/mapa-patologia)
// =========================================================================================
export default function MapaPatologiaPage() {
    const mountRef = useRef(null);

    useEffect(() => {
        if (!mountRef.current) return;
        const container = mountRef.current;
        const width = container.clientWidth || window.innerWidth;
        const height = container.clientHeight || window.innerHeight;

        const scene = new THREE.Scene();
        scene.background = new THREE.Color(0x06101f);

        const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 200);
        camera.position.set(0, 6.5, 18);
        camera.lookAt(0, 2.5, -3);

        const renderer = new THREE.WebGLRenderer({ antialias: true });
        renderer.setSize(width, height);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        container.appendChild(renderer.domElement);

        const { grupo, robotoc } = criarMapaPatologia(scene);

        const handleResize = () => {
            if (!mountRef.current) return;
            const w = mountRef.current.clientWidth || window.innerWidth;
            const h = mountRef.current.clientHeight || window.innerHeight;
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

            if (grupo) grupo.rotation.y = Math.sin(t * 0.25) * 0.18;
            if (robotoc) robotoc.position.y = Math.sin(t * 2.2) * 0.08;

            renderer.render(scene, camera);
        };
        animate();

        return () => {
            cancelAnimationFrame(animId);
            window.removeEventListener('resize', handleResize);
            if (renderer.domElement && container.contains(renderer.domElement)) {
                container.removeChild(renderer.domElement);
            }
            renderer.dispose();
        };
    }, []);

    return (
        <div style={{ width: '100vw', height: '100vh', position: 'relative', overflow: 'hidden', backgroundColor: '#06101f', fontFamily: 'sans-serif' }}>
            <div ref={mountRef} style={{ width: '100%', height: '100%' }} />

            <div style={{
                position: 'fixed', top: '16px', left: '16px', zIndex: 20,
                backgroundColor: 'rgba(6, 16, 31, 0.82)', border: '1.5px solid #00d8ff',
                borderRadius: '14px', padding: '10px 16px', color: '#fff',
                backdropFilter: 'blur(12px)', display: 'flex', alignItems: 'center', gap: '14px'
            }}>
                <strong style={{ color: '#00f0ff', fontSize: '13px' }}>
                    🦠 Mapa Patologia 3D — Robotoc
                </strong>
                <Link
                    href="/"
                    style={{
                        padding: '5px 12px', borderRadius: '8px', backgroundColor: '#0284c7',
                        color: '#fff', textDecoration: 'none', fontSize: '11px', fontWeight: 'bold'
                    }}
                >
                    ← Voltar ao Emanuel.OS
                </Link>
            </div>
        </div>
    );
}