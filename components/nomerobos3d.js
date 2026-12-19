import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

export const MAPAS_15_ROBOS = [
    { id: 'terrestre', label: '🌐 Terrestre', href: '/mapa', hrefOficial: '/mapa', hrefFuturistico: '/mapa-futuristico/terrestre', robotName: 'Robotoc', resumo: 'Globo terrestre e camadas geográficas em 3D.' },
    { id: 'orkut', label: '👥 Orkut', href: '/mapa-orkut', hrefOficial: '/mapa-orkut', hrefFuturistico: '/mapa-futuristico/orkut', robotName: 'Vegatocnyx', resumo: 'Rede social 3D e conexões de comunidade.' },
    { id: 'espacial', label: '🚀 Espacial', href: '/espacial', hrefOficial: '/espacial', hrefFuturistico: '/mapa-futuristico/espacial', robotName: 'Robotoc', resumo: 'Sistema solar, órbitas, satélites e exploração 3D.' },
    { id: 'ressonancia', label: '💓 Ressonância', href: '/mapa-ressonancia', hrefOficial: '/mapa-ressonancia', hrefFuturistico: '/mapa-futuristico/ressonancia', robotName: 'Vegatocnyx', resumo: 'Frequências, ondas e leitura de ressonância 3D.' },
    { id: 'patologia', label: '🦠 Patologia', href: '/mapa-patologia', hrefOficial: '/mapa-patologia', hrefFuturistico: '/mapa-futuristico/patologia', robotName: 'Robotoc', resumo: 'Análise visual e simulação patológica em 3D.' },
    { id: 'ia3d', label: '🤖 IA 3D', href: '/mapa-ia', hrefOficial: '/mapa-ia', hrefFuturistico: '/mapa-futuristico/ia3d', robotName: 'Vegatocnyx', resumo: 'Núcleo de inteligência artificial e agentes 3D.' },
    { id: 'antiguidades', label: '🏺 Antiguidades', href: '/mapa-antiguidades', hrefOficial: '/mapa-antiguidades', hrefFuturistico: '/mapa-futuristico/antiguidades', robotName: 'Robotoc', resumo: 'Acervo histórico e artefatos em 3D.' },
    { id: 'quantico', label: '⚛️ Quântico', href: '/mapa-quantico', hrefOficial: '/mapa-quantico', hrefFuturistico: '/mapa-futuristico/quantico', robotName: 'Vegatocnyx', resumo: 'Simulação quântica e estados de energia.' },
    { id: 'aeroespacial', label: '🛰️ Aeroespacial', href: '/mapaaeroespacial', hrefOficial: '/mapaaeroespacial', hrefFuturistico: '/mapa-futuristico/aeroespacial', robotName: 'Robotoc', resumo: 'Telemetria, veículos orbitais e rotas aéreas.' },
    { id: 'eleicoes', label: '🗳️ Eleições 2026 3D', href: '/MapaEleicoesBrasil20263D', hrefOficial: '/MapaEleicoesBrasil20263D', hrefFuturistico: '/mapa-futuristico/eleicoes', robotName: 'Vegatocnyx', resumo: 'Visualização tridimensional de dados eleitorais 2026.' },
    { id: 'pg_matematico', label: '🔢 PG Matemático 3D', href: '/geometricMap3D', hrefOficial: '/geometricMap3D', hrefFuturistico: '/mapa-futuristico/pg_matematico', robotName: 'Robotoc', resumo: 'Progressões geométricas e padrões matemáticos em 3D.' },
    { id: 'agroflorestal', label: '🌳 Agroflorestal 3D', href: '/mapaagroflorestal', hrefOficial: '/mapaagroflorestal', hrefFuturistico: '/mapa-futuristico/agroflorestal', robotName: 'Vegatocnyx', resumo: 'Biomas, manejo sustentável e sistemas agroflorestais.' },
    { id: 'cidades_inteligentes', label: '🏙️ Cidades Inteligentes Futurístico 3D', href: '/cidadesinteligentesfuturistico', hrefOficial: '/cidadesinteligentesfuturistico', hrefFuturistico: '/mapa-futuristico/cidades_inteligentes', robotName: 'Robotoc', resumo: 'Infraestrutura urbana, mobilidade e redes inteligentes.' },
    { id: 'conserto_equipamentos', label: '🔧 Conserto Equipamentos 3D', href: '/consertodeequipamentos', hrefOficial: '/consertodeequipamentos', hrefFuturistico: '/mapa-futuristico/conserto_equipamentos', robotName: 'Vegatocnyx', resumo: 'Diagnóstico e manutenção 3D de equipamentos.' },
    { id: 'projeto_primos_esmola', label: '🤝 Projeto Primos 2 Esmola Conjunto', href: '/projetoprimos2esmolaconjunto', hrefOficial: '/projetoprimos2esmolaconjunto', hrefFuturistico: '/mapa-futuristico/projeto_primos_esmola', robotName: 'Robotoc', resumo: 'Cofre coletivo Emanuel ART & Jef primos com meta recorde.' },
    { id: 'transdutor_3d', label: '⚡ Transdutor Quântico 3D', href: '/mapa-transdutor', hrefOficial: '/mapa-transdutor', hrefFuturistico: '/mapa-futuristico/transdutor_3d', robotName: 'Robotoc', resumo: 'Conversão futurista 3D de energia, sinais eletrônicos e magnitudes físicas.' }
];

function detectarMapaPorElemento(el) {
    let atual = el;
    for (let i = 0; i < 4 && atual; i += 1) {
        const attrId = atual.getAttribute?.('data-mapa-id') || atual.dataset?.mapaId;
        if (attrId) {
            const encontrado = MAPAS_15_ROBOS.find((m) => m.id === attrId);
            if (encontrado) return encontrado;
        }
        const texto = (atual.textContent || '').trim().toLowerCase();
        if (texto && texto.length < 70) {
            const encontradoTexto = MAPAS_15_ROBOS.find((m) => {
                const labelLimpo = m.label.replace(/^[^\p{L}\p{N}]+/u, '').trim().toLowerCase();
                return texto.includes(labelLimpo) || texto === m.label.toLowerCase();
            });
            if (encontradoTexto) return encontradoTexto;
        }
        atual = atual.parentElement;
    }
    return null;
}

export class RoboChestNameManager {
    constructor(initialName = 'ROBOTOC', { openMode = 'modal', autoAttachDom = true } = {}) {
        this.canvasWidth = 1024;
        this.canvasHeight = 512;
        this.currentName = typeof initialName === 'string' && initialName.trim()
            ? initialName.trim()
            : 'ROBOTOC';
        this.activeMapId = null;
        this.openMode = openMode;
        this.autoAttachDom = autoAttachDom;
        this._listeners = new Set();
        this._mapListeners = new Set();
        this._windowBound = false;

        this._handleMapaEvent = this._handleMapaEvent.bind(this);
        this._handleDocumentClick = this._handleDocumentClick.bind(this);
        this._bindWindowEvents();
    }

    _bindWindowEvents() {
        if (this._windowBound || typeof window === 'undefined') return;
        this._windowBound = true;
        window.addEventListener('emanuel:abrir-mapa', this._handleMapaEvent);
        window.addEventListener('mapaSelecionado', this._handleMapaEvent);
        if (this.autoAttachDom && typeof document !== 'undefined') {
            document.addEventListener('click', this._handleDocumentClick, true);
        }
    }

    _handleDocumentClick(event) {
        const alvo = event?.target;
        if (!alvo || alvo.closest?.('[data-nomerobos3d-ui="true"]')) return;
        const clicavel = alvo.closest?.('button, a, [role="button"]');
        if (!clicavel) return;
        const mapa = detectarMapaPorElemento(clicavel);
        if (mapa) {
            this.openMapModal(mapa);
        }
    }

    setMapNavigationMode(mode) {
        if (['modal', 'route', 'new-tab', 'none'].includes(mode)) {
            this.openMode = mode;
        }
        return this.openMode;
    }

    _handleMapaEvent(event) {
        const detail = event?.detail;
        const mapaId = typeof detail === 'string' ? detail : detail?.id;
        if (!mapaId) return;

        const mapa = MAPAS_15_ROBOS.find((m) => m.id === mapaId) || (typeof detail === 'object' ? detail : null);
        if (!mapa) return;

        this.activeMapId = mapa.id || mapaId;
        if (mapa.robotName) {
            this.setName(mapa.robotName);
        }

        const effectiveMode = typeof detail === 'object' && detail?.mode ? detail.mode : this.openMode;
        const targetHref = typeof detail === 'object' && detail?.href ? detail.href : (mapa.hrefOficial || mapa.href);

        this._mapListeners.forEach((cb) => {
            try {
                cb(mapa, { mode: effectiveMode, href: targetHref });
            } catch (err) {
                console.error('[RoboChestNameManager] Erro em listener de mapa:', err);
            }
        });

        if (typeof window !== 'undefined' && targetHref && targetHref !== '#') {
            if (effectiveMode === 'route') {
                window.location.assign(targetHref);
            } else if (effectiveMode === 'new-tab') {
                window.open(targetHref, '_blank', 'noopener,noreferrer');
            }
        }
    }

    onMapOpen(callback) {
        if (typeof callback !== 'function') return () => {};
        this._mapListeners.add(callback);
        return () => {
            this._mapListeners.delete(callback);
        };
    }

    openMapModal(mapaOrId) {
        const mapa = typeof mapaOrId === 'string'
            ? MAPAS_15_ROBOS.find((m) => m.id === mapaOrId || m.href === mapaOrId || m.hrefOficial === mapaOrId || m.hrefFuturistico === mapaOrId)
            : mapaOrId;
        if (!mapa || typeof window === 'undefined') return null;

        this.activeMapId = mapa.id;
        if (mapa.robotName) {
            this.setName(mapa.robotName);
        }
        this._mapListeners.forEach((cb) => {
            try {
                cb(mapa, { mode: 'modal', href: mapa.hrefOficial || mapa.href });
            } catch (err) {
                console.error('[RoboChestNameManager] Erro ao abrir modal do mapa:', err);
            }
        });
        return mapa;
    }

    getName() {
        return this.currentName;
    }

    getActiveMap() {
        if (!this.activeMapId) return null;
        return MAPAS_15_ROBOS.find((m) => m.id === this.activeMapId) || null;
    }

    setName(newName, { emitWindowEvent = true } = {}) {
        if (typeof newName !== 'string' || !newName.trim()) {
            return this.currentName;
        }
        this.currentName = newName.trim();

        this._listeners.forEach((callback) => {
            try {
                callback(this.currentName);
            } catch (err) {
                console.error('[RoboChestNameManager] Erro em listener:', err);
            }
        });

        if (emitWindowEvent && typeof window !== 'undefined') {
            try {
                window.dispatchEvent(
                    new CustomEvent('roboNameChange', { detail: this.currentName })
                );
            } catch (_) {}
        }

        return this.currentName;
    }

    onNameChange(callback, { immediate = false } = {}) {
        if (typeof callback !== 'function') {
            return () => {};
        }

        this._listeners.add(callback);

        if (immediate) {
            try {
                callback(this.currentName);
            } catch (err) {
                console.error('[RoboChestNameManager] Erro no callback imediato:', err);
            }
        }

        return () => {
            this._listeners.delete(callback);
        };
    }

    offNameChange(callback) {
        if (!callback) return false;
        return this._listeners.delete(callback);
    }

    clearListeners() {
        this._listeners.clear();
        this._mapListeners.clear();
    }

    destroy() {
        this.clearListeners();
        if (this._windowBound && typeof window !== 'undefined') {
            window.removeEventListener('emanuel:abrir-mapa', this._handleMapaEvent);
            window.removeEventListener('mapaSelecionado', this._handleMapaEvent);
            if (typeof document !== 'undefined') {
                document.removeEventListener('click', this._handleDocumentClick, true);
            }
            this._windowBound = false;
        }
    }

    createTexture(nameText) {
        const label = typeof nameText === 'string' && nameText.trim()
            ? nameText.trim()
            : this.currentName;

        const canvas = document.createElement('canvas');
        canvas.width = this.canvasWidth;
        canvas.height = this.canvasHeight;
        const ctx = canvas.getContext('2d');

        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.font = '900 68px "Segoe UI", Roboto, Helvetica, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;

        ctx.shadowColor = 'rgba(0, 240, 255, 0.8)';
        ctx.shadowBlur = 15;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 0;

        const gradient = ctx.createLinearGradient(0, centerY - 40, 0, centerY + 40);
        gradient.addColorStop(0, '#111111');
        gradient.addColorStop(0.5, '#222222');
        gradient.addColorStop(1, '#000000');

        ctx.fillStyle = gradient;
        ctx.fillText(label, centerX, centerY);

        ctx.shadowBlur = 0;
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#00f0ff';
        ctx.strokeText(label, centerX, centerY);

        const texture = new THREE.CanvasTexture(canvas);
        texture.needsUpdate = true;
        return texture;
    }

    applyToModel(model, robotName) {
        const targetName = robotName || this.currentName;
        const chestTexture = this.createTexture(targetName);

        model.traverse((child) => {
            if (child.isMesh && child.material) {
                const matName = child.material.name ? child.material.name.toLowerCase() : '';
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

export const roboChestNameManager = new RoboChestNameManager('Robotoc', {
    openMode: 'modal',
    autoAttachDom: true
});

export function Mapas15Modal({ mapa, onClose, onNavigateRoute }) {
    if (!mapa) return null;

    const rotaOficial = mapa.hrefOficial || mapa.href;
    const rotaFuturistica = mapa.hrefFuturistico || `/mapa-futuristico/${mapa.id}`;

    return (
        <div
            data-nomerobos3d-ui="true"
            onClick={onClose}
            style={{
                position: 'fixed',
                inset: 0,
                backgroundColor: 'rgba(2, 6, 23, 0.78)',
                backdropFilter: 'blur(6px)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 10000,
                padding: '16px'
            }}
        >
            <div
                onClick={(e) => e.stopPropagation()}
                style={{
                    width: '100%',
                    maxWidth: '540px',
                    backgroundColor: '#0f172a',
                    color: '#f8fafc',
                    border: '1px solid rgba(0, 240, 255, 0.45)',
                    borderRadius: '14px',
                    padding: '18px',
                    boxShadow: '0 20px 50px rgba(0, 0, 0, 0.6)'
                }}
            >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', gap: '8px' }}>
                    <h3 style={{ margin: 0, fontSize: '16px', color: '#38bdf8' }}>
                        {mapa.label}
                    </h3>
                    <button
                        type="button"
                        onClick={onClose}
                        style={{
                            padding: '4px 10px',
                            borderRadius: '8px',
                            border: '1px solid #475569',
                            backgroundColor: '#1e293b',
                            color: '#f8fafc',
                            fontSize: '12px',
                            cursor: 'pointer'
                        }}
                    >
                        ✕ Fechar
                    </button>
                </div>

                <p style={{ margin: '0 0 12px 0', fontSize: '13px', color: '#cbd5e1', lineHeight: 1.5 }}>
                    {mapa.resumo || 'Escolha qual versão do mapa você quer abrir.'}
                </p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', marginBottom: '14px', fontSize: '11px', color: '#94a3b8' }}>
                    <span>Mapa oficial (pages): <strong style={{ color: '#e2e8f0' }}>{rotaOficial}</strong></span>
                    <span>Versão futurística: <strong style={{ color: '#67e8f9' }}>{rotaFuturistica}</strong></span>
                    {mapa.robotName && (
                        <span>Robô ativo: <strong style={{ color: '#22d3ee' }}>{mapa.robotName}</strong></span>
                    )}
                </div>

                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    {rotaOficial && rotaOficial !== '#' && (
                        <button
                            type="button"
                            onClick={() => onNavigateRoute?.(rotaOficial)}
                            style={{
                                padding: '8px 14px',
                                borderRadius: '8px',
                                border: '1px solid #38bdf8',
                                backgroundColor: '#0284c7',
                                color: '#ffffff',
                                fontSize: '12px',
                                fontWeight: 'bold',
                                cursor: 'pointer'
                            }}
                        >
                            🗺️ Abrir Mapa Oficial ({rotaOficial})
                        </button>
                    )}

                    <button
                        type="button"
                        onClick={() => onNavigateRoute?.(rotaFuturistica)}
                        style={{
                            padding: '8px 14px',
                            borderRadius: '8px',
                            border: '1px solid #00f0ff',
                            backgroundColor: '#1e1b4b',
                            color: '#67e8f9',
                            fontSize: '12px',
                            fontWeight: 'bold',
                            cursor: 'pointer'
                        }}
                    >
                        ⚡ Abrir Versão Futurística
                    </button>

                    <button
                        type="button"
                        onClick={onClose}
                        style={{
                            padding: '8px 14px',
                            borderRadius: '8px',
                            border: '1px solid #334155',
                            backgroundColor: 'transparent',
                            color: '#e2e8f0',
                            fontSize: '12px',
                            cursor: 'pointer'
                        }}
                    >
                        Fechar
                    </button>
                </div>
            </div>
        </div>
    );
}

function GlobalMapas15Host() {
    const [mapaModal, setMapaModal] = useState(null);

    useEffect(() => {
        const unsubscribeMap = roboChestNameManager.onMapOpen((mapa, { mode }) => {
            if (mode === 'modal') {
                setMapaModal(mapa);
            }
        });
        return () => unsubscribeMap();
    }, []);

    const irParaRota = (href) => {
        setMapaModal(null);
        if (typeof window !== 'undefined' && href && href !== '#') {
            window.location.assign(href);
        }
    };

    return (
        <Mapas15Modal
            mapa={mapaModal}
            onClose={() => setMapaModal(null)}
            onNavigateRoute={irParaRota}
        />
    );
}

if (typeof document !== 'undefined') {
    const hostId = 'emanuel-nomerobos3d-global-modal';
    if (!document.getElementById(hostId)) {
        const host = document.createElement('div');
        host.id = hostId;
        host.setAttribute('data-nomerobos3d-ui', 'true');
        document.body.appendChild(host);
        import('react-dom/client').then(({ createRoot }) => {
            createRoot(host).render(React.createElement(GlobalMapas15Host));
        }).catch(() => {});
    }
}

export function RoboChestNameWidget() {
    const mountRef = useRef(null);
    const [robotName, setRobotName] = useState(roboChestNameManager.getName() || 'Robotoc');

    useEffect(() => {
        const unsubscribeName = roboChestNameManager.onNameChange((novoNome) => {
            setRobotName(novoNome);
        });
        return () => {
            unsubscribeName();
        };
    }, []);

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

        const manager = new RoboChestNameManager(robotName, { openMode: 'none', autoAttachDom: false });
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
            manager.destroy();
            if (container && renderer.domElement && container.contains(renderer.domElement)) {
                container.removeChild(renderer.domElement);
            }
            renderer.dispose();
        };
    }, [robotName]);

    const selecionarRobo = (nome) => {
        setRobotName(nome);
        roboChestNameManager.setName(nome);
    };

    return (
        <div
            data-nomerobos3d-ui="true"
            style={{
                backgroundColor: 'rgba(255, 255, 255, 0.72)',
                border: '1px solid rgba(255, 255, 255, 0.9)',
                borderRadius: '12px',
                padding: '8px',
                color: '#0f172a'
            }}
        >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px', gap: '6px' }}>
                <span style={{ fontSize: '9px', color: '#0284c7', fontWeight: 'bold' }}>
                    🤖 TEXTURA PEITO 3D:
                </span>
                <div style={{ display: 'flex', gap: '4px' }}>
                    <button
                        type="button"
                        onClick={() => selecionarRobo('Robotoc')}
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
                        onClick={() => selecionarRobo('Vegatocnyx')}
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