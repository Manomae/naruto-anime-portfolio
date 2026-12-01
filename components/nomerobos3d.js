import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

/**
- Módulo para gerenciar a renderização e aplicação dos nomes nas partes brancas do peito dos robôs 3D.
 */
export class RoboChestNameManager {
    constructor() {
        this.canvasWidth = 1024;
        this.canvasHeight = 512;
    }

    /**
- Cria uma textura dinâmica com o nome do robô (Robotoc ou Vegatocnyx)
- @param {string} nameText - O nome do robô a ser renderizado
- @returns {THREE.CanvasTexture} Textura pronta para Three.js
     */
    createTexture(nameText) {
        const canvas = document.createElement('canvas');
        canvas.width = this.canvasWidth;
        canvas.height = this.canvasHeight;
        const ctx = canvas.getContext('2d');

        // Limpa o canvas
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Configuração de fonte robusta e moderna
        ctx.font = '900 68px "Segoe UI", Roboto, Helvetica, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;

        // 1. Efeito de Sombra / Brilho Externo (Glow Futurista Ciano)
        ctx.shadowColor = 'rgba(0, 240, 255, 0.8)';
        ctx.shadowBlur = 15;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 0;

        // 2. Gradiente Metálico Interno para o Texto
        const gradient = ctx.createLinearGradient(0, centerY - 40, 0, centerY + 40);
        gradient.addColorStop(0, '#111111');
        gradient.addColorStop(0.5, '#222222');
        gradient.addColorStop(1, '#000000');

        ctx.fillStyle = gradient;
        ctx.fillText(nameText, centerX, centerY);

        // 3. Linha de contorno fina em ciano neon para destaque perfeito
        ctx.shadowBlur = 0;
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#00f0ff';
        ctx.strokeText(nameText, centerX, centerY);

        const texture = new THREE.CanvasTexture(canvas);
        texture.needsUpdate = true;
        return texture;
    }

    /**
- Aplica a textura no material correspondente ao peito do modelo 3D
- @param {THREE.Object3D} model - O modelo 3D carregado
- @param {string} robotName - Nome do robô ("Robotoc" ou "Vegatocnyx")
     */
    applyToModel(model, robotName) {
        const chestTexture = this.createTexture(robotName);

        model.traverse((child) => {
            if (child.isMesh && child.material) {
                const matName = child.material.name ? child.material.name.toLowerCase() : '';
                // Identifica o material da parte do peito ou partes brancas
                if (matName.includes('chest') || matName.includes('peito') || matName.includes('white')) {
                    child.material.map = chestTexture;
                    child.material.roughness = 0.2;
                    child.material.metalness = 0.8;
                    child.material.needsUpdate = true;
                }
            }
        });
    }
}

export function RoboChestNameWidget() {
    const mountRef = useRef(null);
    const [robotName, setRobotName] = useState('Robotoc');

    useEffect(() => {
        if (!mountRef.current) return;

        const width = mountRef.current.clientWidth || 300;
        const height = 110;

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
        camera.position.set(0, 0, 2.6);

        const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
        renderer.setSize(width, height);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        mountRef.current.appendChild(renderer.domElement);

        const ambient = new THREE.AmbientLight(0xffffff, 2.2);
        scene.add(ambient);

        const manager = new RoboChestNameManager();
        const chestMat = new THREE.MeshStandardMaterial({
            name: 'chest_white',
            color: 0xf8fafc,
            roughness: 0.2,
            metalness: 0.8,
            side: THREE.DoubleSide
        });

        const group = new THREE.Group();
        const plateMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 1.05), chestMat);
        group.add(plateMesh);
        manager.applyToModel(group, robotName);
        scene.add(group);

        let animId;
        const animate = () => {
            animId = requestAnimationFrame(animate);
            renderer.render(scene, camera);
        };
        animate();

        const container = mountRef.current;
        return () => {
            cancelAnimationFrame(animId);
            if (container && renderer.domElement && container.contains(renderer.domElement)) {
                container.removeChild(renderer.domElement);
            }
            renderer.dispose();
        };
    }, [robotName]);

    return (
        <div style={{
            backgroundColor: 'rgba(255, 255, 255, 0.72)',
            border: '1px solid rgba(255, 255, 255, 0.9)',
            borderRadius: '12px',
            padding: '8px',
            color: '#0f172a'
        }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px', gap: '6px' }}>
                <span style={{ fontSize: '9px', color: '#0284c7', fontWeight: 'bold' }}>
                    🤖 TEXTURA PEITO 3D:
                </span>
                <div style={{ display: 'flex', gap: '4px' }}>
                    <button
                        type="button"
                        onClick={() => setRobotName('Robotoc')}
                        style={{
                            padding: '2px 7px',
                            borderRadius: '6px',
                            border: '1px solid #0284c7',
                            backgroundColor: robotName === 'Robotoc' ? '#0284c7' : '#fff',
                            color: robotName === 'Robotoc' ? '#fff' : '#0284c7',
                            fontSize: '8.5px',
                            fontWeight: 'bold',
                            cursor: 'pointer'
                        }}
                    >
                        Robotoc
                    </button>
                    <button
                        type="button"
                        onClick={() => setRobotName('Vegatocnyx')}
                        style={{
                            padding: '2px 7px',
                            borderRadius: '6px',
                            border: '1px solid #ec4899',
                            backgroundColor: robotName === 'Vegatocnyx' ? '#ec4899' : '#fff',
                            color: robotName === 'Vegatocnyx' ? '#fff' : '#be185d',
                            fontSize: '8.5px',
                            fontWeight: 'bold',
                            cursor: 'pointer'
                        }}
                    >
                        Vegatocnyx
                    </button>
                </div>
            </div>
            <div ref={mountRef} style={{ width: '100%', height: '110px', borderRadius: '8px', overflow: 'hidden', backgroundColor: '#020617' }} />
        </div>
    );
}