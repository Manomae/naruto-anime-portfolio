import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import * as THREE from 'three';

/**
- Cria o Mapa 3D Completo de Ressonância Magnética (2 andares, ponte de vidro, escadas,
- máquina de Ressonância Magnética 3D completa, sala de controle, mesas com computadores,
- papeladas, arquivos e o robô Vegatocnyx).
- Estética: Branco, Níquel Metálico e Azul/Ciano Brilhante.
 */
export function criarMapaRessonancia(scene) {
    const grupoRessonancia = new THREE.Group();
    grupoRessonancia.name = 'MapaRessonancia3D';

    // --- PALETA DE MATERIAIS (Branco, Níquel e Azul/Ciano) ---
    const matBrancoPiso = new THREE.MeshStandardMaterial({ color: 0xf2f7fc, roughness: 0.22, metalness: 0.12 });
    const matBrancoParede = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35, metalness: 0.08 });
    const matNiquel = new THREE.MeshStandardMaterial({ color: 0xc0ccd8, roughness: 0.22, metalness: 0.88 });
    const matNiquelEscuro = new THREE.MeshStandardMaterial({ color: 0x3b4654, roughness: 0.35, metalness: 0.82 });
    const matAzulNeon = new THREE.MeshStandardMaterial({
        color: 0x00d0ff,
        emissive: 0x0099ff,
        emissiveIntensity: 1.5,
        roughness: 0.18
    });
    const matCianoSuave = new THREE.MeshStandardMaterial({
        color: 0x66f0ff,
        emissive: 0x00b8d4,
        emissiveIntensity: 0.9
    });
    const matVidro = new THREE.MeshPhysicalMaterial({
        color: 0xb8f2ff,
        transparent: true,
        opacity: 0.36,
        roughness: 0.06,
        metalness: 0.1,
        transmission: 0.65
    });
    const matPapel = new THREE.MeshStandardMaterial({ color: 0xfcfcfc, roughness: 0.85 });

    // --- ILUMINAÇÃO ---
    const luzAmbiente = new THREE.AmbientLight(0xd8f3ff, 0.8);
    grupoRessonancia.add(luzAmbiente);

    const luzPrincipal = new THREE.PointLight(0xffffff, 1.4, 50);
    luzPrincipal.position.set(0, 11, -3);
    grupoRessonancia.add(luzPrincipal);

    const luzHaloMRI = new THREE.PointLight(0x00d8ff, 1.8, 18);
    luzHaloMRI.position.set(0, 3.2, -5.5);
    grupoRessonancia.add(luzHaloMRI);

    // --- ESTRUTURA: PISO 1º ANDAR, PAREDES E 2º ANDAR ---
    const pisoTerreo = new THREE.Mesh(new THREE.BoxGeometry(36, 0.5, 28), matBrancoPiso);
    pisoTerreo.position.set(0, -0.25, 0);
    grupoRessonancia.add(pisoTerreo);

    // Anel luminoso no piso ao redor da Ressonância
    const anelPiso = new THREE.Mesh(new THREE.RingGeometry(4.6, 4.85, 48), matAzulNeon);
    anelPiso.rotation.x = -Math.PI / 2;
    anelPiso.position.set(0, 0.01, -5.5);
    grupoRessonancia.add(anelPiso);

    // Paredes
    const paredeFundo = new THREE.Mesh(new THREE.BoxGeometry(36, 12.5, 0.5), matBrancoParede);
    paredeFundo.position.set(0, 6.25, -14);
    grupoRessonancia.add(paredeFundo);

    const paredeEsq = new THREE.Mesh(new THREE.BoxGeometry(0.5, 12.5, 28), matBrancoParede);
    paredeEsq.position.set(-18, 6.25, 0);
    grupoRessonancia.add(paredeEsq);

    const paredeDir = new THREE.Mesh(new THREE.BoxGeometry(0.5, 12.5, 28), matBrancoParede);
    paredeDir.position.set(18, 6.25, 0);
    grupoRessonancia.add(paredeDir);

    // Divisória de vidro da Sala de Comando (1º Andar - Frente/Direita)
    const divisoriaVidro = new THREE.Mesh(new THREE.BoxGeometry(11, 3.4, 0.14), matVidro);
    divisoriaVidro.position.set(10.5, 1.7, 2.5);
    const molduraDivisoria = new THREE.Mesh(new THREE.BoxGeometry(11.2, 0.15, 0.22), matNiquel);
    molduraDivisoria.position.set(10.5, 3.45, 2.5);
    grupoRessonancia.add(divisoriaVidro, molduraDivisoria);

    // --- 2º ANDAR E PONTE DE VIDRO ---
    const altura2Andar = 5.4;

    const platEsq = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.4, 26), matBrancoPiso);
    platEsq.position.set(-12.5, altura2Andar, -0.5);
    grupoRessonancia.add(platEsq);

    const platDir = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.4, 26), matBrancoPiso);
    platDir.position.set(12.5, altura2Andar, -0.5);
    grupoRessonancia.add(platDir);

    // Ponte de Vidro suspensa sobre a sala de Ressonância
    const ponteVidro = new THREE.Mesh(new THREE.BoxGeometry(14.5, 0.26, 4.8), matVidro);
    ponteVidro.position.set(0, altura2Andar, 2.5);
    grupoRessonancia.add(ponteVidro);

    [0.15, 4.85].forEach(zPos => {
        const viga = new THREE.Mesh(new THREE.BoxGeometry(14.6, 0.3, 0.25), matNiquel);
        viga.position.set(0, altura2Andar, zPos);
        grupoRessonancia.add(viga);

        const guarda = new THREE.Mesh(new THREE.BoxGeometry(14.6, 1.15, 0.08), matVidro);
        guarda.position.set(0, altura2Andar + 0.68, zPos);
        grupoRessonancia.add(guarda);

        const corrimao = new THREE.Mesh(new THREE.BoxGeometry(14.6, 0.08, 0.14), matAzulNeon);
        corrimao.position.set(0, altura2Andar + 1.25, zPos);
        grupoRessonancia.add(corrimao);
    });

    // --- ESCADAS PARA O 2º ANDAR ---
    function criarEscada(xBase, zBase) {
        const escada = new THREE.Group();
        const degraus = 15;
        const altDegrau = altura2Andar / degraus;
        const profDegrau = 0.44;

        for (let i = 0; i < degraus; i++) {
            const degrau = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.14, profDegrau), matBrancoPiso);
            degrau.position.set(0, (i + 1) * altDegrau, -i * profDegrau);
            escada.add(degrau);

            const led = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.04, 0.06), matAzulNeon);
            led.position.set(0, (i + 1) * altDegrau + 0.06, -i * profDegrau + profDegrau / 2);
            escada.add(led);
        }

        [-1.25, 1.25].forEach(lx => {
            const viga = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.35, 8.6), matNiquel);
            viga.position.set(lx, altura2Andar / 2, -3.2);
            viga.rotation.x = Math.atan2(altura2Andar, degraus * profDegrau);
            escada.add(viga);
        });

        escada.position.set(xBase, 0, zBase);
        return escada;
    }

    grupoRessonancia.add(criarEscada(-14.5, 10.5));
    grupoRessonancia.add(criarEscada(14.5, 10.5));

    // --- MÁQUINA DE RESSONÂNCIA MAGNÉTICA (MRI) 3D COMPLETA ---
    function criarMaquinaRessonancia3D(x, y, z) {
        const mri = new THREE.Group();
        mri.name = 'MaquinaRessonancia3D';

        // Base estrutural da máquina
        const base = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.55, 3.2), matNiquel);
        base.position.set(0, 0.275, 0);
        mri.add(base);

        // Gantry (Tubo magnético externo e túnel interno)
        const gantryExterno = new THREE.Mesh(
            new THREE.CylinderGeometry(2.15, 2.15, 2.8, 40, 1, true),
            matBrancoParede
        );
        gantryExterno.rotation.x = Math.PI / 2;
        gantryExterno.position.set(0, 2.35, 0);
        mri.add(gantryExterno);

        // Túnel interno (Bore)
        const tunelInterno = new THREE.Mesh(
            new THREE.CylinderGeometry(1.05, 1.05, 2.82, 36, 1, true),
            matNiquelEscuro
        );
        tunelInterno.rotation.x = Math.PI / 2;
        tunelInterno.position.set(0, 2.35, 0);
        mri.add(tunelInterno);

        // Anéis frontais e traseiros com iluminação LED azul/ciano
        [-1.4, 1.4].forEach(zFace => {
            const faceAnel = new THREE.Mesh(new THREE.RingGeometry(1.05, 2.15, 40), matBrancoParede);
            faceAnel.position.set(0, 2.35, zFace);
            if (zFace < 0) faceAnel.rotation.y = Math.PI;
            mri.add(faceAnel);

            const haloNeon = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.045, 16, 48), matAzulNeon);
            haloNeon.position.set(0, 2.35, zFace + (zFace > 0 ? 0.02 : -0.02));
            mri.add(haloNeon);
        });

        // Luz interna no túnel da Ressonância
        const faixaInterna = new THREE.Mesh(new THREE.TorusGeometry(1.02, 0.03, 12, 36), matCianoSuave);
        faixaInterna.position.set(0, 2.35, 0);
        mri.add(faixaInterna);

        // Pedestal e Maca Motorizada Deslizante
        const pedestalMaca = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.15, 2.8), matNiquel);
        pedestalMaca.position.set(0, 0.575, 2.85);
        mri.add(pedestalMaca);

        const trilhoMaca = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.14, 4.8), matBrancoParede);
        trilhoMaca.position.set(0, 1.22, 1.85);
        const colchonete = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.1, 4.5), matNiquelEscuro);
        colchonete.position.set(0, 1.33, 1.85);
        const bobinaCabeca = new THREE.Mesh(
            new THREE.CylinderGeometry(0.28, 0.28, 0.45, 20, 1, true, 0, Math.PI),
            matBrancoParede
        );
        bobinaCabeca.rotation.z = Math.PI / 2;
        bobinaCabeca.rotation.y = Math.PI / 2;
        bobinaCabeca.position.set(0, 1.42, 0.35);
        mri.add(trilhoMaca, colchonete, bobinaCabeca);

        // Painel de controle acoplado na lateral do Gantry
        const painelGantry = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.35, 0.08), matAzulNeon);
        painelGantry.position.set(1.55, 2.15, 1.42);
        mri.add(painelGantry);

        mri.position.set(x, y, z);
        return mri;
    }

    grupoRessonancia.add(criarMaquinaRessonancia3D(0, 0, -5.5));

    // --- COMPUTADORES, PAPELADAS, ARQUIVOS E MESAS 3D ---
    function criarEstacaoTrabalho3D(x, y, z, largura = 4.4, rotY = 0) {
        const estacao = new THREE.Group();
        const altMesa = 0.9;

        const tampo = new THREE.Mesh(new THREE.BoxGeometry(largura, 0.08, 1.35), matBrancoParede);
        tampo.position.y = altMesa;
        const ledMesa = new THREE.Mesh(new THREE.BoxGeometry(largura + 0.02, 0.03, 1.37), matAzulNeon);
        ledMesa.position.y = altMesa - 0.03;
        estacao.add(tampo, ledMesa);

        [-largura / 2 + 0.4, largura / 2 - 0.4].forEach(px => {
            const perna = new THREE.Mesh(new THREE.BoxGeometry(0.65, altMesa - 0.04, 1.2), matNiquel);
            perna.position.set(px, (altMesa - 0.04) / 2, 0);
            estacao.add(perna);
        });

        // Dois Monitores de Diagnóstico por Imagem (Ressonância)
        [-0.55, 0.45].forEach((mx, idx) => {
            const sup = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.32, 0.08), matNiquel);
            sup.position.set(mx, altMesa + 0.16, -0.2);
            const moldura = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.52, 0.05), matBrancoParede);
            moldura.position.set(mx, altMesa + 0.45, -0.17);
            moldura.rotation.y = idx === 0 ? 0.12 : -0.12;
            const tela = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.46, 0.01), matAzulNeon);
            tela.position.set(mx, altMesa + 0.45, -0.14);
            tela.rotation.y = idx === 0 ? 0.12 : -0.12;
            estacao.add(sup, moldura, tela);
        });

        // Teclado, Mouse e Console de Controle MRI
        const teclado = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.02, 0.18), matNiquel);
        teclado.position.set(-0.1, altMesa + 0.05, 0.22);
        const mouse = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.03, 0.12), matAzulNeon);
        mouse.position.set(0.32, altMesa + 0.055, 0.22);
        estacao.add(teclado, mouse);

        // Pilhas de Papeladas, Laudos e Pastas de Arquivo
        for (let i = 0; i < 7; i++) {
            const folha = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.008, 0.34), matPapel);
            folha.position.set(1.35, altMesa + 0.045 + i * 0.009, 0.12);
            folha.rotation.y = (i % 2 === 0 ? 1 : -1) * 0.07;
            estacao.add(folha);
        }

        const arquivoAzul = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.05, 0.36), matAzulNeon);
        arquivoAzul.position.set(1.75, altMesa + 0.065, -0.05);
        const caixaArquivo = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.34, 0.3), matNiquel);
        caixaArquivo.position.set(-1.55, altMesa + 0.21, -0.15);
        estacao.add(arquivoAzul, caixaArquivo);

        estacao.position.set(x, y, z);
        estacao.rotation.y = rotY;
        return estacao;
    }

    // Estações na Sala de Comando (1º andar) e no 2º andar
    grupoRessonancia.add(criarEstacaoTrabalho3D(10.5, 0, 5.2, 5.4, Math.PI));
    grupoRessonancia.add(criarEstacaoTrabalho3D(-10.5, 0, 5.2, 5.0, Math.PI));
    grupoRessonancia.add(criarEstacaoTrabalho3D(-12.5, altura2Andar + 0.2, -3.5, 5.0, Math.PI / 2));
    grupoRessonancia.add(criarEstacaoTrabalho3D(12.5, altura2Andar + 0.2, -3.5, 5.0, -Math.PI / 2));

    // Armários de Arquivos Metálicos com LED
    function criarArmarioArquivos(x, y, z) {
        const armario = new THREE.Group();
        const corpo = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.3, 0.7), matNiquel);
        corpo.position.y = 1.15;
        armario.add(corpo);

        for (let g = 0; g < 4; g++) {
            const gaveta = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.46, 0.05), matBrancoParede);
            gaveta.position.set(0, 0.35 + g * 0.52, 0.36);
            const puxador = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.04, 0.04), matAzulNeon);
            puxador.position.set(0, 0.35 + g * 0.52, 0.39);
            armario.add(gaveta, puxador);
        }

        armario.position.set(x, y, z);
        return armario;
    }

    grupoRessonancia.add(criarArmarioArquivos(15.2, 0, 8.5));
    grupoRessonancia.add(criarArmarioArquivos(-15.2, 0, 8.5));

    // --- ROBÔ 3D: VEGATOCNYX (Branco, Níquel e Azul/Ciano com Placa Peitoral) ---
    function criarRoboVegatocnyx(x, y, z) {
        const vegatocnyx = new THREE.Group();
        vegatocnyx.name = 'Vegatocnyx';

        // Pernas e propulsores inferiores
        [-0.28, 0.28].forEach(px => {
            const perna = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.12, 1.0, 16), matNiquel);
            perna.position.set(px, 0.58, 0);
            const armadura = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.56, 0.3), matBrancoParede);
            armadura.position.set(px, 0.46, 0.03);
            const detalheAzul = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.46, 0.32), matAzulNeon);
            detalheAzul.position.set(px, 0.46, 0.03);
            const pe = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.15, 0.46), matNiquelEscuro);
            pe.position.set(px, 0.075, 0.08);
            vegatocnyx.add(perna, armadura, detalheAzul, pe);
        });

        // Torso aerodinâmico branco e níquel
        const torso = new THREE.Mesh(new THREE.BoxGeometry(0.96, 1.12, 0.56), matBrancoParede);
        torso.position.set(0, 1.62, 0);
        const ombreiras = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.24, 0.58), matNiquel);
        ombreiras.position.set(0, 2.08, 0);
        vegatocnyx.add(torso, ombreiras);

        // Placa Peitoral com Canvas Texture ("VEGATOCNYX")
        const canvas = document.createElement('canvas');
        canvas.width = 512;
        canvas.height = 160;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#061629';
        ctx.fillRect(0, 0, 512, 160);
        ctx.strokeStyle = '#00e5ff';
        ctx.lineWidth = 10;
        ctx.strokeRect(8, 8, 496, 144);
        ctx.fillStyle = '#00f0ff';
        ctx.font = 'bold 52px Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('VEGATOCNYX', 256, 82);

        const texPlaca = new THREE.CanvasTexture(canvas);
        const placaPeito = new THREE.Mesh(
            new THREE.BoxGeometry(0.72, 0.22, 0.05),
            new THREE.MeshStandardMaterial({ map: texPlaca, emissive: 0x004466, emissiveIntensity: 0.75 })
        );
        placaPeito.position.set(0, 1.8, 0.29);
        vegatocnyx.add(placaPeito);

        // Núcleo de energia ciano no abdômen
        const nucleo = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), matAzulNeon);
        nucleo.position.set(0, 1.44, 0.28);
        vegatocnyx.add(nucleo);

        // Braços com lâminas/sensores de scanner
        [-0.66, 0.66].forEach(bx => {
            const junta = new THREE.Mesh(new THREE.SphereGeometry(0.19, 16, 16), matNiquelEscuro);
            junta.position.set(bx, 1.98, 0);
            const braco = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.1, 0.84, 14), matBrancoParede);
            braco.position.set(bx, 1.52, 0.08);
            braco.rotation.x = -0.3;
            const laminaScanner = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.42, 0.14), matAzulNeon);
            laminaScanner.position.set(bx + (bx > 0 ? 0.12 : -0.12), 1.45, 0.12);
            laminaScanner.rotation.x = -0.3;
            vegatocnyx.add(junta, braco, laminaScanner);
        });

        // Cabeça estilizada com crista iluminada
        const cabeca = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.44, 0.46), matBrancoParede);
        cabeca.position.set(0, 2.44, 0);
        const visor = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.13, 0.06), matAzulNeon);
        visor.position.set(0, 2.45, 0.22);
        const crista = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.16, 0.44), matAzulNeon);
        crista.position.set(0, 2.7, 0);
        vegatocnyx.add(cabeca, visor, crista);

        vegatocnyx.position.set(x, y, z);
        return vegatocnyx;
    }

    // Posiciona o Vegatocnyx próximo ao console da Ressonância Magnética
    const vegatocnyx = criarRoboVegatocnyx(-3.8, 0, -2.5);
    grupoRessonancia.add(vegatocnyx);

    if (scene) scene.add(grupoRessonancia);
    return { grupo: grupoRessonancia, vegatocnyx };
}

// =========================================================================================
// 🌐 COMPONENTE REACT DEFAULT EXIGIDO PELO NEXT.JS (/mapa-ressonancia)
// =========================================================================================
export default function MapaRessonanciaPage() {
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

        const { grupo, vegatocnyx } = criarMapaRessonancia(scene);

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

            // Movimento suave da câmera e do Vegatocnyx
            if (grupo) grupo.rotation.y = Math.sin(t * 0.25) * 0.18;
            if (vegatocnyx) vegatocnyx.position.y = Math.sin(t * 2.2) * 0.08;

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
                backgroundColor: 'rgba(6, 16, 31, 0.82)', border: '1.5px solid #00d0ff',
                borderRadius: '14px', padding: '10px 16px', color: '#fff',
                backdropFilter: 'blur(12px)', display: 'flex', alignItems: 'center', gap: '14px'
            }}>
                <strong style={{ color: '#00f0ff', fontSize: '13px' }}>
                    💓 Mapa Ressonância Magnética 3D — Vegatocnyx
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