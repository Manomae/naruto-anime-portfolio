import React, { useState, useEffect, useRef, useMemo } from 'react';
import { CATALOGO_CARTAS as CATALOGO_EXTERNO } from './imagensdecardsem';

const CATALOGO_BASE =
  Array.isArray(CATALOGO_EXTERNO) && CATALOGO_EXTERNO.length > 0
    ? CATALOGO_EXTERNO
    : [
        {
          nome: 'Robotoc - Guardião Alfa',
          atk: 3200,
          def: 2800,
          nivel: 8,
          atributo: 'LUZ',
          tipo: 'Máquina',
          categoria: 'MONSTRO',
          cor: '#00f0ff',
          aura: '#e0f2fe',
          imagem: '/assets/cards/emanuel-art/robotoc-guardiao-alfa.jpg',
          efeito: 'Unidade tática níquel e azul do universo Emanuel ART.'
        },
        {
          nome: 'Vegatocnyx - Bio-Cósmico',
          atk: 3400,
          def: 2900,
          nivel: 8,
          atributo: 'TREVAS',
          tipo: 'Guerreiro',
          categoria: 'MONSTRO',
          cor: '#ec4899',
          aura: '#fbcfe8',
          imagem: '/assets/cards/emanuel-art/vegatocnyx-bio-cosmico.jpg',
          efeito: 'Pulso cyber-neon de alta energia na arena Emanuel ART.'
        }
      ];

const BOOSTERS_CONFIG = [
  {
    id: 'booster_yugi_kaiba_robos',
    nome: 'Booster Edição Limitada • Monsters Emanuel ART',
    subtitulo: '5 Cards por Pacote • Vegatocnyx, Robotoc, Yugi & Kaiba',
    cor: '#00f0ff',
    borda: '#38bdf8',
    imagemBooster: '/assets/boosters/boster1.jpg',
    chancePrismatica: 0.45
  },
  {
    id: 'booster_vegatocnyx_robotoc',
    nome: 'Booster Edição Limitada • Vegatocnyx & Robotoc 3D',
    subtitulo: '5 Cards por Pacote • Destaque Robô Feminina & Guardião',
    cor: '#facc15',
    borda: '#f59e0b',
    imagemBooster: '/assets/boosters/boster2.jpg',
    chancePrismatica: 0.55
  }
];

const TIPOS_PRISMATICA = [
  {
    id: 'PRISMATICA_HOLO',
    nome: 'Prismática Holográfica',
    cor: '#00f0ff',
    sombra: '0 0 18px rgba(0, 240, 255, 0.75)'
  },
  {
    id: 'PRISMATICA_ARCO_IRIS',
    nome: 'Prismática Arco-Íris',
    cor: '#f472b6',
    sombra: '0 0 20px rgba(244, 114, 182, 0.78)'
  },
  {
    id: 'PRISMATICA_ULTRA_FUTURISTA',
    nome: 'Prismática Ultra Futurista',
    cor: '#a855f7',
    sombra: '0 0 24px rgba(168, 85, 247, 0.88), 0 0 12px rgba(0, 240, 255, 0.75)'
  }
];

const SUGESTOES_ARTES_3D = [
  {
    id: 'sug-1',
    nome: 'Robotoc — Núcleo Níquel Imperial 3D',
    atk: 3300,
    def: 2900,
    nivel: 8,
    atributo: 'LUZ',
    tipo: 'Máquina',
    categoria: 'MONSTRO',
    cor: '#00f0ff',
    aura: '#e0f2fe',
    efeito: 'Quando invocado, ganha +600 ATK e protege cartas Emanuel ART de efeitos destrutivos.',
    promptImagem:
      '3D anime trading card art of Robotoc mech warrior in polished nickel-white and metallic-blue armor with glowing cyan core, futuristic cyber-ninja arena background, vertical 9:16, Emanuel ART style, high detail'
  },
  {
    id: 'sug-2',
    nome: 'Vegatocnyx — Valkyrie Cyber-Neon 3D',
    atk: 3250,
    def: 2750,
    nivel: 8,
    atributo: 'LUZ',
    tipo: 'Guerreiro',
    categoria: 'MONSTRO',
    cor: '#ec4899',
    aura: '#fbcfe8',
    efeito: 'Permite 2 ataques por turno contra monstros em posição de ataque.',
    promptImagem:
      '3D anime trading card art of Vegatocnyx female cyber-robot with flowing neon-blue cable hair, sleek nickel-white and cyan-blue armor, dynamic holographic energy rings, vertical 9:16, Emanuel ART style'
  },
  {
    id: 'sug-3',
    nome: 'Faraó & Dragão Prismático Emanuel ART',
    atk: 3500,
    def: 3000,
    nivel: 10,
    atributo: 'LUZ',
    tipo: 'Dragão',
    categoria: 'MONSTRO',
    cor: '#facc15',
    aura: '#fef08a',
    efeito: 'Inibe ativações no turno de batalha e causa dano perfurante.',
    promptImagem:
      'Epic 3D trading card illustration combining ancient golden millennium energy, futuristic holographic dragon wings, and metallic blue-white cyber accents, vertical 9:16, Emanuel ART limited edition'
  },
  {
    id: 'sug-4',
    nome: 'Arena Dimensional Emanuel.OS',
    atk: 2600,
    def: 2600,
    nivel: 6,
    atributo: 'LUZ',
    tipo: 'Campo',
    categoria: 'MAGIA',
    cor: '#38bdf8',
    aura: '#bae6fd',
    efeito: 'Todas as cartas do seu baralho montado ganham +400 ATK e +400 DEF.',
    promptImagem:
      'Futuristic 3D holographic duel stadium floating in a starry cyber-grid universe with cyan and gold light beams, vertical 9:16 card artwork, Emanuel ART'
  }
];

function sortearPrismaticaAleatoria(chance = 0.45) {
  if (Math.random() > chance) return null;
  const idx = Math.floor(Math.random() * TIPOS_PRISMATICA.length);
  return TIPOS_PRISMATICA[idx];
}

function gerar5CartasBooster(boosterConfig) {
  const cartas = [];
  for (let i = 0; i < 5; i++) {
    const base = CATALOGO_BASE[Math.floor(Math.random() * CATALOGO_BASE.length)];
    const prismatica = sortearPrismaticaAleatoria(boosterConfig?.chancePrismatica ?? 0.45);
    cartas.push({
      ...base,
      uid: `booster-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 7)}`,
      prismatica,
      origemBooster: boosterConfig?.nome || 'Booster Emanuel ART',
      obtidaEm: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
    });
  }
  return cartas;
}

function criarOpcoesPacotinhos(booster) {
  return Array.from({ length: 5 }, (_, i) => ({
    slot: i + 1,
    selo: ['ALPHA', 'NEON', 'PRIME', 'GOLD', 'CYBER'][i] || `PACK #${i + 1}`,
    corBorda: i % 2 === 0 ? booster.cor : '#a855f7'
  }));
}

function gerarImagemResumoBaralho(nomeBaralho, cartas) {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 720;
  canvas.height = 1080;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const grad = ctx.createLinearGradient(0, 0, 720, 1080);
  grad.addColorStop(0, '#040b1f');
  grad.addColorStop(0.5, '#0f172a');
  grad.addColorStop(1, '#020617');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 720, 1080);

  ctx.strokeStyle = '#00f0ff';
  ctx.lineWidth = 12;
  ctx.strokeRect(24, 24, 672, 1032);

  ctx.fillStyle = '#00f0ff';
  ctx.font = 'bold 22px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('EMANUEL ART • BARALHO DOS BOOSTERS', 360, 82);

  ctx.fillStyle = '#fde047';
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText(String(nomeBaralho || 'Meu Baralho Emanuel ART').slice(0, 28), 360, 135);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '20px sans-serif';
  ctx.fillText(`Total de cartas no baralho: ${cartas.length}`, 360, 175);

  cartas.slice(0, 12).forEach((c, idx) => {
    const y = 230 + idx * 58;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
    ctx.fillRect(70, y - 28, 580, 46);
    ctx.strokeStyle = c.prismatica?.cor || '#38bdf8';
    ctx.lineWidth = 2;
    ctx.strokeRect(70, y - 28, 580, 46);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 18px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`${idx + 1}. ${c.nome}`, 88, y + 2);

    ctx.fillStyle = c.prismatica?.cor || '#00f0ff';
    ctx.font = 'bold 15px monospace';
    ctx.textAlign = 'right';
    ctx.fillText(
      c.prismatica ? `✨ ${c.prismatica.nome}` : `ATK ${c.atk} / DEF ${c.def}`,
      632,
      y + 2
    );
  });

  ctx.fillStyle = '#00f0ff';
  ctx.font = 'bold 18px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('Compartilhado via Emanuel ART Cards', 360, 1005);

  return canvas.toDataURL('image/png');
}

export default function BoosterEmanuelArt3D({
  onAdicionarCartasAoDeck,
  onMontarBaralhoNaArena,
  onClose
}) {
  const [abaAtiva, setAbaAtiva] = useState('boosters');
  const [boosterSelecionadoId, setBoosterSelecionadoId] = useState(BOOSTERS_CONFIG[0].id);

  const [aberturasGratisHoje, setAberturasGratisHoje] = useState(0);
  const [ultimoCicloGratis, setUltimoCicloGratis] = useState(() => Date.now());
  const limiteGratisDiario = 3;

  const [pacotesProntos, setPacotesProntos] = useState(3);

  // Etapas: 'idle' | 'escolher' | 'rasgar' | 'revelando'
  const [etapaAbertura, setEtapaAbertura] = useState('idle');
  const [opcoesPacotinhos, setOpcoesPacotinhos] = useState([]);
  const [pacotinhoEscolhido, setPacotinhoEscolhido] = useState(null);
  const [progressoCorte, setProgressoCorte] = useState(0);
  const [cartasSaindo, setCartasSaindo] = useState([]);
  const [cartasVisiveisCount, setCartasVisiveisCount] = useState(0);

  const [cartasRecemAbertas, setCartasRecemAbertas] = useState([]);
  const [nomeBaralho, setNomeBaralho] = useState('Baralho Vegatocnyx & Robotoc');
  const [baralhoMontado, setBaralhoMontado] = useState([]);
  const [statusMsg, setStatusMsg] = useState(
    '3 boosters grátis por dia disponíveis! Clique em Abrir Pacote, escolha um pacotinho e passe o dedo/mouse para rasgar.'
  );

  const raspandoRef = useRef(false);
  const ultimoPontoRef = useRef(null);
  const corteCanvasRef = useRef(null);

  const gratisRestantesHoje = useMemo(() => {
    const horasPassadas = (Date.now() - ultimoCicloGratis) / (1000 * 60 * 60);
    if (horasPassadas >= 24) return limiteGratisDiario;
    return Math.max(0, limiteGratisDiario - aberturasGratisHoje);
  }, [aberturasGratisHoje, ultimoCicloGratis]);

  const boosterAtual = useMemo(
    () => BOOSTERS_CONFIG.find((b) => b.id === boosterSelecionadoId) || BOOSTERS_CONFIG[0],
    [boosterSelecionadoId]
  );

  const resgatarBoosterGratisDiario = () => {
    const horasPassadas = (Date.now() - ultimoCicloGratis) / (1000 * 60 * 60);
    let usadosAtuais = aberturasGratisHoje;
    if (horasPassadas >= 24) {
      setUltimoCicloGratis(Date.now());
      usadosAtuais = 0;
    }

    if (usadosAtuais >= limiteGratisDiario) {
      setStatusMsg('⏳ Você já usou seus 3 boosters grátis de hoje! Volte amanhã.');
      return;
    }

    setAberturasGratisHoje(usadosAtuais + 1);
    setPacotesProntos((p) => p + 1);
    setStatusMsg(
      `🎁 +1 Booster Grátis resgatado! (${limiteGratisDiario - (usadosAtuais + 1)} grátis restantes hoje)`
    );
  };

  const iniciarSelecaoPacotinho = () => {
    if (pacotesProntos <= 0) {
      setStatusMsg('⚠️ Nenhum booster na fila! Resgate grátis ou clique em "+1 Booster na Fila".');
      return;
    }
    setOpcoesPacotinhos(criarOpcoesPacotinhos(boosterAtual));
    setPacotinhoEscolhido(null);
    setProgressoCorte(0);
    setCartasSaindo([]);
    setCartasVisiveisCount(0);
    setEtapaAbertura('escolher');
    setStatusMsg('Uma fileira de pacotinhos apareceu! Toque em um pacotinho para escolher.');
  };

  const escolherPacotinho = (pack) => {
    setPacotinhoEscolhido(pack);
    setProgressoCorte(0);
    setEtapaAbertura('rasgar');
    setStatusMsg(
      `Pacotinho #${pack.slot} (${pack.selo}) selecionado! Passe o dedo ou o mouse sobre ele para rasgar.`
    );
  };

  const concluirRasgoERevelarCartas = () => {
    if (etapaAbertura === 'revelando') return;
    setProgressoCorte(100);
    setEtapaAbertura('revelando');

    const sorteadas = gerar5CartasBooster(boosterAtual);
    setPacotesProntos((prev) => Math.max(0, prev - 1));
    setCartasSaindo(sorteadas);
    setCartasVisiveisCount(0);
    setCartasRecemAbertas((prev) => [...sorteadas, ...prev]);
    onAdicionarCartasAoDeck?.(sorteadas);

    const qtdPrismaticas = sorteadas.filter((c) => Boolean(c.prismatica)).length;
    setStatusMsg(
      `⚡ Pacotinho rasgado! 5 cartas saindo (${qtdPrismaticas} prismática(s)). Exclua as que não gostar ou monte seu baralho!`
    );
  };

  const abrirTodosDeUmaVez = () => {
    const qtd = pacotesProntos;
    if (qtd <= 0) {
      setStatusMsg('⚠️ Nenhum booster disponível para abrir.');
      return;
    }
    const todasNovas = [];
    for (let p = 0; p < qtd; p++) {
      todasNovas.push(...gerar5CartasBooster(boosterAtual));
    }
    setPacotesProntos(0);
    setCartasSaindo(todasNovas);
    setCartasVisiveisCount(todasNovas.length);
    setCartasRecemAbertas((prev) => [...todasNovas, ...prev]);
    onAdicionarCartasAoDeck?.(todasNovas);
    setEtapaAbertura('revelando');

    const qtdPrismaticas = todasNovas.filter((c) => Boolean(c.prismatica)).length;
    setStatusMsg(
      `⚡ ${qtd} booster(s) aberto(s) de uma vez! ${todasNovas.length} cartas (${qtdPrismaticas} prismática(s)).`
    );
  };

  useEffect(() => {
    if (etapaAbertura !== 'revelando' || cartasSaindo.length === 0) return;
    if (cartasVisiveisCount >= cartasSaindo.length) return;

    const timer = setTimeout(() => {
      setCartasVisiveisCount((c) => c + 1);
    }, 180);

    return () => clearTimeout(timer);
  }, [etapaAbertura, cartasSaindo, cartasVisiveisCount]);

  useEffect(() => {
    if (etapaAbertura !== 'rasgar') return;
    const canvas = corteCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }, [etapaAbertura, progressoCorte === 0]);

  const registrarRiscoNaTela = (clientX, clientY) => {
    const canvas = corteCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const y = ((clientY - rect.top) / rect.height) * canvas.height;

    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.save();
      ctx.strokeStyle = '#00f0ff';
      ctx.shadowColor = '#facc15';
      ctx.shadowBlur = 16;
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      ctx.beginPath();
      if (ultimoPontoRef.current) {
        ctx.moveTo(ultimoPontoRef.current.x, ultimoPontoRef.current.y);
        ctx.lineTo(x, y);
      } else {
        ctx.arc(x, y, 6, 0, Math.PI * 2);
      }
      ctx.stroke();
      ctx.restore();
    }

    const distancia = ultimoPontoRef.current
      ? Math.hypot(x - ultimoPontoRef.current.x, y - ultimoPontoRef.current.y)
      : 18;
    ultimoPontoRef.current = { x, y };

    setProgressoCorte((prev) => {
      const proximo = Math.min(100, prev + Math.max(4, distancia * 0.22));
      if (proximo >= 100) {
        setTimeout(() => concluirRasgoERevelarCartas(), 80);
      }
      return proximo;
    });
  };

  const excluirCartaRecemAberta = (uid) => {
    const alvo = cartasRecemAbertas.find((c) => c.uid === uid);
    setCartasRecemAbertas((prev) => prev.filter((c) => c.uid !== uid));
    setCartasSaindo((prev) => prev.filter((c) => c.uid !== uid));
    setBaralhoMontado((prev) => prev.filter((c) => c.uid !== uid));
    if (alvo) {
      setStatusMsg(`🗑️ Carta "${alvo.nome}" excluída.`);
    }
  };

  const alternarCartaNoBaralho = (carta) => {
    setBaralhoMontado((prev) => {
      const existe = prev.some((c) => c.uid === carta.uid);
      if (existe) return prev.filter((c) => c.uid !== carta.uid);
      return [...prev, carta];
    });
  };

  const montarBaralhoComCartasGanhas = () => {
    const fonte = baralhoMontado.length > 0 ? baralhoMontado : cartasRecemAbertas;
    if (fonte.length === 0) {
      setStatusMsg('⚠️ Abra boosters primeiro para montar um baralho com as cartas ganhas!');
      return;
    }

    setBaralhoMontado(fonte);
    onMontarBaralhoNaArena?.(fonte, nomeBaralho);
    setStatusMsg(
      `🃏 Baralho "${nomeBaralho}" montado com ${fonte.length} carta(s) e enviado para o jogo!`
    );
  };

  const compartilharBaralhoMontado = async () => {
    const lista = baralhoMontado.length > 0 ? baralhoMontado : cartasRecemAbertas;
    if (lista.length === 0) {
      setStatusMsg('⚠️ Nenhum baralho com cartas ganhas para compartilhar ainda.');
      return;
    }

    const resumoTexto = [
      `🃏 ${nomeBaralho} (${lista.length} cartas) — Emanuel ART`,
      ...lista.map(
        (c, i) =>
          `${i + 1}. ${c.nome} [ATK ${c.atk}/DEF ${c.def}]${c.prismatica ? ` ✨ ${c.prismatica.nome}` : ''}`
      )
    ].join('\n');

    const dataUrl = gerarImagemResumoBaralho(nomeBaralho, lista);

    try {
      if (navigator?.share) {
        if (dataUrl && navigator?.canShare) {
          const blob = await (await fetch(dataUrl)).blob();
          const file = new File([blob], `${nomeBaralho.toLowerCase().replace(/\s+/g, '-')}.png`, {
            type: 'image/png'
          });
          if (navigator.canShare({ files: [file] })) {
            await navigator.share({
              title: `${nomeBaralho} — Emanuel ART`,
              text: resumoTexto,
              files: [file]
            });
            setStatusMsg(`📲 Baralho "${nomeBaralho}" compartilhado com imagem!`);
            return;
          }
        }
        await navigator.share({
          title: `${nomeBaralho} — Emanuel ART`,
          text: resumoTexto
        });
        setStatusMsg(`📲 Baralho "${nomeBaralho}" compartilhado!`);
        return;
      }
    } catch {
      // Fallback para área de transferência / download
    }

    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(resumoTexto);
      }
    } catch {
      // Ignora erro de clipboard
    }

    if (dataUrl) {
      const link = document.createElement('a');
      link.href = dataUrl;
      link.download = `${(nomeBaralho || 'baralho-emanuel-art').toLowerCase().replace(/\s+/g, '-')}.png`;
      link.click();
    }

    setStatusMsg(
      `📋 Lista do baralho "${nomeBaralho}" copiada e imagem gerada para compartilhar!`
    );
  };

  const criarCarta3DPelaSugestao = (sugestao) => {
    const prismatica = sortearPrismaticaAleatoria(0.65);
    const novaCarta = {
      id: sugestao.id,
      nome: sugestao.nome,
      atk: sugestao.atk,
      def: sugestao.def,
      nivel: sugestao.nivel,
      atributo: sugestao.atributo,
      tipo: sugestao.tipo,
      categoria: sugestao.categoria,
      cor: sugestao.cor,
      aura: sugestao.aura,
      efeito: sugestao.efeito,
      prismatica,
      uid: `sug-card-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
    };

    setCartasRecemAbertas((prev) => [novaCarta, ...prev]);
    setBaralhoMontado((prev) => [novaCarta, ...prev]);
    onAdicionarCartasAoDeck?.([novaCarta]);
    setStatusMsg(
      `🎨 Nova carta 3D "${novaCarta.nome}" criada e adicionada às cartas abertas & baralho!`
    );
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'radial-gradient(circle at top, #0c1b3a 0%, #050814 75%)',
        color: '#ffffff',
        fontFamily: `'Segoe UI', Roboto, Helvetica, sans-serif`,
        padding: '16px',
        boxSizing: 'border-box'
      }}
    >
      <style>{`
        @keyframes giroPacotinho {
          0% { transform: rotateY(-14deg) translateY(0px); }
          50% { transform: rotateY(14deg) translateY(-6px); }
          100% { transform: rotateY(-14deg) translateY(0px); }
        }
        @keyframes cartaSaindoAnim {
          0% {
            opacity: 0;
            transform: translateY(36px) scale(0.75) rotate(-6deg);
          }
          100% {
            opacity: 1;
            transform: translateY(0px) scale(1) rotate(0deg);
          }
        }
      `}</style>

      <div
        style={{
          maxWidth: '1140px',
          margin: '0 auto',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '10px',
          borderBottom: '2px solid #00f0ff',
          paddingBottom: '12px'
        }}
      >
        <div>
          <div style={{ fontSize: '10px', color: '#00f0ff', fontWeight: 'bold', letterSpacing: '0.8px' }}>
            EMANUEL ART CARDS • EDIÇÃO LIMITADA 3D
          </div>
          <h2 style={{ margin: '2px 0 0 0', fontSize: '20px' }}>
            📦 Boosters 3D (5 Cartas) • Prismáticas • Baralho & Compartilhar
          </h2>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <span
            style={{
              background: 'rgba(2, 6, 23, 0.85)',
              border: '1px solid #4ade80',
              borderRadius: '10px',
              padding: '5px 10px',
              fontSize: '11.5px',
              color: '#4ade80',
              fontWeight: 'bold'
            }}
          >
            🆓 Grátis Hoje: {gratisRestantesHoje}/{limiteGratisDiario}
          </span>
          <span
            style={{
              background: 'rgba(2, 6, 23, 0.85)',
              border: '1px solid #00f0ff',
              borderRadius: '10px',
              padding: '5px 10px',
              fontSize: '11.5px',
              color: '#00f0ff',
              fontWeight: 'bold'
            }}
          >
            📦 Na Fila: {pacotesProntos}
          </span>
          {onClose && (
            <button
              onClick={onClose}
              style={{
                background: '#ef4444',
                border: 'none',
                color: '#fff',
                borderRadius: '10px',
                padding: '6px 12px',
                fontWeight: 'bold',
                cursor: 'pointer'
              }}
            >
              ✕ Voltar
            </button>
          )}
        </div>
      </div>

      <div
        style={{
          maxWidth: '1140px',
          margin: '10px auto 0',
          background: 'rgba(15, 23, 42, 0.9)',
          border: '1px solid rgba(250, 204, 21, 0.45)',
          borderRadius: '12px',
          padding: '9px 14px',
          fontSize: '12px',
          color: '#fde047'
        }}
      >
        {statusMsg}
      </div>

      <div
        style={{
          maxWidth: '1140px',
          margin: '12px auto 0',
          display: 'flex',
          gap: '8px',
          flexWrap: 'wrap'
        }}
      >
        {[
          { id: 'boosters', label: `📦 Boosters (5 Cartas) • Fila: ${pacotesProntos}` },
          { id: 'baralho', label: `🃏 Montar & Compartilhar Baralho (${baralhoMontado.length})` },
          { id: 'artes', label: '🎨 Sugestões de Artes p/ Novas Cards 3D' }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setAbaAtiva(tab.id)}
            style={{
              padding: '8px 14px',
              borderRadius: '12px',
              border: abaAtiva === tab.id ? '2px solid #00f0ff' : '1px solid rgba(148,163,184,0.3)',
              background: abaAtiva === tab.id ? 'rgba(0, 240, 255, 0.2)' : 'rgba(15, 23, 42, 0.8)',
              color: abaAtiva === tab.id ? '#00f0ff' : '#cbd5e1',
              fontWeight: 'bold',
              fontSize: '12px',
              cursor: 'pointer'
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div style={{ maxWidth: '1140px', margin: '14px auto 0' }}>
        {abaAtiva === 'boosters' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                gap: '12px'
              }}
            >
              {BOOSTERS_CONFIG.map((b) => {
                const selecionado = b.id === boosterSelecionadoId;
                return (
                  <div
                    key={b.id}
                    onClick={() => setBoosterSelecionadoId(b.id)}
                    style={{
                      cursor: 'pointer',
                      background: 'linear-gradient(160deg, rgba(15,23,42,0.96), rgba(2,6,23,0.98))',
                      border: selecionado ? `2.5px solid ${b.cor}` : '1px solid rgba(148,163,184,0.3)',
                      boxShadow: selecionado ? `0 0 22px ${b.cor}44` : 'none',
                      borderRadius: '16px',
                      padding: '12px',
                      display: 'flex',
                      gap: '12px',
                      alignItems: 'center'
                    }}
                  >
                    <div
                      style={{
                        width: '86px',
                        height: '132px',
                        borderRadius: '10px',
                        overflow: 'hidden',
                        border: `1.5px solid ${b.borda}`,
                        background: 'linear-gradient(180deg, #e2e8f0, #0284c7)',
                        flexShrink: 0,
                        position: 'relative',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        padding: '6px',
                        color: '#020617',
                        fontWeight: '900',
                        fontSize: '9px',
                        textAlign: 'center'
                      }}
                    >
                      <img
                        src={b.imagemBooster}
                        alt={b.nome}
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                        style={{
                          position: 'absolute',
                          inset: 0,
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover'
                        }}
                      />
                      <span style={{ position: 'relative', zIndex: 1, color: '#fde047', textShadow: '0 1px 3px #000' }}>
                        EDIÇÃO LIMITADA
                      </span>
                      <span style={{ position: 'relative', zIndex: 1, color: '#fff', textShadow: '0 1px 3px #000' }}>
                        EMANUEL ART
                      </span>
                      <span style={{ position: 'relative', zIndex: 1, color: '#00f0ff', textShadow: '0 1px 3px #000' }}>
                        5 CARDS
                      </span>
                    </div>

                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: '10px', fontWeight: 'bold', color: b.cor }}>
                        {selecionado ? '✓ BOOSTER SELECIONADO' : 'CLIQUE PARA SELECIONAR'}
                      </div>
                      <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#fff', marginTop: '3px' }}>
                        {b.nome}
                      </div>
                      <div style={{ fontSize: '11px', color: '#cbd5e1', marginTop: '4px' }}>
                        {b.subtitulo}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div
              style={{
                background: 'rgba(15, 23, 42, 0.94)',
                border: '1.5px solid #00f0ff',
                borderRadius: '14px',
                padding: '12px 14px',
                display: 'flex',
                flexWrap: 'wrap',
                gap: '8px',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}
            >
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <button
                  onClick={resgatarBoosterGratisDiario}
                  style={{
                    padding: '8px 13px',
                    borderRadius: '10px',
                    border: 'none',
                    background: gratisRestantesHoje > 0 ? '#22c55e' : '#334155',
                    color: gratisRestantesHoje > 0 ? '#020617' : '#94a3b8',
                    fontWeight: '900',
                    fontSize: '11.5px',
                    cursor: 'pointer'
                  }}
                >
                  🆓 Pegar Grátis ({gratisRestantesHoje}/3 hoje)
                </button>

                <button
                  onClick={() => setPacotesProntos((p) => p + 1)}
                  style={{
                    padding: '8px 12px',
                    borderRadius: '10px',
                    border: '1px solid #facc15',
                    background: 'rgba(250,204,21,0.14)',
                    color: '#fde047',
                    fontWeight: 'bold',
                    fontSize: '11px',
                    cursor: 'pointer'
                  }}
                >
                  +1 Booster na Fila
                </button>
              </div>

              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <button
                  disabled={pacotesProntos <= 0}
                  onClick={iniciarSelecaoPacotinho}
                  style={{
                    padding: '9px 15px',
                    borderRadius: '10px',
                    border: 'none',
                    background: pacotesProntos > 0 ? '#00f0ff' : '#334155',
                    color: pacotesProntos > 0 ? '#020617' : '#94a3b8',
                    fontWeight: '900',
                    fontSize: '12px',
                    cursor: pacotesProntos > 0 ? 'pointer' : 'not-allowed'
                  }}
                >
                  📦 Abrir 1 Pacote (5 Cartas)
                </button>

                <button
                  disabled={pacotesProntos <= 0}
                  onClick={abrirTodosDeUmaVez}
                  style={{
                    padding: '9px 15px',
                    borderRadius: '10px',
                    border: 'none',
                    background: pacotesProntos > 0 ? '#facc15' : '#334155',
                    color: pacotesProntos > 0 ? '#020617' : '#94a3b8',
                    fontWeight: '900',
                    fontSize: '12px',
                    cursor: pacotesProntos > 0 ? 'pointer' : 'not-allowed'
                  }}
                >
                  ⚡ Abrir Todos de Uma Vez ({pacotesProntos})
                </button>
              </div>
            </div>

            {etapaAbertura === 'escolher' && (
              <div
                style={{
                  background: 'rgba(2, 6, 23, 0.95)',
                  border: '2px solid #00f0ff',
                  borderRadius: '18px',
                  padding: '16px'
                }}
              >
                <div style={{ fontSize: '13px', fontWeight: '900', color: '#00f0ff', marginBottom: '10px' }}>
                  Escolha um dos pacotinhos girando:
                </div>
                <div
                  style={{
                    display: 'flex',
                    gap: '12px',
                    overflowX: 'auto',
                    paddingBottom: '8px',
                    perspective: '800px'
                  }}
                >
                  {opcoesPacotinhos.map((pack, idx) => (
                    <button
                      key={pack.slot}
                      onClick={() => escolherPacotinho(pack)}
                      style={{
                        minWidth: '108px',
                        height: '162px',
                        borderRadius: '14px',
                        border: `2px solid ${pack.corBorda}`,
                        background: 'linear-gradient(155deg, #0c4a6e, #0f172a 60%, #1e1b4b)',
                        color: '#fff',
                        cursor: 'pointer',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '10px 8px',
                        animation: `giroPacotinho 2.4s ease-in-out ${idx * 0.22}s infinite`,
                        boxShadow: `0 0 18px ${pack.corBorda}44`
                      }}
                    >
                      <span style={{ fontSize: '9px', color: '#fde047', fontWeight: '900' }}>
                        PACOTE #{pack.slot}
                      </span>
                      <span style={{ fontSize: '13px', fontWeight: '900', color: '#00f0ff' }}>
                        {pack.selo}
                      </span>
                      <span style={{ fontSize: '9px', color: '#e2e8f0' }}>TOQUE PARA PEGAR</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {etapaAbertura === 'rasgar' && pacotinhoEscolhido && (
              <div
                style={{
                  background: 'rgba(2, 6, 23, 0.96)',
                  border: '2px solid #facc15',
                  borderRadius: '18px',
                  padding: '16px',
                  textAlign: 'center',
                  userSelect: 'none',
                  touchAction: 'none'
                }}
              >
                <div style={{ fontSize: '13px', fontWeight: '900', color: '#fde047', marginBottom: '4px' }}>
                  Passe o dedo ou o mouse sobre o pacotinho para rasgar ({Math.round(progressoCorte)}%)
                </div>
                <div style={{ fontSize: '11px', color: '#94a3b8', marginBottom: '12px' }}>
                  Pacotinho #{pacotinhoEscolhido.slot} • {boosterAtual.nome}
                </div>

                <div
                  onPointerDown={(e) => {
                    raspandoRef.current = true;
                    ultimoPontoRef.current = null;
                    registrarRiscoNaTela(e.clientX, e.clientY);
                  }}
                  onPointerMove={(e) => {
                    if (!raspandoRef.current) return;
                    registrarRiscoNaTela(e.clientX, e.clientY);
                  }}
                  onPointerUp={() => {
                    raspandoRef.current = false;
                    ultimoPontoRef.current = null;
                  }}
                  onPointerLeave={() => {
                    raspandoRef.current = false;
                    ultimoPontoRef.current = null;
                  }}
                  style={{
                    position: 'relative',
                    width: '210px',
                    height: '310px',
                    margin: '0 auto 12px auto',
                    borderRadius: '16px',
                    overflow: 'hidden',
                    border: '2px solid #00f0ff',
                    background: 'linear-gradient(160deg, #0369a1, #0f172a 55%, #1e293b)',
                    boxShadow: '0 0 28px rgba(0, 240, 255, 0.35)',
                    cursor: 'crosshair'
                  }}
                >
                  <img
                    src={boosterAtual.imagemBooster}
                    alt={boosterAtual.nome}
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                    style={{ width: '100%', height: '100%', objectFit: 'cover', pointerEvents: 'none' }}
                  />

                  <div
                    style={{
                      position: 'absolute',
                      top: '28%',
                      left: '-8%',
                      right: '-8%',
                      height: '6px',
                      background: 'linear-gradient(90deg, transparent, #fde047, #00f0ff, transparent)',
                      transform: 'rotate(-7deg)',
                      pointerEvents: 'none',
                      opacity: 0.75
                    }}
                  />

                  <canvas
                    ref={corteCanvasRef}
                    width={210}
                    height={310}
                    style={{
                      position: 'absolute',
                      inset: 0,
                      width: '100%',
                      height: '100%',
                      pointerEvents: 'none'
                    }}
                  />
                </div>

                <button
                  onClick={concluirRasgoERevelarCartas}
                  style={{
                    padding: '8px 16px',
                    borderRadius: '10px',
                    border: '1px solid #facc15',
                    background: 'rgba(250, 204, 21, 0.16)',
                    color: '#fde047',
                    fontWeight: 'bold',
                    fontSize: '11px',
                    cursor: 'pointer'
                  }}
                >
                  Rasgar Pacote Agora
                </button>
              </div>
            )}

            {etapaAbertura === 'revelando' && cartasSaindo.length > 0 && (
              <div
                style={{
                  background: 'rgba(15, 23, 42, 0.96)',
                  border: '2px solid #22c55e',
                  borderRadius: '18px',
                  padding: '16px'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', flexWrap: 'wrap', gap: '8px' }}>
                  <strong style={{ color: '#4ade80', fontSize: '13px' }}>
                    Cartas Saindo ({cartasVisiveisCount}/{cartasSaindo.length})
                  </strong>
                  <button
                    onClick={() => setEtapaAbertura('idle')}
                    style={{
                      padding: '5px 10px',
                      borderRadius: '8px',
                      border: '1px solid #00f0ff',
                      background: 'transparent',
                      color: '#00f0ff',
                      fontSize: '10.5px',
                      fontWeight: 'bold',
                      cursor: 'pointer'
                    }}
                  >
                    Concluir
                  </button>
                </div>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
                    gap: '12px'
                  }}
                >
                  {cartasSaindo.slice(0, cartasVisiveisCount).map((carta) => (
                    <div
                      key={carta.uid}
                      style={{
                        background: 'linear-gradient(165deg, #0f172a, #1e293b)',
                        border: carta.prismatica ? '2px solid #facc15' : `1.5px solid ${carta.cor || '#00f0ff'}`,
                        borderRadius: '12px',
                        padding: '8px',
                        animation: 'cartaSaindoAnim 0.36s ease-out forwards',
                        boxShadow: carta.prismatica?.sombra || 'none'
                      }}
                    >
                      <div style={{ fontSize: '9px', color: carta.prismatica ? carta.prismatica.cor : '#00f0ff', fontWeight: '900' }}>
                        {carta.prismatica ? `✨ ${carta.prismatica.nome}` : 'Padrão'}
                      </div>
                      <div style={{ fontSize: '12px', fontWeight: '900', color: '#fff', marginTop: '3px' }}>
                        {carta.nome}
                      </div>
                      <div style={{ fontSize: '10px', color: '#94a3b8', fontFamily: 'monospace', marginTop: '2px' }}>
                        ATK {carta.atk} / DEF {carta.def}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', flexWrap: 'wrap', gap: '8px' }}>
                <div style={{ fontSize: '13px', fontWeight: 'bold', color: '#00f0ff' }}>
                  ✨ Cartas Abertas ({cartasRecemAbertas.length}) — Exclua as que não gostar ou adicione ao baralho:
                </div>
                {cartasRecemAbertas.length > 0 && (
                  <button
                    onClick={() => setAbaAtiva('baralho')}
                    style={{
                      padding: '6px 12px',
                      borderRadius: '9px',
                      border: 'none',
                      background: '#a855f7',
                      color: '#fff',
                      fontWeight: 'bold',
                      fontSize: '11px',
                      cursor: 'pointer'
                    }}
                  >
                    🃏 Ir Montar Baralho →
                  </button>
                )}
              </div>

              {cartasRecemAbertas.length === 0 ? (
                <div
                  style={{
                    background: 'rgba(15, 23, 42, 0.75)',
                    border: '1px dashed rgba(148,163,184,0.35)',
                    borderRadius: '14px',
                    padding: '24px',
                    textAlign: 'center',
                    fontSize: '12px',
                    color: '#94a3b8'
                  }}
                >
                  Clique em <strong>Abrir 1 Pacote</strong> ou <strong>Abrir Todos de Uma Vez</strong> para tirar 5 cartas por booster!
                </div>
              ) : (
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(215px, 1fr))',
                    gap: '10px'
                  }}
                >
                  {cartasRecemAbertas.map((carta) => {
                    const noBaralho = baralhoMontado.some((c) => c.uid === carta.uid);
                    const corBorda = carta.prismatica?.cor || carta.cor || '#00f0ff';
                    return (
                      <div
                        key={carta.uid}
                        style={{
                          background: 'rgba(15, 23, 42, 0.95)',
                          border: `2px solid ${corBorda}`,
                          boxShadow: carta.prismatica?.sombra || 'none',
                          borderRadius: '14px',
                          padding: '10px',
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'space-between',
                          gap: '8px'
                        }}
                      >
                        <div>
                          <div style={{ fontSize: '10px', fontWeight: 'bold', color: carta.prismatica ? carta.prismatica.cor : '#94a3b8' }}>
                            {carta.prismatica ? `✨ ${carta.prismatica.nome}` : 'Padrão'}
                          </div>
                          <div style={{ fontSize: '13px', fontWeight: 'bold', color: '#fff', marginTop: '3px' }}>
                            {carta.nome}
                          </div>
                          <div style={{ fontSize: '10.5px', color: '#fde047', fontFamily: 'monospace', marginTop: '3px' }}>
                            ATK {carta.atk} / DEF {carta.def}
                          </div>
                        </div>

                        <div style={{ display: 'flex', gap: '6px' }}>
                          <button
                            onClick={() => alternarCartaNoBaralho(carta)}
                            style={{
                              flex: 1,
                              padding: '5px 7px',
                              borderRadius: '8px',
                              border: 'none',
                              fontSize: '10px',
                              fontWeight: 'bold',
                              background: noBaralho ? '#22c55e' : '#0284c7',
                              color: noBaralho ? '#020617' : '#fff',
                              cursor: 'pointer'
                            }}
                          >
                            {noBaralho ? '✓ No Baralho' : '+ Baralho'}
                          </button>

                          <button
                            onClick={() => excluirCartaRecemAberta(carta.uid)}
                            style={{
                              padding: '5px 8px',
                              borderRadius: '8px',
                              border: '1px solid #ef4444',
                              background: 'rgba(239, 68, 68, 0.16)',
                              color: '#fca5a5',
                              fontSize: '10px',
                              fontWeight: 'bold',
                              cursor: 'pointer'
                            }}
                          >
                            🗑️ Excluir
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {abaAtiva === 'baralho' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div
              style={{
                background: 'rgba(15, 23, 42, 0.94)',
                border: '1.5px solid #00f0ff',
                borderRadius: '14px',
                padding: '12px 14px',
                display: 'flex',
                flexWrap: 'wrap',
                gap: '10px',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}
            >
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap', flex: 1 }}>
                <span style={{ fontSize: '12px', fontWeight: 'bold', color: '#00f0ff' }}>
                  🃏 Nome do Baralho:
                </span>
                <input
                  type="text"
                  value={nomeBaralho}
                  onChange={(e) => setNomeBaralho(e.target.value)}
                  style={{
                    minWidth: '220px',
                    padding: '6px 10px',
                    borderRadius: '8px',
                    border: '1px solid #facc15',
                    background: '#020617',
                    color: '#fff',
                    fontSize: '12px'
                  }}
                />
              </div>

              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <button
                  onClick={() => setBaralhoMontado([...cartasRecemAbertas])}
                  style={{
                    padding: '7px 12px',
                    borderRadius: '9px',
                    border: '1px solid #00f0ff',
                    background: 'rgba(2, 132, 199, 0.25)',
                    color: '#00f0ff',
                    fontWeight: 'bold',
                    fontSize: '11px',
                    cursor: 'pointer'
                  }}
                >
                  ➕ Usar Todas as Cartas Ganhas
                </button>

                <button
                  onClick={montarBaralhoComCartasGanhas}
                  style={{
                    padding: '7px 13px',
                    borderRadius: '9px',
                    border: 'none',
                    background: '#22c55e',
                    color: '#020617',
                    fontWeight: '900',
                    fontSize: '11px',
                    cursor: 'pointer'
                  }}
                >
                  ✅ Montar Baralho
                </button>

                <button
                  onClick={compartilharBaralhoMontado}
                  style={{
                    padding: '7px 13px',
                    borderRadius: '9px',
                    border: 'none',
                    background: '#facc15',
                    color: '#020617',
                    fontWeight: '900',
                    fontSize: '11px',
                    cursor: 'pointer'
                  }}
                >
                  📤 Compartilhar Baralho
                </button>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))', gap: '10px' }}>
              {(baralhoMontado.length > 0 ? baralhoMontado : cartasRecemAbertas).map((c) => (
                <div
                  key={c.uid}
                  style={{
                    background: 'rgba(15, 23, 42, 0.94)',
                    border: `1.5px solid ${c.prismatica?.cor || '#00f0ff'}`,
                    borderRadius: '12px',
                    padding: '10px'
                  }}
                >
                  <div style={{ fontSize: '12.5px', fontWeight: 'bold', color: '#fff' }}>{c.nome}</div>
                  <div style={{ fontSize: '10px', color: c.prismatica?.cor || '#00f0ff', marginTop: '2px' }}>
                    {c.prismatica ? `✨ ${c.prismatica.nome}` : `ATK ${c.atk} / DEF ${c.def}`}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {abaAtiva === 'artes' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(270px, 1fr))', gap: '12px' }}>
            {SUGESTOES_ARTES_3D.map((sug) => (
              <div
                key={sug.id}
                style={{
                  background: 'rgba(15, 23, 42, 0.95)',
                  border: `1.5px solid ${sug.cor}`,
                  borderRadius: '14px',
                  padding: '12px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: '10px'
                }}
              >
                <div>
                  <div style={{ fontSize: '10px', fontWeight: 'bold', color: sug.cor }}>
                    SUGESTÃO DE ARTE 3D • {sug.tipo.toUpperCase()}
                  </div>
                  <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#fff', marginTop: '3px' }}>
                    {sug.nome}
                  </div>
                  <div style={{ fontSize: '11px', color: '#cbd5e1', marginTop: '4px' }}>
                    {sug.efeito}
                  </div>
                  <div
                    style={{
                      marginTop: '8px',
                      background: 'rgba(2, 6, 23, 0.88)',
                      border: '1px solid rgba(148,163,184,0.25)',
                      borderRadius: '8px',
                      padding: '7px',
                      fontSize: '10px',
                      color: '#fde047',
                      fontFamily: 'monospace'
                    }}
                  >
                    Prompt: {sug.promptImagem}
                  </div>
                </div>

                <button
                  onClick={() => criarCarta3DPelaSugestao(sug)}
                  style={{
                    padding: '8px 12px',
                    borderRadius: '9px',
                    border: 'none',
                    background: sug.cor,
                    color: '#020617',
                    fontWeight: '900',
                    fontSize: '11px',
                    cursor: 'pointer'
                  }}
                >
                  🎨 Criar Esta Card 3D Agora
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}