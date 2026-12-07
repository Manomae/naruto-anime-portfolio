import React, { useState, useEffect, useMemo } from 'react';
import { CATALOGO_CARTAS as CATALOGO_EXTERNO } from './imagensdecardsem';

const CATALOGO_FALLBACK = [
  {
    id: 'robotoc-guardiao-alfa',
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
    efeito: 'Forjado no núcleo Emanuel.OS. Aumenta em +500 o ATK de todas as Máquinas em campo.'
  },
  {
    id: 'vegatocnyx-bio-cosmico',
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
    efeito: 'Soberano Cyber-Neon. Libera rajadas estelares que perfuram qualquer defesa.'
  },
  {
    id: 'dragao-branco-olhos-azuis',
    nome: 'Dragão Branco Olhos Azuis',
    atk: 3000,
    def: 2500,
    nivel: 8,
    atributo: 'LUZ',
    tipo: 'Dragão',
    categoria: 'MONSTRO',
    cor: '#38bdf8',
    aura: '#e0f2fe',
    imagem: '/assets/cards/yugioh/dragao-branco-olhos-azuis.jpg',
    efeito: 'Este dragão lendário é uma poderosa máquina de destruição.'
  },
  {
    id: 'mago-negro-3d',
    nome: 'Mago Negro',
    atk: 2500,
    def: 2100,
    nivel: 7,
    atributo: 'TREVAS',
    tipo: 'Mago',
    categoria: 'MONSTRO',
    cor: '#a855f7',
    aura: '#f3e8ff',
    imagem: '/assets/cards/yugioh/mago-negro-3d.jpg',
    efeito: 'O mago definitivo em termos de ataque e defesa.'
  }
];

const BASE_CARTAS =
  Array.isArray(CATALOGO_EXTERNO) && CATALOGO_EXTERNO.length > 0
    ? CATALOGO_EXTERNO
    : CATALOGO_FALLBACK;

const RARIDADES = {
  NORMAL: {
    id: 'NORMAL',
    label: 'Normal',
    cor: '#94a3b8',
    badgeBg: 'rgba(148, 163, 184, 0.18)'
  },
  RARA: {
    id: 'RARA',
    label: 'Rara',
    cor: '#38bdf8',
    badgeBg: 'rgba(56, 189, 248, 0.2)'
  },
  ULTRA_RARA: {
    id: 'ULTRA_RARA',
    label: 'Ultra Rara',
    cor: '#facc15',
    badgeBg: 'rgba(250, 204, 21, 0.22)'
  }
};

const TIPOS_PRISMATICA = {
  NENHUMA: {
    id: 'NENHUMA',
    label: 'Acabamento Padrão',
    cor: '#cbd5e1',
    glow: 'none'
  },
  PRISMATICA_HOLO: {
    id: 'PRISMATICA_HOLO',
    label: 'Prismática Holográfica',
    cor: '#00f0ff',
    glow: '0 0 16px rgba(0, 240, 255, 0.65)'
  },
  PRISMATICA_ARCO_IRIS: {
    id: 'PRISMATICA_ARCO_IRIS',
    label: 'Prismática Arco-Íris',
    cor: '#f472b6',
    glow: '0 0 18px rgba(244, 114, 182, 0.72)'
  },
  PRISMATICA_ULTRA_FUTURISTA: {
    id: 'PRISMATICA_ULTRA_FUTURISTA',
    label: 'Prismática Ultra Futurista',
    cor: '#a855f7',
    glow: '0 0 24px rgba(168, 85, 247, 0.85), 0 0 12px rgba(0, 240, 255, 0.75)'
  }
};

const EFEITOS_ABERTURA = [
  {
    id: 'efeito_1',
    nome: 'Efeito 1 • Pulso Cyber-Ninja',
    descricao: 'Onda de grade azul-neon com faíscas Emanuel.OS antes de revelar as 6 cartas.',
    cor: '#00f0ff'
  },
  {
    id: 'efeito_2',
    nome: 'Efeito 2 • Explosão do Milênio',
    descricao: 'Anéis dourados giratórios com brilho prismático de alta energia.',
    cor: '#facc15'
  },
  {
    id: 'efeito_3',
    nome: 'Efeito 3 • Fenda Ultra Futurista',
    descricao: 'Dobra dimensional magenta e ciano com sobrecarga de luz nas cartas raras.',
    cor: '#ec4899'
  }
];

const TIPOS_PACOTE = {
  GRATIS_DIARIO: {
    id: 'GRATIS_DIARIO',
    nome: 'Pacote Grátis Diário Emanuel ART',
    subtitulo: 'Resgate diário • 6 cartas por pacote',
    cartasPorPacote: 6,
    cor: '#22c55e',
    borda: '#4ade80',
    limitado: false,
    pesoRaridade: { NORMAL: 0.55, RARA: 0.33, ULTRA_RARA: 0.12 },
    chancePrismatica: 0.22
  },
  SONHOS_EMANUEL_ART: {
    id: 'SONHOS_EMANUEL_ART',
    nome: 'Pacote dos Sonhos Emanuel ART',
    subtitulo: 'Exclusivo da marca • Design Emanuel ART • 6 cartas',
    cartasPorPacote: 6,
    cor: '#00f0ff',
    borda: '#00f0ff',
    limitado: false,
    custoGems: 40,
    custoGold: 200,
    pesoRaridade: { NORMAL: 0.25, RARA: 0.4, ULTRA_RARA: 0.35 },
    chancePrismatica: 0.48
  },
  SONHOS_YUGIOH_LIMITADO: {
    id: 'SONHOS_YUGIOH_LIMITADO',
    nome: 'Pacote dos Sonhos Emanuel ART — Versão Yu-Gi-Oh! Limitado',
    subtitulo: 'Edição Limitada Duel Links × Emanuel ART • 6 cartas',
    cartasPorPacote: 6,
    cor: '#facc15',
    borda: '#f59e0b',
    limitado: true,
    custoGems: 70,
    custoGold: 350,
    pesoRaridade: { NORMAL: 0.15, RARA: 0.35, ULTRA_RARA: 0.5 },
    chancePrismatica: 0.68
  }
};

const BILHETES_CATALOGO = [
  {
    id: 'bilhete_ultra_futurista_emanuel',
    nome: 'Bilhete Ultra Futurista Emanuel ART',
    versao: 'Versão Emanuel ART',
    raridadeAlvo: 'ULTRA_RARA',
    prismaticaGarantida: 'PRISMATICA_ULTRA_FUTURISTA',
    cor: '#a855f7'
  },
  {
    id: 'bilhete_ultra_raro_emanuel',
    nome: 'Bilhete Ultra Raro (Emanuel ART)',
    versao: 'Versão Emanuel ART',
    raridadeAlvo: 'ULTRA_RARA',
    prismaticaGarantida: 'PRISMATICA_HOLO',
    cor: '#facc15'
  },
  {
    id: 'bilhete_super_raro_emanuel',
    nome: 'Bilhete Super Raro (Emanuel ART)',
    versao: 'Versão Emanuel ART',
    raridadeAlvo: 'RARA',
    prismaticaGarantida: 'PRISMATICA_ARCO_IRIS',
    cor: '#38bdf8'
  },
  {
    id: 'bilhete_limitado_duel_links_emanuel',
    nome: 'Bilhete Yu-Gi-Oh! Duel Links Emanuel ART Limitado',
    versao: 'Versão Yu-Gi-Oh! Duel Links Emanuel ART Limitado',
    raridadeAlvo: 'ULTRA_RARA',
    prismaticaGarantida: 'PRISMATICA_ULTRA_FUTURISTA',
    cor: '#00f0ff'
  }
];

function sortearRaridade(pesos) {
  const r = Math.random();
  const n = pesos?.NORMAL ?? 0.4;
  const ra = pesos?.RARA ?? 0.35;
  if (r < n) return RARIDADES.NORMAL;
  if (r < n + ra) return RARIDADES.RARA;
  return RARIDADES.ULTRA_RARA;
}

function sortearPrismatica(chancePrismatica = 0.35) {
  if (Math.random() > chancePrismatica) return TIPOS_PRISMATICA.NENHUMA;
  const tipos = [
    TIPOS_PRISMATICA.PRISMATICA_HOLO,
    TIPOS_PRISMATICA.PRISMATICA_ARCO_IRIS,
    TIPOS_PRISMATICA.PRISMATICA_ULTRA_FUTURISTA
  ];
  return tipos[Math.floor(Math.random() * tipos.length)];
}

function gerarCartaSorteada(tipoPacoteId, overrides = {}) {
  const config = TIPOS_PACOTE[tipoPacoteId] || TIPOS_PACOTE.GRATIS_DIARIO;
  const base = BASE_CARTAS[Math.floor(Math.random() * BASE_CARTAS.length)];
  const raridade = overrides.raridade || sortearRaridade(config.pesoRaridade);
  const prismatica = overrides.prismatica || sortearPrismatica(config.chancePrismatica);

  const bonusAtk =
    raridade.id === 'ULTRA_RARA' ? 300 : raridade.id === 'RARA' ? 150 : 0;
  const bonusDef =
    raridade.id === 'ULTRA_RARA' ? 250 : raridade.id === 'RARA' ? 100 : 0;

  return {
    ...base,
    uid: `ea-card-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    atk: (base.atk || 2000) + bonusAtk,
    def: (base.def || 1500) + bonusDef,
    raridade,
    prismatica,
    origemPacote: config.nome,
    criadoEm: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
  };
}

function gerarPacote6Cartas(tipoPacoteId, efeitoId) {
  const config = TIPOS_PACOTE[tipoPacoteId] || TIPOS_PACOTE.GRATIS_DIARIO;
  const cartas = [];
  for (let i = 0; i < (config.cartasPorPacote || 6); i++) {
    const forcarDestaque =
      i === 5 &&
      (tipoPacoteId === 'SONHOS_EMANUEL_ART' || tipoPacoteId === 'SONHOS_YUGIOH_LIMITADO');
    cartas.push(
      gerarCartaSorteada(
        tipoPacoteId,
        forcarDestaque
          ? {
              raridade: RARIDADES.ULTRA_RARA,
              prismatica:
                tipoPacoteId === 'SONHOS_YUGIOH_LIMITADO'
                  ? TIPOS_PRISMATICA.PRISMATICA_ULTRA_FUTURISTA
                  : TIPOS_PRISMATICA.PRISMATICA_HOLO
            }
          : {}
      )
    );
  }
  return {
    id: `pack-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    tipoPacoteId,
    efeitoId: efeitoId || EFEITOS_ABERTURA[0].id,
    cartas
  };
}

async function gerarECompartilharFotoCarta(carta) {
  if (!carta || typeof document === 'undefined') return null;

  const canvas = document.createElement('canvas');
  canvas.width = 720;
  canvas.height = 1080;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const grad = ctx.createLinearGradient(0, 0, 720, 1080);
  grad.addColorStop(0, '#04091a');
  grad.addColorStop(0.5, '#0f172a');
  grad.addColorStop(1, '#020617');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 720, 1080);

  ctx.strokeStyle = carta.prismatica?.cor || carta.cor || '#00f0ff';
  ctx.lineWidth = 14;
  ctx.strokeRect(24, 24, 672, 1032);

  ctx.fillStyle = '#00f0ff';
  ctx.font = 'bold 22px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('EMANUEL ART • DUEL LINKS SHOWCASE', 360, 78);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 38px sans-serif';
  ctx.fillText(String(carta.nome || 'Carta').slice(0, 26), 360, 150);

  ctx.fillStyle = carta.raridade?.cor || '#facc15';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText(
    `${carta.raridade?.label || 'Ultra Rara'} • ${carta.prismatica?.label || 'Prismática'}`,
    360,
    200
  );

  const boxGrad = ctx.createRadialGradient(360, 480, 30, 360, 480, 260);
  boxGrad.addColorStop(0, '#ffffff');
  boxGrad.addColorStop(0.3, carta.aura || '#38bdf8');
  boxGrad.addColorStop(0.75, carta.cor || '#0284c7');
  boxGrad.addColorStop(1, '#090d1e');
  ctx.fillStyle = boxGrad;
  ctx.fillRect(90, 240, 540, 480);

  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 4;
  ctx.strokeRect(90, 240, 540, 480);

  ctx.fillStyle = '#020617';
  ctx.font = '900 32px monospace';
  ctx.fillText(String(carta.tipo || 'MONSTRO').toUpperCase(), 360, 470);
  ctx.font = 'bold 24px monospace';
  ctx.fillText(`ATK ${carta.atk} / DEF ${carta.def}`, 360, 515);

  ctx.fillStyle = 'rgba(2, 6, 23, 0.9)';
  ctx.fillRect(70, 760, 580, 190);
  ctx.strokeStyle = '#00f0ff';
  ctx.lineWidth = 2;
  ctx.strokeRect(70, 760, 580, 190);

  ctx.fillStyle = '#e2e8f0';
  ctx.font = '20px sans-serif';
  const palavras = String(carta.efeito || '').split(' ');
  let linha = '';
  let y = 805;
  palavras.forEach((p) => {
    if ((linha + p).length > 48) {
      ctx.fillText(linha, 360, y);
      linha = p + ' ';
      y += 28;
    } else {
      linha += p + ' ';
    }
  });
  ctx.fillText(linha, 360, y);

  ctx.fillStyle = '#fde047';
  ctx.font = 'bold 20px monospace';
  ctx.fillText('Compartilhado via Emanuel ART • Duel Links', 360, 1005);

  const dataUrl = canvas.toDataURL('image/png');

  try {
    if (navigator?.share && navigator?.canShare) {
      const blob = await (await fetch(dataUrl)).blob();
      const file = new File([blob], `${carta.nome || 'carta'}-emanuel-art.png`, {
        type: 'image/png'
      });
      if (navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: `${carta.nome} — Emanuel ART`,
          text: `Tirei ${carta.nome} (${carta.raridade?.label} • ${carta.prismatica?.label}) no pacote Emanuel ART!`,
          files: [file]
        });
        return { modo: 'share', dataUrl };
      }
    }
  } catch {
    // Fallback para download direto da imagem
  }

  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = `${(carta.nome || 'carta-emanuel-art').toLowerCase().replace(/\s+/g, '-')}.png`;
  link.click();
  return { modo: 'download', dataUrl };
}

export default function PacoteCardsEmanuelArt({
  gems = 120,
  gold = 500,
  onConsumirRecursos,
  onAdicionarCartasAoDeck,
  onClose
}) {
  const [abaAtiva, setAbaAtiva] = useState('presentes');
  const [efeitoSelecionado, setEfeitoSelecionado] = useState(EFEITOS_ABERTURA[0].id);

  // Caixa de Presente (pacotes de missões, bônus e recebidos online)
  const [caixaPresente, setCaixaPresente] = useState([
    {
      id: 'gift-missao-1',
      origem: 'Missão Concluída • Duelista Emanuel ART',
      titulo: 'Pacote dos Sonhos Emanuel ART (Presente de Missão)',
      tipoPacoteId: 'SONHOS_EMANUEL_ART',
      efeitoId: 'efeito_1',
      resgatado: false
    },
    {
      id: 'gift-missao-2',
      origem: 'Recompensa Especial • Universo Yu-Gi-Oh!',
      titulo: 'Pacote dos Sonhos Emanuel ART — Versão Yu-Gi-Oh! Limitado',
      tipoPacoteId: 'SONHOS_YUGIOH_LIMITADO',
      efeitoId: 'efeito_3',
      resgatado: false
    }
  ]);

  // Envio direto de pacotes de presente entre jogadores online & notificações de recebimento
  const [destinatarioPacoteOnline, setDestinatarioPacoteOnline] = useState('Jeferson_ART');
  const [pacoteParaEnviarId, setPacoteParaEnviarId] = useState('SONHOS_EMANUEL_ART');
  const [notificacoesOnline, setNotificacoesOnline] = useState([
    {
      id: 'notif-inicial-1',
      remetente: 'YugiDuel_BR',
      tipoPacoteId: 'SONHOS_YUGIOH_LIMITADO',
      efeitoId: 'efeito_2',
      mensagem: 'YugiDuel_BR enviou um Pacote dos Sonhos Emanuel ART — Versão Yu-Gi-Oh! Limitado de presente para você!',
      hora: 'Agora',
      lida: false
    }
  ]);

  // Pacote Grátis Diário
  const [ultimoResgateDiario, setUltimoResgateDiario] = useState(null);
  const gratisDiarioDisponivel = useMemo(() => {
    if (!ultimoResgateDiario) return true;
    const horasPassadas = (Date.now() - ultimoResgateDiario) / (1000 * 60 * 60);
    return horasPassadas >= 24;
  }, [ultimoResgateDiario]);

  // Abertura animada com 3 efeitos
  const [aberturaEmAndamento, setAberturaEmAndamento] = useState(null);
  const [ultimas6Cartas, setUltimas6Cartas] = useState([]);

  // Coleção e envio online de cartas repetidas
  const [colecao, setColecao] = useState(() => [
    gerarCartaSorteada('SONHOS_EMANUEL_ART', {
      raridade: RARIDADES.ULTRA_RARA,
      prismatica: TIPOS_PRISMATICA.PRISMATICA_ULTRA_FUTURISTA
    }),
    gerarCartaSorteada('SONHOS_EMANUEL_ART', {
      raridade: RARIDADES.RARA,
      prismatica: TIPOS_PRISMATICA.PRISMATICA_HOLO
    }),
    gerarCartaSorteada('GRATIS_DIARIO', {
      raridade: RARIDADES.NORMAL,
      prismatica: TIPOS_PRISMATICA.NENHUMA
    })
  ]);
  const [destinatarioOnline, setDestinatarioOnline] = useState('KaibaCorp_BR');
  const [cartaSelecionadaPresenteUid, setCartaSelecionadaPresenteUid] = useState('');

  // Recorde pessoal, convites de amigos, insígnias e bilhetes
  const [recordePessoalDuelos, setRecordePessoalDuelos] = useState(14);
  const [amigosConvidados, setAmigosConvidados] = useState(5);
  const [bilhetesPossuidos, setBilhetesPossuidos] = useState({
    bilhete_ultra_futurista_emanuel: 1,
    bilhete_ultra_raro_emanuel: 1,
    bilhete_super_raro_emanuel: 1,
    bilhete_limitado_duel_links_emanuel: 1
  });
  const [insigniasResgatadas, setInsigniasResgatadas] = useState({});
  const [statusMsg, setStatusMsg] = useState(
    'Bem-vindo à Central de Pacotes Emanuel ART! Resgate presentes ou envie pacotes online.'
  );

  const contagemPorNome = useMemo(() => {
    const mapa = {};
    colecao.forEach((c) => {
      const chave = c.nome;
      mapa[chave] = (mapa[chave] || 0) + 1;
    });
    return mapa;
  }, [colecao]);

  const cartasRepetidas = useMemo(
    () => colecao.filter((c) => (contagemPorNome[c.nome] || 0) >= 2),
    [colecao, contagemPorNome]
  );

  useEffect(() => {
    if (!cartaSelecionadaPresenteUid && cartasRepetidas.length > 0) {
      setCartaSelecionadaPresenteUid(cartasRepetidas[0].uid);
    }
  }, [cartasRepetidas, cartaSelecionadaPresenteUid]);

  const dispararAberturaPacote = (tipoPacoteId, efeitoIdOverride) => {
    const efeitoAtivo = efeitoIdOverride || efeitoSelecionado;
    const efeitoObj =
      EFEITOS_ABERTURA.find((e) => e.id === efeitoAtivo) || EFEITOS_ABERTURA[0];

    setAberturaEmAndamento({
      tipoPacoteId,
      efeito: efeitoObj
    });

    setTimeout(() => {
      const pacoteGerado = gerarPacote6Cartas(tipoPacoteId, efeitoObj.id);
      setUltimas6Cartas(pacoteGerado.cartas);
      setColecao((prev) => [...pacoteGerado.cartas, ...prev]);
      onAdicionarCartasAoDeck?.(pacoteGerado.cartas);
      setAberturaEmAndamento(null);
      setStatusMsg(
        `✨ ${TIPOS_PACOTE[tipoPacoteId]?.nome} aberto com ${efeitoObj.nome}! 6 novas cartas adicionadas.`
      );
    }, 1100);
  };

  const resgatarPresenteDaCaixa = (presenteId) => {
    const item = caixaPresente.find((p) => p.id === presenteId);
    if (!item || item.resgatado) return;

    setCaixaPresente((prev) =>
      prev.map((p) => (p.id === presenteId ? { ...p, resgatado: true } : p))
    );
    setStatusMsg(`🎁 Resgatando "${item.titulo}" da Caixa de Presente...`);
    dispararAberturaPacote(item.tipoPacoteId, item.efeitoId);
  };

  const enviarPacotePresenteOnline = () => {
    const cfg = TIPOS_PACOTE[pacoteParaEnviarId] || TIPOS_PACOTE.SONHOS_EMANUEL_ART;
    const nickAlvo = (destinatarioPacoteOnline || '').trim() || 'Duelista_Online';
    const custoGems = cfg.custoGems || 0;
    const custoGold = cfg.custoGold || 0;

    if (gems < custoGems || gold < custoGold) {
      setStatusMsg(
        `⚠️ Saldo insuficiente para enviar ${cfg.nome} (requer ${custoGems} 💎 e ${custoGold} 🪙).`
      );
      return;
    }

    onConsumirRecursos?.({ gems: custoGems, gold: custoGold });

    const horaAtual = new Date().toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit'
    });

    const novaNotif = {
      id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      remetente: nickAlvo,
      tipoPacoteId: cfg.id,
      efeitoId: efeitoSelecionado,
      mensagem: `📦 Pacote de presente enviado online para ${nickAlvo}: "${cfg.nome}" (6 cartas)!`,
      hora: horaAtual,
      lida: false
    };

    setNotificacoesOnline((prev) => [novaNotif, ...prev]);
    setStatusMsg(
      `🎁 Pacote "${cfg.nome}" enviado de presente online para ${nickAlvo}! Notificação registrada.`
    );
  };

  const receberNotificacaoNaCaixa = (notifId) => {
    const notif = notificacoesOnline.find((n) => n.id === notifId);
    if (!notif) return;

    const cfg = TIPOS_PACOTE[notif.tipoPacoteId] || TIPOS_PACOTE.SONHOS_EMANUEL_ART;
    const novoPresente = {
      id: `gift-online-${Date.now()}`,
      origem: `Recebido Online de ${notif.remetente}`,
      titulo: `${cfg.nome} (Presente Online)`,
      tipoPacoteId: cfg.id,
      efeitoId: notif.efeitoId || efeitoSelecionado,
      resgatado: false
    };

    setCaixaPresente((prev) => [novoPresente, ...prev]);
    setNotificacoesOnline((prev) =>
      prev.map((n) => (n.id === notifId ? { ...n, lida: true } : n))
    );
    setAbaAtiva('presentes');
    setStatusMsg(
      `📥 "${cfg.nome}" adicionado à sua Caixa de Presente! Clique em Resgatar Pacote para abrir.`
    );
  };

  const abrirPacoteGratisDiario = () => {
    if (!gratisDiarioDisponivel) {
      setStatusMsg('⏳ Pacote Grátis Diário já resgatado hoje. Volte em 24h!');
      return;
    }
    setUltimoResgateDiario(Date.now());
    dispararAberturaPacote('GRATIS_DIARIO', efeitoSelecionado);
  };

  const comprarPacoteNaLoja = (tipoPacoteId) => {
    const cfg = TIPOS_PACOTE[tipoPacoteId];
    if (!cfg) return;

    const custoGems = cfg.custoGems || 0;
    const custoGold = cfg.custoGold || 0;

    if (gems < custoGems || gold < custoGold) {
      setStatusMsg(
        `⚠️ Saldo insuficiente para ${cfg.nome} (requer ${custoGems} 💎 e ${custoGold} 🪙).`
      );
      return;
    }

    onConsumirRecursos?.({ gems: custoGems, gold: custoGold });
    dispararAberturaPacote(tipoPacoteId, efeitoSelecionado);
  };

  const enviarCartaRepetidaOnline = () => {
    if (!cartaSelecionadaPresenteUid) {
      setStatusMsg('⚠️ Selecione uma carta repetida (2+ cópias) para enviar de presente online.');
      return;
    }
    const alvo = colecao.find((c) => c.uid === cartaSelecionadaPresenteUid);
    if (!alvo) return;

    setColecao((prev) => prev.filter((c) => c.uid !== cartaSelecionadaPresenteUid));
    setCartaSelecionadaPresenteUid('');
    setStatusMsg(
      `📤 Carta repetida "${alvo.nome}" enviada de presente online para ${destinatarioOnline || 'outro duelista'}!`
    );
  };

  const resgatarBilhete = (bilhete) => {
    const qtd = bilhetesPossuidos[bilhete.id] || 0;
    if (qtd <= 0) {
      setStatusMsg(`⚠️ Você não possui ${bilhete.nome} no momento.`);
      return;
    }

    setBilhetesPossuidos((prev) => ({
      ...prev,
      [bilhete.id]: Math.max(0, (prev[bilhete.id] || 0) - 1)
    }));

    const cartaResgatada = gerarCartaSorteada('SONHOS_YUGIOH_LIMITADO', {
      raridade: RARIDADES[bilhete.raridadeAlvo] || RARIDADES.ULTRA_RARA,
      prismatica:
        TIPOS_PRISMATICA[bilhete.prismaticaGarantida] ||
        TIPOS_PRISMATICA.PRISMATICA_ULTRA_FUTURISTA
    });

    setColecao((prev) => [cartaResgatada, ...prev]);
    setUltimas6Cartas([cartaResgatada]);
    onAdicionarCartasAoDeck?.([cartaResgatada]);
    setStatusMsg(
      `🎟️ Bilhete trocado! Você obteve "${cartaResgatada.nome}" (${cartaResgatada.prismatica.label}).`
    );
  };

  const insigniasRecordeEConvite = [
    {
      id: 'insignia_recorde_15',
      tipo: 'RECORDE PESSOAL',
      titulo: 'Insígnia Recorde Pessoal • 15 Vitórias',
      requisitoAtual: recordePessoalDuelos,
      meta: 15,
      recompensaBilheteId: 'bilhete_ultra_futurista_emanuel',
      recompensaTexto: '+1 Bilhete Ultra Futurista Emanuel ART'
    },
    {
      id: 'insignia_convite_10',
      tipo: 'RECRUTADOR DUEL LINKS',
      titulo: 'Insígnia Embaixador • 10 Amigos Chamados',
      requisitoAtual: amigosConvidados,
      meta: 10,
      recompensaBilheteId: 'bilhete_limitado_duel_links_emanuel',
      recompensaTexto: '+1 Bilhete Yu-Gi-Oh! Duel Links Emanuel ART Limitado'
    }
  ];

  const resgatarInsignia = (ins) => {
    if (insigniasResgatadas[ins.id] || ins.requisitoAtual < ins.meta) return;
    setInsigniasResgatadas((prev) => ({ ...prev, [ins.id]: true }));
    setBilhetesPossuidos((prev) => ({
      ...prev,
      [ins.recompensaBilheteId]: (prev[ins.recompensaBilheteId] || 0) + 1
    }));
    setStatusMsg(`🏅 ${ins.titulo} resgatada! ${ins.recompensaTexto}.`);
  };

  const presentesPendentesCount = caixaPresente.filter((p) => !p.resgatado).length;
  const notificacoesNaoLidasCount = notificacoesOnline.filter((n) => !n.lida).length;

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'radial-gradient(circle at top, #0f1c3f 0%, #050814 70%)',
        color: '#ffffff',
        fontFamily: `'Segoe UI', Roboto, Helvetica, sans-serif`,
        padding: '16px',
        boxSizing: 'border-box'
      }}
    >
      {/* Topo */}
      <div
        style={{
          maxWidth: '1120px',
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
            EMANUEL ART • DUEL LINKS PACK SYSTEM
          </div>
          <h2 style={{ margin: '2px 0 0 0', fontSize: '20px' }}>
            🎁 Pacotes, Caixa de Presente, Prismáticas & Bilhetes Emanuel ART
          </h2>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <span style={{ background: 'rgba(2,6,23,0.8)', border: '1px solid #00f0ff', borderRadius: '10px', padding: '5px 10px', fontSize: '12px', color: '#00f0ff' }}>
            🔔 Online: <strong>{notificacoesNaoLidasCount}</strong>
          </span>
          <span style={{ background: 'rgba(2,6,23,0.8)', border: '1px solid #eab308', borderRadius: '10px', padding: '5px 10px', fontSize: '12px', color: '#fde047' }}>
            🪙 <strong>{gold}</strong>
          </span>
          <span style={{ background: 'rgba(2,6,23,0.8)', border: '1px solid #a855f7', borderRadius: '10px', padding: '5px 10px', fontSize: '12px', color: '#d8b4fe' }}>
            💎 <strong>{gems}</strong>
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

      {/* Notificação de Recebimento Online em Destaque */}
      {notificacoesNaoLidasCount > 0 && (
        <div
          style={{
            maxWidth: '1120px',
            margin: '10px auto 0',
            background: 'linear-gradient(90deg, rgba(2,132,199,0.28), rgba(168,85,247,0.25))',
            border: '1.5px solid #00f0ff',
            borderRadius: '12px',
            padding: '10px 14px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '10px',
            flexWrap: 'wrap'
          }}
        >
          <div style={{ fontSize: '12px', color: '#fff' }}>
            🔔 <strong>Notificação de Presente Online:</strong>{' '}
            {notificacoesOnline.find((n) => !n.lida)?.mensagem}
          </div>
          <button
            onClick={() => {
              const primeira = notificacoesOnline.find((n) => !n.lida);
              if (primeira) receberNotificacaoNaCaixa(primeira.id);
            }}
            style={{
              padding: '6px 12px',
              borderRadius: '9px',
              border: 'none',
              background: '#00f0ff',
              color: '#020617',
              fontWeight: '900',
              fontSize: '11px',
              cursor: 'pointer'
            }}
          >
            📥 Enviar para Caixa de Presente
          </button>
        </div>
      )}

      {/* Barra de Status */}
      <div
        style={{
          maxWidth: '1120px',
          margin: '10px auto 0',
          background: 'rgba(15, 23, 42, 0.9)',
          border: '1px solid rgba(0, 240, 255, 0.45)',
          borderRadius: '12px',
          padding: '9px 14px',
          fontSize: '12px',
          color: '#fde047'
        }}
      >
        {statusMsg}
      </div>

      {/* Navegação de Abas */}
      <div
        style={{
          maxWidth: '1120px',
          margin: '12px auto 0',
          display: 'flex',
          gap: '8px',
          flexWrap: 'wrap'
        }}
      >
        {[
          { id: 'presentes', label: `🎁 Caixa de Presente (${presentesPendentesCount})` },
          { id: 'pacotes', label: '✨ Pacotes & 3 Efeitos (6 Cartas)' },
          { id: 'colecao', label: `🃏 Coleção & Presente Online (${colecao.length})` },
          { id: 'bilhetes', label: '🎟️ Bilhetes & Recordes/Convites' }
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

      {/* Seletor Global dos 3 Efeitos de Abertura */}
      <div
        style={{
          maxWidth: '1120px',
          margin: '12px auto 0',
          background: 'rgba(15, 23, 42, 0.85)',
          border: '1px solid rgba(250, 204, 21, 0.35)',
          borderRadius: '14px',
          padding: '10px 14px'
        }}
      >
        <div style={{ fontSize: '11px', fontWeight: 'bold', color: '#fde047', marginBottom: '8px' }}>
          🎬 Escolha o Efeito de Abertura do Pacote (3 Efeitos Exclusivos):
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '8px' }}>
          {EFEITOS_ABERTURA.map((ef) => {
            const ativo = efeitoSelecionado === ef.id;
            return (
              <button
                key={ef.id}
                onClick={() => setEfeitoSelecionado(ef.id)}
                style={{
                  textAlign: 'left',
                  padding: '8px 10px',
                  borderRadius: '10px',
                  border: ativo ? `2px solid ${ef.cor}` : '1px solid rgba(148,163,184,0.25)',
                  background: ativo ? 'rgba(2, 6, 23, 0.95)' : 'rgba(2, 6, 23, 0.6)',
                  color: '#fff',
                  cursor: 'pointer'
                }}
              >
                <div style={{ fontSize: '11px', fontWeight: 'bold', color: ef.cor }}>{ef.nome}</div>
                <div style={{ fontSize: '10px', color: '#cbd5e1', marginTop: '2px' }}>{ef.descricao}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Overlay de Animação dos 3 Efeitos */}
      {aberturaEmAndamento && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 250,
            background: 'rgba(2, 6, 23, 0.92)',
            backdropFilter: 'blur(10px)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
            textAlign: 'center'
          }}
        >
          <div
            style={{
              width: '130px',
              height: '130px',
              borderRadius: '50%',
              border: `5px solid ${aberturaEmAndamento.efeito.cor}`,
              boxShadow: `0 0 40px ${aberturaEmAndamento.efeito.cor}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '36px',
              marginBottom: '14px'
            }}
          >
            ⚡
          </div>
          <div style={{ fontSize: '16px', fontWeight: '900', color: aberturaEmAndamento.efeito.cor }}>
            {aberturaEmAndamento.efeito.nome}
          </div>
          <div style={{ fontSize: '12px', color: '#e2e8f0', marginTop: '6px' }}>
            Revelando 6 cartas para {TIPOS_PACOTE[aberturaEmAndamento.tipoPacoteId]?.nome}...
          </div>
        </div>
      )}

      {/* Conteúdo Principal */}
      <div style={{ maxWidth: '1120px', margin: '14px auto 0' }}>
        {/* ABA 1: CAIXA DE PRESENTE + ENVIO DIRETO ONLINE */}
        {abaAtiva === 'presentes' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {/* Envio Direto de Pacote de Presente Online */}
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
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
                <span style={{ fontSize: '12px', fontWeight: 'bold', color: '#00f0ff' }}>
                  🎁 Enviar Pacote Online:
                </span>
                <select
                  value={pacoteParaEnviarId}
                  onChange={(e) => setPacoteParaEnviarId(e.target.value)}
                  style={{
                    padding: '6px 10px',
                    borderRadius: '8px',
                    border: '1px solid #0284c7',
                    background: '#020617',
                    color: '#fff',
                    fontSize: '11px'
                  }}
                >
                  <option value="SONHOS_EMANUEL_ART">
                    Pacote dos Sonhos Emanuel ART (40 💎 + 200 🪙)
                  </option>
                  <option value="SONHOS_YUGIOH_LIMITADO">
                    Pacote dos Sonhos Emanuel ART — Versão Yu-Gi-Oh! Limitado (70 💎 + 350 🪙)
                  </option>
                </select>

                <input
                  type="text"
                  value={destinatarioPacoteOnline}
                  onChange={(e) => setDestinatarioPacoteOnline(e.target.value)}
                  placeholder="Nick/ID do jogador online"
                  style={{
                    padding: '6px 10px',
                    borderRadius: '8px',
                    border: '1px solid #facc15',
                    background: '#020617',
                    color: '#fff',
                    fontSize: '11px'
                  }}
                />
              </div>

              <button
                onClick={enviarPacotePresenteOnline}
                style={{
                  padding: '7px 14px',
                  borderRadius: '9px',
                  border: 'none',
                  fontWeight: '900',
                  fontSize: '11px',
                  background: '#00f0ff',
                  color: '#020617',
                  cursor: 'pointer'
                }}
              >
                🚀 Enviar Pacote de Presente
              </button>
            </div>

            {/* Feed de Notificações de Recebimento Online */}
            <div
              style={{
                background: 'rgba(15, 23, 42, 0.9)',
                border: '1px solid rgba(250, 204, 21, 0.4)',
                borderRadius: '14px',
                padding: '12px 14px',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px'
              }}
            >
              <div style={{ fontSize: '12px', fontWeight: 'bold', color: '#fde047' }}>
                🔔 Notificações de Recebimento & Envios Online ({notificacoesOnline.length})
              </div>
              {notificacoesOnline.map((n) => (
                <div
                  key={n.id}
                  style={{
                    background: 'rgba(2, 6, 23, 0.85)',
                    borderRadius: '10px',
                    padding: '8px 10px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '10px',
                    flexWrap: 'wrap'
                  }}
                >
                  <div style={{ fontSize: '11px', color: '#e2e8f0' }}>
                    <span style={{ color: '#00f0ff', fontWeight: 'bold' }}>[{n.hora}]</span> {n.mensagem}
                  </div>
                  <button
                    disabled={n.lida}
                    onClick={() => receberNotificacaoNaCaixa(n.id)}
                    style={{
                      padding: '5px 10px',
                      borderRadius: '8px',
                      border: 'none',
                      fontSize: '10px',
                      fontWeight: 'bold',
                      background: n.lida ? '#334155' : '#22c55e',
                      color: n.lida ? '#94a3b8' : '#020617',
                      cursor: n.lida ? 'not-allowed' : 'pointer'
                    }}
                  >
                    {n.lida ? 'Na Caixa' : 'Receber Pacote'}
                  </button>
                </div>
              ))}
            </div>

            {/* Lista de Itens da Caixa de Presente */}
            {caixaPresente.map((item) => {
              const cfg = TIPOS_PACOTE[item.tipoPacoteId] || TIPOS_PACOTE.SONHOS_EMANUEL_ART;
              return (
                <div
                  key={item.id}
                  style={{
                    background: 'rgba(15, 23, 42, 0.9)',
                    border: `1.5px solid ${item.resgatado ? '#334155' : cfg.borda}`,
                    borderRadius: '14px',
                    padding: '12px 14px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '12px',
                    flexWrap: 'wrap'
                  }}
                >
                  <div>
                    <div style={{ fontSize: '10px', color: '#00f0ff', fontWeight: 'bold' }}>
                      {item.origem}
                    </div>
                    <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#fff', marginTop: '2px' }}>
                      {item.titulo}
                    </div>
                    <div style={{ fontSize: '11px', color: '#fde047', marginTop: '2px' }}>
                      {cfg.subtitulo}
                    </div>
                  </div>
                  <button
                    disabled={item.resgatado}
                    onClick={() => resgatarPresenteDaCaixa(item.id)}
                    style={{
                      padding: '9px 16px',
                      borderRadius: '10px',
                      border: 'none',
                      fontWeight: '900',
                      fontSize: '12px',
                      background: item.resgatado ? '#334155' : '#22c55e',
                      color: item.resgatado ? '#94a3b8' : '#020617',
                      cursor: item.resgatado ? 'not-allowed' : 'pointer'
                    }}
                  >
                    {item.resgatado ? 'Resgatado' : '🎁 Resgatar Pacote'}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* ABA 2: PACOTES GRÁTIS DIÁRIOS & PACOTES DOS SONHOS EMANUEL ART */}
        {abaAtiva === 'pacotes' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: '12px' }}>
            <div
              style={{
                background: 'linear-gradient(160deg, rgba(15,23,42,0.96), rgba(5,46,22,0.65))',
                border: '2px solid #4ade80',
                borderRadius: '16px',
                padding: '14px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '10px'
              }}
            >
              <div>
                <span style={{ fontSize: '10px', fontWeight: 'bold', color: '#4ade80' }}>
                  GRÁTIS DIÁRIO • 6 CARTAS
                </span>
                <h3 style={{ margin: '4px 0', fontSize: '16px' }}>
                  {TIPOS_PACOTE.GRATIS_DIARIO.nome}
                </h3>
                <p style={{ margin: 0, fontSize: '11px', color: '#cbd5e1' }}>
                  Pacote diário gratuito com chances de Normal, Rara, Ultra Rara e Prismáticas.
                </p>
              </div>
              <button
                onClick={abrirPacoteGratisDiario}
                style={{
                  padding: '10px 14px',
                  borderRadius: '10px',
                  border: 'none',
                  fontWeight: '900',
                  fontSize: '12px',
                  background: gratisDiarioDisponivel ? '#22c55e' : '#334155',
                  color: gratisDiarioDisponivel ? '#020617' : '#94a3b8',
                  cursor: 'pointer'
                }}
              >
                {gratisDiarioDisponivel ? '🆓 Resgatar Pacote Grátis Diário' : '⏳ Já Resgatado Hoje'}
              </button>
            </div>

            {['SONHOS_EMANUEL_ART', 'SONHOS_YUGIOH_LIMITADO'].map((key) => {
              const cfg = TIPOS_PACOTE[key];
              return (
                <div
                  key={key}
                  style={{
                    background: 'linear-gradient(160deg, rgba(15,23,42,0.96), rgba(2,6,23,0.98))',
                    border: `2px solid ${cfg.borda}`,
                    borderRadius: '16px',
                    padding: '14px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: '10px'
                  }}
                >
                  <div>
                    <span style={{ fontSize: '10px', fontWeight: 'bold', color: cfg.cor }}>
                      {cfg.limitado ? 'EDIÇÃO LIMITADA • 6 CARTAS' : 'MARCA EMANUEL ART • 6 CARTAS'}
                    </span>
                    <h3 style={{ margin: '4px 0', fontSize: '15px', color: '#fff' }}>{cfg.nome}</h3>
                    <p style={{ margin: 0, fontSize: '11px', color: '#cbd5e1' }}>{cfg.subtitulo}</p>
                    <div style={{ marginTop: '8px', fontSize: '11px', color: '#fde047', fontWeight: 'bold' }}>
                      Custo: {cfg.custoGems} 💎 + {cfg.custoGold} 🪙
                    </div>
                  </div>
                  <button
                    onClick={() => comprarPacoteNaLoja(key)}
                    style={{
                      padding: '10px 14px',
                      borderRadius: '10px',
                      border: 'none',
                      fontWeight: '900',
                      fontSize: '12px',
                      background: cfg.cor,
                      color: '#020617',
                      cursor: 'pointer'
                    }}
                  >
                    ✨ Abrir Pacote (6 Cartas)
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* ABA 3: COLEÇÃO, COMPARTILHAMENTO DE FOTOS & ENVIO ONLINE DE REPETIDAS */}
        {abaAtiva === 'colecao' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div
              style={{
                background: 'rgba(15, 23, 42, 0.92)',
                border: '1px solid #00f0ff',
                borderRadius: '14px',
                padding: '12px',
                display: 'flex',
                flexWrap: 'wrap',
                gap: '10px',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}
            >
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
                <span style={{ fontSize: '12px', fontWeight: 'bold', color: '#00f0ff' }}>
                  🔁 Enviar Repetida Online:
                </span>
                <select
                  value={cartaSelecionadaPresenteUid}
                  onChange={(e) => setCartaSelecionadaPresenteUid(e.target.value)}
                  style={{
                    padding: '6px 10px',
                    borderRadius: '8px',
                    border: '1px solid #0284c7',
                    background: '#020617',
                    color: '#fff',
                    fontSize: '11px'
                  }}
                >
                  {cartasRepetidas.length === 0 ? (
                    <option value="">Sem cartas repetidas no momento</option>
                  ) : (
                    cartasRepetidas.map((c) => (
                      <option key={c.uid} value={c.uid}>
                        {c.nome} ({c.raridade?.label})
                      </option>
                    ))
                  )}
                </select>
                <input
                  type="text"
                  value={destinatarioOnline}
                  onChange={(e) => setDestinatarioOnline(e.target.value)}
                  placeholder="ID/Nick do jogador online"
                  style={{
                    padding: '6px 10px',
                    borderRadius: '8px',
                    border: '1px solid #facc15',
                    background: '#020617',
                    color: '#fff',
                    fontSize: '11px'
                  }}
                />
              </div>

              <button
                disabled={cartasRepetidas.length === 0}
                onClick={enviarCartaRepetidaOnline}
                style={{
                  padding: '7px 13px',
                  borderRadius: '9px',
                  border: 'none',
                  fontWeight: 'bold',
                  fontSize: '11px',
                  background: cartasRepetidas.length > 0 ? '#00f0ff' : '#334155',
                  color: cartasRepetidas.length > 0 ? '#020617' : '#94a3b8',
                  cursor: cartasRepetidas.length > 0 ? 'pointer' : 'not-allowed'
                }}
              >
                🎁 Enviar de Presente Online
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '10px' }}>
              {colecao.map((carta) => (
                <div
                  key={carta.uid}
                  style={{
                    background: 'rgba(15, 23, 42, 0.94)',
                    border: `2px solid ${carta.prismatica?.cor || carta.raridade?.cor || '#00f0ff'}`,
                    boxShadow: carta.prismatica?.glow || 'none',
                    borderRadius: '14px',
                    padding: '10px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: '8px'
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px' }}>
                      <span
                        style={{
                          fontSize: '9.5px',
                          fontWeight: 'bold',
                          color: carta.raridade?.cor || '#facc15',
                          background: carta.raridade?.badgeBg || 'rgba(250,204,21,0.15)',
                          padding: '2px 6px',
                          borderRadius: '6px'
                        }}
                      >
                        {carta.raridade?.label || 'Normal'}
                      </span>
                      <span style={{ fontSize: '9.5px', color: '#94a3b8' }}>
                        x{contagemPorNome[carta.nome] || 1}
                      </span>
                    </div>

                    <div style={{ fontSize: '13px', fontWeight: 'bold', color: '#fff', marginTop: '6px' }}>
                      {carta.nome}
                    </div>
                    <div style={{ fontSize: '10px', color: carta.prismatica?.cor || '#00f0ff', fontWeight: 'bold', marginTop: '2px' }}>
                      {carta.prismatica?.label || 'Acabamento Padrão'}
                    </div>
                    <div style={{ fontSize: '10.5px', color: '#fde047', fontFamily: 'monospace', marginTop: '4px' }}>
                      ATK {carta.atk} / DEF {carta.def}
                    </div>
                  </div>

                  <button
                    onClick={async () => {
                      const res = await gerarECompartilharFotoCarta(carta);
                      if (res) {
                        setStatusMsg(
                          res.modo === 'share'
                            ? `📲 Foto de "${carta.nome}" pronta para compartilhar nas redes sociais!`
                            : `🖼️ Imagem de "${carta.nome}" salva para compartilhar nas redes sociais!`
                        );
                      }
                    }}
                    style={{
                      padding: '6px 10px',
                      borderRadius: '8px',
                      border: '1px solid #00f0ff',
                      background: 'rgba(2, 132, 199, 0.25)',
                      color: '#00f0ff',
                      fontWeight: 'bold',
                      fontSize: '10.5px',
                      cursor: 'pointer'
                    }}
                  >
                    📸 Compartilhar Foto da Carta
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ABA 4: BILHETES & INSÍGNIAS DE RECORDE E CONVITE */}
        {abaAtiva === 'bilhetes' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div
              style={{
                background: 'rgba(15, 23, 42, 0.92)',
                border: '1px solid #facc15',
                borderRadius: '14px',
                padding: '12px',
                display: 'flex',
                flexWrap: 'wrap',
                gap: '12px',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}
            >
              <div style={{ fontSize: '12px' }}>
                🏆 <strong>Recorde Pessoal:</strong>{' '}
                <span style={{ color: '#4ade80', fontWeight: 'bold' }}>{recordePessoalDuelos} vitórias</span>
                {'  •  '}
                👥 <strong>Amigos Convidados:</strong>{' '}
                <span style={{ color: '#00f0ff', fontWeight: 'bold' }}>{amigosConvidados} jogadores</span>
              </div>

              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <button
                  onClick={() => setRecordePessoalDuelos((r) => r + 1)}
                  style={{
                    padding: '6px 11px',
                    borderRadius: '8px',
                    border: 'none',
                    background: '#22c55e',
                    color: '#020617',
                    fontWeight: 'bold',
                    fontSize: '11px',
                    cursor: 'pointer'
                  }}
                >
                  +1 Recorde de Vitória
                </button>
                <button
                  onClick={() => setAmigosConvidados((a) => a + 1)}
                  style={{
                    padding: '6px 11px',
                    borderRadius: '8px',
                    border: 'none',
                    background: '#00f0ff',
                    color: '#020617',
                    fontWeight: 'bold',
                    fontSize: '11px',
                    cursor: 'pointer'
                  }}
                >
                  +1 Amigo Convidado
                </button>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '10px' }}>
              {insigniasRecordeEConvite.map((ins) => {
                const atingiu = ins.requisitoAtual >= ins.meta;
                const resgatada = Boolean(insigniasResgatadas[ins.id]);
                return (
                  <div
                    key={ins.id}
                    style={{
                      background: 'rgba(15, 23, 42, 0.94)',
                      border: `1.5px solid ${atingiu ? '#facc15' : '#475569'}`,
                      borderRadius: '14px',
                      padding: '12px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '10px'
                    }}
                  >
                    <div>
                      <div style={{ fontSize: '9.5px', fontWeight: 'bold', color: '#00f0ff' }}>{ins.tipo}</div>
                      <div style={{ fontSize: '13px', fontWeight: 'bold', color: '#fff', marginTop: '2px' }}>
                        {ins.titulo}
                      </div>
                      <div style={{ fontSize: '10.5px', color: '#fde047', marginTop: '3px' }}>
                        Progresso: {ins.requisitoAtual}/{ins.meta} • {ins.recompensaTexto}
                      </div>
                    </div>
                    <button
                      disabled={!atingiu || resgatada}
                      onClick={() => resgatarInsignia(ins)}
                      style={{
                        padding: '7px 11px',
                        borderRadius: '9px',
                        border: 'none',
                        fontWeight: 'bold',
                        fontSize: '10.5px',
                        background: resgatada ? '#334155' : atingiu ? '#facc15' : '#1e293b',
                        color: atingiu && !resgatada ? '#020617' : '#94a3b8',
                        cursor: atingiu && !resgatada ? 'pointer' : 'not-allowed'
                      }}
                    >
                      {resgatada ? 'Insígnia Ativa' : atingiu ? 'Resgatar' : 'Bloqueada'}
                    </button>
                  </div>
                );
              })}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '10px' }}>
              {BILHETES_CATALOGO.map((b) => {
                const qtd = bilhetesPossuidos[b.id] || 0;
                return (
                  <div
                    key={b.id}
                    style={{
                      background: 'rgba(15, 23, 42, 0.94)',
                      border: `2px solid ${b.cor}`,
                      borderRadius: '14px',
                      padding: '12px',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      gap: '8px'
                    }}
                  >
                    <div>
                      <div style={{ fontSize: '9.5px', fontWeight: 'bold', color: b.cor }}>{b.versao}</div>
                      <div style={{ fontSize: '13.5px', fontWeight: 'bold', color: '#fff', marginTop: '3px' }}>
                        {b.nome}
                      </div>
                      <div style={{ fontSize: '10.5px', color: '#cbd5e1', marginTop: '4px' }}>
                        Garante carta {b.raridadeAlvo === 'ULTRA_RARA' ? 'Ultra Rara' : 'Rara'} com{' '}
                        {TIPOS_PRISMATICA[b.prismaticaGarantida]?.label || 'Prismática'}.
                      </div>
                      <div style={{ fontSize: '11px', color: '#fde047', fontWeight: 'bold', marginTop: '6px' }}>
                        Disponíveis: {qtd}
                      </div>
                    </div>
                    <button
                      disabled={qtd <= 0}
                      onClick={() => resgatarBilhete(b)}
                      style={{
                        padding: '8px 12px',
                        borderRadius: '9px',
                        border: 'none',
                        fontWeight: '900',
                        fontSize: '11px',
                        background: qtd > 0 ? b.cor : '#334155',
                        color: qtd > 0 ? '#020617' : '#94a3b8',
                        cursor: qtd > 0 ? 'pointer' : 'not-allowed'
                      }}
                    >
                      🎟️ Trocar Bilhete por Carta
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Prévia das Últimas Cartas Obtidas */}
        {ultimas6Cartas.length > 0 && (
          <div
            style={{
              marginTop: '18px',
              background: 'rgba(15, 23, 42, 0.9)',
              border: '1px solid rgba(0, 240, 255, 0.45)',
              borderRadius: '14px',
              padding: '12px'
            }}
          >
            <div style={{ fontSize: '12px', fontWeight: 'bold', color: '#00f0ff', marginBottom: '8px' }}>
              🌟 Últimas Cartas Obtidas ({ultimas6Cartas.length}):
            </div>
            <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '4px' }}>
              {ultimas6Cartas.map((c) => (
                <div
                  key={c.uid}
                  style={{
                    minWidth: '155px',
                    background: '#020617',
                    border: `1.5px solid ${c.prismatica?.cor || c.raridade?.cor || '#00f0ff'}`,
                    borderRadius: '10px',
                    padding: '8px'
                  }}
                >
                  <div style={{ fontSize: '11px', fontWeight: 'bold', color: '#fff' }}>{c.nome}</div>
                  <div style={{ fontSize: '9.5px', color: c.raridade?.cor || '#facc15', marginTop: '2px' }}>
                    {c.raridade?.label}
                  </div>
                  <div style={{ fontSize: '9.5px', color: c.prismatica?.cor || '#00f0ff', marginTop: '2px' }}>
                    {c.prismatica?.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}