/**
 * @file VitrineCartas3D.js
 * @description Módulo .js da Galeria 3D interativa conectado ao Duel Links 3D (Emanuel.OS / EmanuelsilvART)
 * @author EmanuelsilvART / Emanuel Anime Studio & Productions
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import CATALOGO_CARTAS_RAW from './imagensdecardsem';
import Carta3DCanvas from './Carta3DCanvas';

const CATALOGO_CARTAS = Array.isArray(CATALOGO_CARTAS_RAW)
  ? CATALOGO_CARTAS_RAW
  : Array.isArray(CATALOGO_CARTAS_RAW?.CATALOGO_CARTAS)
    ? CATALOGO_CARTAS_RAW.CATALOGO_CARTAS
    : [];

const CATEGORIAS = ['TODAS', 'MONSTRO', 'MAGIA', 'ARMADILHA'];
const UNIVERSOS = [
  { valor: 'TODOS', rotulo: 'Todos os Universos' },
  { valor: 'EMANUEL_ART', rotulo: 'Universo Emanuel ART' },
  { valor: 'YUGIOH', rotulo: 'Yu-Gi-Oh!' }
];

const OPCOES_ORDENACAO = [
  { valor: 'PADRAO', rotulo: 'Ordenar: Padrão' },
  { valor: 'ATK_DESC', rotulo: 'ATK (Maior → Menor)' },
  { valor: 'ATK_ASC', rotulo: 'ATK (Menor → Maior)' },
  { valor: 'DEF_DESC', rotulo: 'DEF (Maior → Menor)' },
  { valor: 'NIVEL_DESC', rotulo: 'Nível (Maior → Menor)' },
  { valor: 'NOME_ASC', rotulo: 'Nome (A → Z)' }
];

const TAMANHOS_BOOSTER = [3, 5, 8];
const CHAVE_DECK = 'emanuel_os_deck_favoritos_v1';

function obterChaveCarta(carta, indice = 0) {
  return String(carta?.id ?? carta?.nome ?? `carta-${indice}`);
}

function obterUniversoCarta(carta) {
  if (carta?.universo) return carta.universo;
  if (
    carta?.id?.startsWith('em-') ||
    carta?.nome?.includes('Emanuel.OS') ||
    carta?.nome?.includes('Robopup') ||
    carta?.nome?.includes('Vegatocnyx') ||
    carta?.nome?.includes('Robotoc') ||
    carta?.nome?.includes('Menditoc')
  ) {
    return 'EMANUEL_ART';
  }
  return 'YUGIOH';
}

export default function VitrineCartas3D({
  deckJogo = null,
  onChangeDeckJogo = null,
  onAplicarDeckNaPartida = null,
  onInvocarCartaNaArena = null,
  onClose = null
}) {
  const [categoria, setCategoria] = useState('TODAS');
  const [universo, setUniverso] = useState('TODOS');
  const [ordenacao, setOrdenacao] = useState('PADRAO');
  const [termoBusca, setTermoBusca] = useState('');
  const [tamanhoBooster, setTamanhoBooster] = useState(5);
  const [apenasDeck, setApenasDeck] = useState(false);
  const [cartaInspecao, setCartaInspecao] = useState(null);
  const [statusAcaoDeck, setStatusAcaoDeck] = useState('');
  const [ultimoBooster, setUltimoBooster] = useState([]);
  const inputArquivoRef = useRef(null);

  const catalogoComChave = useMemo(() => {
    return CATALOGO_CARTAS.map((carta, indice) => ({
      carta,
      chave: obterChaveCarta(carta, indice),
      ordemOriginal: indice
    }));
  }, []);

  const [deckIds, setDeckIds] = useState(() => {
    if (Array.isArray(deckJogo) && deckJogo.length > 0) {
      return deckJogo.map((c, idx) => obterChaveCarta(c, idx));
    }
    try {
      const salvo = window.localStorage.getItem(CHAVE_DECK);
      const parsed = salvo ? JSON.parse(salvo) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  // Sincroniza quando o deck do jogo muda externamente
  useEffect(() => {
    if (!Array.isArray(deckJogo)) return;
    const chavesSincronizadas = deckJogo.map((c, idx) => obterChaveCarta(c, idx));
    setDeckIds(chavesSincronizadas);
  }, [deckJogo]);

  const atualizarDeck = useCallback(
    (updater) => {
      setDeckIds((atual) => {
        const proximo = typeof updater === 'function' ? updater(atual) : updater;
        try {
          window.localStorage.setItem(CHAVE_DECK, JSON.stringify(proximo));
        } catch {
          // Ignora erro de armazenamento em modo restrito
        }

        if (typeof onChangeDeckJogo === 'function') {
          const mapaPorChave = new Map(
            catalogoComChave.map((item) => [item.chave, item.carta])
          );
          const cartasResolvidas = proximo
            .map((chave, i) => {
              const base = mapaPorChave.get(chave);
              return base ? { ...base, uid: base.uid || `vitrine-${i}-${chave}` } : null;
            })
            .filter(Boolean);
          onChangeDeckJogo(cartasResolvidas);
        }

        return proximo;
      });
    },
    [catalogoComChave, onChangeDeckJogo]
  );

  useEffect(() => {
    if (!statusAcaoDeck) return;
    const timer = window.setTimeout(() => setStatusAcaoDeck(''), 2500);
    return () => window.clearTimeout(timer);
  }, [statusAcaoDeck]);

  const haFiltrosAtivos =
    categoria !== 'TODAS' ||
    universo !== 'TODOS' ||
    ordenacao !== 'PADRAO' ||
    termoBusca.trim() !== '' ||
    apenasDeck;

  const limparFiltros = () => {
    setCategoria('TODAS');
    setUniverso('TODOS');
    setOrdenacao('PADRAO');
    setTermoBusca('');
    setApenasDeck(false);
    setStatusAcaoDeck('Filtros redefinidos para a visão padrão.');
  };

  const cartasDoDeck = useMemo(() => {
    const mapaPorChave = new Map(
      catalogoComChave.map((item) => [item.chave, item.carta])
    );

    return deckIds
      .map((chave) => mapaPorChave.get(chave))
      .filter(Boolean);
  }, [catalogoComChave, deckIds]);

  const estatisticasDeck = useMemo(() => {
    const total = cartasDoDeck.length;
    if (total === 0) {
      return {
        total: 0,
        monstros: 0,
        magias: 0,
        armadilhas: 0,
        mediaAtk: 0,
        mediaDef: 0
      };
    }

    let monstros = 0;
    let magias = 0;
    let armadilhas = 0;
    let somaAtk = 0;
    let somaDef = 0;

    for (const carta of cartasDoDeck) {
      if (carta.categoria === 'MONSTRO') monstros += 1;
      else if (carta.categoria === 'MAGIA') magias += 1;
      else if (carta.categoria === 'ARMADILHA') armadilhas += 1;

      somaAtk += Number(carta.atk) || 0;
      somaDef += Number(carta.def) || 0;
    }

    return {
      total,
      monstros,
      magias,
      armadilhas,
      mediaAtk: Math.round(somaAtk / total),
      mediaDef: Math.round(somaDef / total)
    };
  }, [cartasDoDeck]);

  const alternarFavorito = (chave) => {
    atualizarDeck((atual) =>
      atual.includes(chave)
        ? atual.filter((item) => item !== chave)
        : [...atual, chave]
    );
  };

  const embaralharDeck = () => {
    if (deckIds.length < 2) {
      setStatusAcaoDeck('Adicione ao menos 2 cartas ao deck para embaralhar.');
      return;
    }

    const copia = [...deckIds];
    for (let i = copia.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copia[i], copia[j]] = [copia[j], copia[i]];
    }

    atualizarDeck(copia);
    setStatusAcaoDeck(`Deck embaralhado (${copia.length} cartas)!`);
  };

  const sortearCartaAleatoria = () => {
    if (catalogoComChave.length === 0) return;

    const chaveAtual = cartaInspecao ? obterChaveCarta(cartaInspecao) : null;
    const candidatos =
      catalogoComChave.length > 1 && chaveAtual
        ? catalogoComChave.filter(({ chave }) => chave !== chaveAtual)
        : catalogoComChave;

    const sorteada =
      candidatos[Math.floor(Math.random() * candidatos.length)]?.carta ?? null;

    if (sorteada) {
      setCartaInspecao(sorteada);
    }
  };

  const abrirBooster = () => {
    if (catalogoComChave.length === 0) return;

    const copia = [...catalogoComChave];
    for (let i = copia.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copia[i], copia[j]] = [copia[j], copia[i]];
    }

    const quantidadeDesejada = Math.min(tamanhoBooster, copia.length);
    const sorteadas = copia.slice(0, quantidadeDesejada);
    const novasChaves = sorteadas.map((item) => item.chave);

    atualizarDeck((atual) => Array.from(new Set([...atual, ...novasChaves])));
    setUltimoBooster(sorteadas.map((item) => item.carta));
    setStatusAcaoDeck(
      `Booster aberto com ${sorteadas.length} cartas adicionadas ao deck!`
    );
  };

  const limparDeck = () => {
    atualizarDeck([]);
    setUltimoBooster([]);
    setStatusAcaoDeck('Deck limpo.');
  };

  const aplicarDeckNaArena = () => {
    if (cartasDoDeck.length === 0) {
      setStatusAcaoDeck('Adicione cartas ao deck antes de enviar para a partida.');
      return;
    }
    if (typeof onAplicarDeckNaPartida === 'function') {
      onAplicarDeckNaPartida(cartasDoDeck);
      setStatusAcaoDeck(`Deck (${cartasDoDeck.length} cartas) enviado para o Duel Links!`);
    }
  };

  const invocarCartaNoDuelo = (carta) => {
    if (!carta) return;
    if (typeof onInvocarCartaNaArena === 'function') {
      onInvocarCartaNaArena(carta);
      setCartaInspecao(null);
      if (typeof onClose === 'function') onClose();
    }
  };

  const copiarDeck = async () => {
    if (cartasDoDeck.length === 0) return;

    const resumoTexto = [
      `DECK EMANUEL.OS / EmanuelsilvART (${cartasDoDeck.length} cartas)`,
      '----------------------------------------',
      ...cartasDoDeck.map(
        (c, idx) =>
          `${idx + 1}. ${c.nome} [${c.categoria} • ${c.tipo} • NV ${c.nivel} • ATK ${c.atk} / DEF ${c.def}]`
      )
    ].join('\n');

    try {
      await navigator.clipboard.writeText(resumoTexto);
      setStatusAcaoDeck('Deck copiado para a área de transferência!');
    } catch {
      setStatusAcaoDeck('Não foi possível copiar automaticamente.');
    }
  };

  const exportarDeckJson = () => {
    if (cartasDoDeck.length === 0) return;

    const payload = {
      autor: 'EmanuelsilvART / Emanuel Anime Studio & Productions',
      sistema: 'Emanuel.OS',
      totalCartas: cartasDoDeck.length,
      exportadoEm: new Date().toISOString(),
      cartas: cartasDoDeck
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json'
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'emanuel-os-deck.json';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setStatusAcaoDeck('Deck exportado como emanuel-os-deck.json!');
  };

  const abrirSeletorJson = () => {
    inputArquivoRef.current?.click();
  };

  const importarDeckJson = async (evento) => {
    const arquivo = evento.target.files?.[0];
    evento.target.value = '';
    if (!arquivo) return;

    try {
      const conteudo = await arquivo.text();
      const dados = JSON.parse(conteudo);

      const listaBruta = Array.isArray(dados)
        ? dados
        : Array.isArray(dados?.cartas)
          ? dados.cartas
          : Array.isArray(dados?.deckIds)
            ? dados.deckIds
            : null;

      if (!listaBruta) {
        setStatusAcaoDeck('JSON inválido: esperado array ou campo "cartas".');
        return;
      }

      const chavesValidas = new Set();

      for (const item of listaBruta) {
        if (typeof item === 'string' || typeof item === 'number') {
          const encontrado = catalogoComChave.find(
            ({ carta, chave }) =>
              chave === String(item) ||
              carta.id === String(item) ||
              carta.nome?.toLowerCase() === String(item).toLowerCase()
          );
          if (encontrado) chavesValidas.add(encontrado.chave);
        } else if (item && typeof item === 'object') {
          const encontrado = catalogoComChave.find(
            ({ carta, chave }) =>
              (item.id && carta.id === item.id) ||
              (item.nome &&
                carta.nome?.toLowerCase() === String(item.nome).toLowerCase()) ||
              chave === obterChaveCarta(item)
          );
          if (encontrado) chavesValidas.add(encontrado.chave);
        }
      }

      const novasChaves = Array.from(chavesValidas);
      atualizarDeck(novasChaves);
      setStatusAcaoDeck(
        novasChaves.length > 0
          ? `Deck importado com ${novasChaves.length} carta(s)!`
          : 'Nenhuma carta correspondente encontrada no JSON.'
      );
    } catch {
      setStatusAcaoDeck('Erro ao ler o arquivo JSON.');
    }
  };

  const cartasFiltradas = useMemo(() => {
    const buscaNormalizada = termoBusca.trim().toLowerCase();

    const baseCatalogo = apenasDeck
      ? deckIds
          .map((chave, idxDeck) => {
            const item = catalogoComChave.find((entry) => entry.chave === chave);
            return item ? { ...item, ordemDeck: idxDeck } : null;
          })
          .filter(Boolean)
      : catalogoComChave.map((item, idx) => ({ ...item, ordemDeck: idx }));

    const filtradas = baseCatalogo.filter(({ carta }) => {
      const bateCategoria =
        categoria === 'TODAS' || carta.categoria === categoria;
      const bateUniverso =
        universo === 'TODOS' || obterUniversoCarta(carta) === universo;

      const bateBusca =
        !buscaNormalizada ||
        carta.nome?.toLowerCase().includes(buscaNormalizada) ||
        carta.tipo?.toLowerCase().includes(buscaNormalizada) ||
        carta.atributo?.toLowerCase().includes(buscaNormalizada) ||
        carta.simbolo?.toLowerCase().includes(buscaNormalizada) ||
        carta.efeito?.toLowerCase().includes(buscaNormalizada);

      return bateCategoria && bateUniverso && bateBusca;
    });

    if (ordenacao === 'PADRAO') return filtradas;

    return [...filtradas].sort((a, b) => {
      switch (ordenacao) {
        case 'ATK_DESC':
          return (Number(b.carta.atk) || 0) - (Number(a.carta.atk) || 0);
        case 'ATK_ASC':
          return (Number(a.carta.atk) || 0) - (Number(b.carta.atk) || 0);
        case 'DEF_DESC':
          return (Number(b.carta.def) || 0) - (Number(a.carta.def) || 0);
        case 'NIVEL_DESC':
          return (Number(b.carta.nivel) || 0) - (Number(a.carta.nivel) || 0);
        case 'NOME_ASC':
          return String(a.carta.nome || '').localeCompare(
            String(b.carta.nome || ''),
            'pt-BR'
          );
        default:
          return apenasDeck
            ? a.ordemDeck - b.ordemDeck
            : a.ordemOriginal - b.ordemOriginal;
      }
    });
  }, [
    catalogoComChave,
    categoria,
    universo,
    ordenacao,
    termoBusca,
    apenasDeck,
    deckIds
  ]);

  const indiceInspecao = useMemo(() => {
    if (!cartaInspecao) return -1;
    const chaveAlvo = obterChaveCarta(cartaInspecao);
    return cartasFiltradas.findIndex(({ chave }) => chave === chaveAlvo);
  }, [cartaInspecao, cartasFiltradas]);

  const irParaCartaAnterior = useCallback(() => {
    if (cartasFiltradas.length === 0) return;
    if (indiceInspecao > 0) {
      setCartaInspecao(cartasFiltradas[indiceInspecao - 1].carta);
    } else {
      setCartaInspecao(cartasFiltradas[cartasFiltradas.length - 1].carta);
    }
  }, [cartasFiltradas, indiceInspecao]);

  const irParaProximaCarta = useCallback(() => {
    if (cartasFiltradas.length === 0) return;
    if (indiceInspecao >= 0 && indiceInspecao < cartasFiltradas.length - 1) {
      setCartaInspecao(cartasFiltradas[indiceInspecao + 1].carta);
    } else {
      setCartaInspecao(cartasFiltradas[0].carta);
    }
  }, [cartasFiltradas, indiceInspecao]);

  useEffect(() => {
    if (!cartaInspecao) return;

    const aoPressionarTecla = (evento) => {
      if (evento.key === 'Escape') {
        setCartaInspecao(null);
      } else if (evento.key === 'ArrowLeft') {
        irParaCartaAnterior();
      } else if (evento.key === 'ArrowRight') {
        irParaProximaCarta();
      }
    };

    window.addEventListener('keydown', aoPressionarTecla);
    return () => window.removeEventListener('keydown', aoPressionarTecla);
  }, [cartaInspecao, irParaCartaAnterior, irParaProximaCarta]);

  const cartaInspecaoChave = cartaInspecao
    ? obterChaveCarta(cartaInspecao)
    : null;
  const cartaInspecaoNoDeck = cartaInspecaoChave
    ? deckIds.includes(cartaInspecaoChave)
    : false;

  return (
    <section
      style={{
        padding: '24px',
        color: '#f8fafc',
        background: '#050814',
        minHeight: '100%'
      }}
    >
      <input
        ref={inputArquivoRef}
        type="file"
        accept=".json,application/json"
        onChange={importarDeckJson}
        style={{ display: 'none' }}
      />

      {/* Cabeçalho conectado ao Duel Links */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '12px',
          flexWrap: 'wrap',
          marginBottom: '14px'
        }}
      >
        <div>
          <span style={{ fontSize: '11px', color: '#00f0ff', fontWeight: 700 }}>
            EMANUEL.OS • VITRINE 3D INTEGRADA AO DUEL LINKS
          </span>
          <h2 style={{ margin: '2px 0 0', fontSize: '20px', color: '#f8fafc' }}>
            Vitrine de Cartas 3D & Construtor de Deck
          </h2>
        </div>

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {typeof onAplicarDeckNaPartida === 'function' && (
            <button
              type="button"
              onClick={aplicarDeckNaArena}
              style={{
                padding: '8px 14px',
                borderRadius: '8px',
                border: '1px solid #00f0ff',
                background: 'linear-gradient(90deg, #00f0ff, #0284c7)',
                color: '#020617',
                fontWeight: 800,
                fontSize: '13px',
                cursor: 'pointer'
              }}
            >
              ⚡ Usar Deck na Partida ({deckIds.length})
            </button>
          )}

          {typeof onClose === 'function' && (
            <button
              type="button"
              onClick={onClose}
              style={{
                padding: '8px 14px',
                borderRadius: '8px',
                border: '1px solid #ef4444',
                background: '#1e1b4b',
                color: '#fca5a5',
                fontWeight: 700,
                fontSize: '13px',
                cursor: 'pointer'
              }}
            >
              ✕ Voltar ao Duelo
            </button>
          )}
        </div>
      </div>

      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '12px',
          marginBottom: '18px',
          padding: '12px 16px',
          borderRadius: '10px',
          border: '1px solid #1e293b',
          background: '#090d16',
          fontSize: '13px'
        }}
      >
        <span>
          <strong>Deck:</strong> {estatisticasDeck.total}
        </span>
        <span style={{ color: '#38bdf8' }}>
          <strong>Monstros:</strong> {estatisticasDeck.monstros}
        </span>
        <span style={{ color: '#34d399' }}>
          <strong>Mágicas:</strong> {estatisticasDeck.magias}
        </span>
        <span style={{ color: '#f472b6' }}>
          <strong>Armadilhas:</strong> {estatisticasDeck.armadilhas}
        </span>
        <span style={{ color: '#facc15' }}>
          <strong>ATK Médio:</strong> {estatisticasDeck.mediaAtk}
        </span>
        <span style={{ color: '#c084fc' }}>
          <strong>DEF Média:</strong> {estatisticasDeck.mediaDef}
        </span>
      </div>

      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '12px',
          alignItems: 'center',
          marginBottom: '16px'
        }}
      >
        <input
          type="search"
          value={termoBusca}
          onChange={(e) => setTermoBusca(e.target.value)}
          placeholder="Buscar carta por nome, tipo ou efeito..."
          aria-label="Buscar carta"
          style={{
            minWidth: '240px',
            flex: '1 1 260px',
            padding: '9px 14px',
            borderRadius: '8px',
            border: '1px solid #334155',
            background: '#090d16',
            color: '#f8fafc',
            fontSize: '14px'
          }}
        />

        <select
          value={ordenacao}
          onChange={(e) => setOrdenacao(e.target.value)}
          aria-label="Ordenar cartas"
          style={{
            padding: '8px 12px',
            borderRadius: '8px',
            border: '1px solid #334155',
            background: '#0f172a',
            color: '#f8fafc',
            fontWeight: 600,
            fontSize: '13px',
            cursor: 'pointer'
          }}
        >
          {OPCOES_ORDENACAO.map((opcao) => (
            <option key={opcao.valor} value={opcao.valor}>
              {opcao.rotulo}
            </option>
          ))}
        </select>

        {CATEGORIAS.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategoria(cat)}
            style={{
              padding: '8px 14px',
              borderRadius: '8px',
              border: '1px solid #334155',
              background: categoria === cat ? '#00f0ff' : '#0f172a',
              color: categoria === cat ? '#020617' : '#f8fafc',
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            {cat}
          </button>
        ))}

        {UNIVERSOS.map((uni) => (
          <button
            key={uni.valor}
            type="button"
            onClick={() => setUniverso(uni.valor)}
            style={{
              padding: '8px 14px',
              borderRadius: '8px',
              border: '1px solid #334155',
              background: universo === uni.valor ? '#ec4899' : '#0f172a',
              color: '#f8fafc',
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            {uni.rotulo}
          </button>
        ))}

        {haFiltrosAtivos && (
          <button
            type="button"
            onClick={limparFiltros}
            style={{
              padding: '8px 12px',
              borderRadius: '8px',
              border: '1px solid #94a3b8',
              background: '#090d16',
              color: '#e2e8f0',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            Limpar Filtros
          </button>
        )}

        <button
          type="button"
          onClick={sortearCartaAleatoria}
          style={{
            padding: '8px 14px',
            borderRadius: '8px',
            border: '1px solid #a855f7',
            background: '#2e1065',
            color: '#f3e8ff',
            fontWeight: 700,
            cursor: 'pointer'
          }}
        >
          Carta Aleatória
        </button>

        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
          <select
            value={tamanhoBooster}
            onChange={(e) => setTamanhoBooster(Number(e.target.value))}
            aria-label="Tamanho do booster"
            style={{
              padding: '8px 10px',
              borderRadius: '8px',
              border: '1px solid #fb7185',
              background: '#0f172a',
              color: '#fda4af',
              fontWeight: 700,
              fontSize: '13px',
              cursor: 'pointer'
            }}
          >
            {TAMANHOS_BOOSTER.map((qtd) => (
              <option key={qtd} value={qtd}>
                {qtd} cartas
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={abrirBooster}
            style={{
              padding: '8px 14px',
              borderRadius: '8px',
              border: '1px solid #fb7185',
              background: '#881337',
              color: '#fff1f2',
              fontWeight: 700,
              cursor: 'pointer'
            }}
          >
            Abrir Booster ({tamanhoBooster})
          </button>
        </div>

        <button
          type="button"
          onClick={() => setApenasDeck((atual) => !atual)}
          style={{
            padding: '8px 14px',
            borderRadius: '8px',
            border: '1px solid #facc15',
            background: apenasDeck ? '#facc15' : '#0f172a',
            color: apenasDeck ? '#020617' : '#facc15',
            fontWeight: 700,
            cursor: 'pointer'
          }}
        >
          Meu Deck ({deckIds.length})
        </button>

        <button
          type="button"
          onClick={abrirSeletorJson}
          style={{
            padding: '8px 12px',
            borderRadius: '8px',
            border: '1px solid #c084fc',
            background: '#0f172a',
            color: '#c084fc',
            fontSize: '13px',
            fontWeight: 600,
            cursor: 'pointer'
          }}
        >
          Importar JSON
        </button>

        {deckIds.length > 0 && (
          <>
            <button
              type="button"
              onClick={embaralharDeck}
              style={{
                padding: '8px 12px',
                borderRadius: '8px',
                border: '1px solid #f59e0b',
                background: '#0f172a',
                color: '#fbbf24',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer'
              }}
            >
              Embaralhar Deck
            </button>

            <button
              type="button"
              onClick={copiarDeck}
              style={{
                padding: '8px 12px',
                borderRadius: '8px',
                border: '1px solid #38bdf8',
                background: '#0f172a',
                color: '#38bdf8',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer'
              }}
            >
              Copiar Deck
            </button>

            <button
              type="button"
              onClick={exportarDeckJson}
              style={{
                padding: '8px 12px',
                borderRadius: '8px',
                border: '1px solid #10b981',
                background: '#0f172a',
                color: '#10b981',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer'
              }}
            >
              Exportar JSON
            </button>

            <button
              type="button"
              onClick={limparDeck}
              style={{
                padding: '8px 12px',
                borderRadius: '8px',
                border: '1px solid #475569',
                background: '#090d16',
                color: '#cbd5e1',
                fontSize: '13px',
                cursor: 'pointer'
              }}
            >
              Limpar Deck
            </button>
          </>
        )}
      </div>

      {statusAcaoDeck && (
        <p
          role="status"
          style={{
            margin: '0 0 18px',
            padding: '8px 12px',
            borderRadius: '8px',
            background: '#0f172a',
            border: '1px solid #00f0ff',
            color: '#00f0ff',
            fontSize: '13px',
            display: 'inline-block'
          }}
        >
          {statusAcaoDeck}
        </p>
      )}

      {ultimoBooster.length > 0 && (
        <div
          style={{
            marginBottom: '24px',
            padding: '16px',
            borderRadius: '12px',
            border: '1px solid #fb7185',
            background: '#090d16'
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '12px',
              gap: '12px',
              flexWrap: 'wrap'
            }}
          >
            <strong style={{ color: '#fda4af', fontSize: '15px' }}>
              Último Booster Aberto ({ultimoBooster.length} cartas)
            </strong>
            <button
              type="button"
              onClick={() => setUltimoBooster([])}
              style={{
                padding: '4px 10px',
                borderRadius: '6px',
                border: '1px solid #334155',
                background: '#0f172a',
                color: '#cbd5e1',
                fontSize: '12px',
                cursor: 'pointer'
              }}
            >
              Ocultar Booster
            </button>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px' }}>
            {ultimoBooster.map((carta, idx) => (
              <div
                key={`booster-${obterChaveCarta(carta, idx)}`}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <Carta3DCanvas carta={carta} width={220} height={320} />
                <span
                  style={{ fontSize: '12px', color: '#e2e8f0', fontWeight: 600 }}
                >
                  {carta.nome}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {cartasFiltradas.length === 0 ? (
        <p style={{ color: '#94a3b8' }}>
          {apenasDeck
            ? 'Seu deck está vazio. Clique em "+ Deck" ou "Abrir Booster" para montar sua seleção.'
            : `Nenhuma carta encontrada para "${termoBusca}".`}
        </p>
      ) : (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '24px' }}>
          {cartasFiltradas.map(({ carta, chave }) => {
            const noDeck = deckIds.includes(chave);
            return (
              <div
                key={chave}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '8px'
                }}
              >
                <Carta3DCanvas carta={carta} width={300} height={440} />
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', justifyContent: 'center' }}>
                  <button
                    type="button"
                    onClick={() => setCartaInspecao(carta)}
                    style={{
                      padding: '6px 12px',
                      borderRadius: '8px',
                      border: `1px solid ${carta.cor || '#00f0ff'}`,
                      background: '#090d16',
                      color: '#f8fafc',
                      fontSize: '13px',
                      fontWeight: 600,
                      cursor: 'pointer'
                    }}
                  >
                    Inspecionar em 3D
                  </button>

                  {typeof onInvocarCartaNaArena === 'function' && (
                    <button
                      type="button"
                      onClick={() => invocarCartaNoDuelo(carta)}
                      style={{
                        padding: '6px 12px',
                        borderRadius: '8px',
                        border: '1px solid #a855f7',
                        background: '#2e1065',
                        color: '#f3e8ff',
                        fontSize: '13px',
                        fontWeight: 700,
                        cursor: 'pointer'
                      }}
                    >
                      🌟 Invocar
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => alternarFavorito(chave)}
                    style={{
                      padding: '6px 12px',
                      borderRadius: '8px',
                      border: '1px solid #facc15',
                      background: noDeck ? '#facc15' : '#090d16',
                      color: noDeck ? '#020617' : '#facc15',
                      fontSize: '13px',
                      fontWeight: 700,
                      cursor: 'pointer'
                    }}
                  >
                    {noDeck ? 'No Deck ✓' : '+ Deck'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {cartaInspecao && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Inspeção da carta ${cartaInspecao.nome}`}
          onClick={() => setCartaInspecao(null)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 250,
            display: 'flex',
            flexWrap: 'wrap',
            gap: '28px',
            justifyContent: 'center',
            alignItems: 'center',
            padding: '24px',
            background: 'rgba(2, 6, 23, 0.88)',
            backdropFilter: 'blur(6px)'
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '28px',
              alignItems: 'center',
              maxWidth: '820px',
              padding: '24px',
              borderRadius: '16px',
              border: `1px solid ${cartaInspecao.cor || '#00f0ff'}`,
              background: '#090d16'
            }}
          >
            <Carta3DCanvas
              carta={cartaInspecao}
              width={340}
              height={490}
            />

            <div style={{ flex: '1 1 300px', maxWidth: '380px' }}>
              <span
                style={{
                  display: 'inline-block',
                  padding: '4px 10px',
                  borderRadius: '6px',
                  fontSize: '12px',
                  fontWeight: 700,
                  background: '#0f172a',
                  color: cartaInspecao.cor || '#00f0ff',
                  marginBottom: '10px'
                }}
              >
                {cartaInspecao.simbolo || cartaInspecao.categoria}
              </span>

              <h2 style={{ margin: '0 0 12px', fontSize: '24px' }}>
                {cartaInspecao.nome}
              </h2>

              <p style={{ margin: '0 0 14px', color: '#cbd5e1', fontSize: '14px' }}>
                {cartaInspecao.categoria} • {cartaInspecao.tipo} •{' '}
                {cartaInspecao.atributo} • Nível {cartaInspecao.nivel}
              </p>

              <div
                style={{
                  display: 'flex',
                  gap: '16px',
                  marginBottom: '16px',
                  fontWeight: 700,
                  color: cartaInspecao.aura || '#38bdf8'
                }}
              >
                <span>ATK {cartaInspecao.atk}</span>
                <span>DEF {cartaInspecao.def}</span>
              </div>

              <p
                style={{
                  margin: '0 0 20px',
                  padding: '14px',
                  borderRadius: '10px',
                  background: '#0f172a',
                  color: '#e2e8f0',
                  lineHeight: 1.5,
                  fontSize: '14px'
                }}
              >
                {cartaInspecao.efeito}
              </p>

              <p style={{ margin: '0 0 18px', fontSize: '12px', color: '#94a3b8' }}>
                {indiceInspecao >= 0 && cartasFiltradas.length > 0 && (
                  <>
                    <strong>
                      Carta {indiceInspecao + 1} de {cartasFiltradas.length}
                    </strong>{' '}
                    •{' '}
                  </>
                )}
                Clique na carta 3D para virar • Setas ←/→ para navegar •{' '}
                <strong>Esc</strong> para fechar • Assinatura:{' '}
                <strong>{cartaInspecao.marcaDagua || 'EmanuelsilvART'}</strong>
              </p>

              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                {cartasFiltradas.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={irParaCartaAnterior}
                      style={{
                        padding: '9px 14px',
                        borderRadius: '8px',
                        border: '1px solid #38bdf8',
                        background: '#0f172a',
                        color: '#38bdf8',
                        fontWeight: 600,
                        cursor: 'pointer'
                      }}
                    >
                      ← Anterior
                    </button>

                    <button
                      type="button"
                      onClick={irParaProximaCarta}
                      style={{
                        padding: '9px 14px',
                        borderRadius: '8px',
                        border: '1px solid #38bdf8',
                        background: '#0f172a',
                        color: '#38bdf8',
                        fontWeight: 600,
                        cursor: 'pointer'
                      }}
                    >
                      Próxima →
                    </button>
                  </>
                )}

                {typeof onInvocarCartaNaArena === 'function' && (
                  <button
                    type="button"
                    onClick={() => invocarCartaNoDuelo(cartaInspecao)}
                    style={{
                      padding: '9px 16px',
                      borderRadius: '8px',
                      border: '1px solid #a855f7',
                      background: '#6b21a8',
                      color: '#ffffff',
                      fontWeight: 700,
                      cursor: 'pointer'
                    }}
                  >
                    🌟 Invocar na Arena
                  </button>
                )}

                {cartaInspecaoChave && (
                  <button
                    type="button"
                    onClick={() => alternarFavorito(cartaInspecaoChave)}
                    style={{
                      padding: '9px 16px',
                      borderRadius: '8px',
                      border: '1px solid #facc15',
                      background: cartaInspecaoNoDeck ? '#facc15' : '#0f172a',
                      color: cartaInspecaoNoDeck ? '#020617' : '#facc15',
                      fontWeight: 700,
                      cursor: 'pointer'
                    }}
                  >
                    {cartaInspecaoNoDeck ? 'Remover do Deck' : 'Adicionar ao Deck'}
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setCartaInspecao(null)}
                  style={{
                    padding: '9px 18px',
                    borderRadius: '8px',
                    border: '1px solid #334155',
                    background: '#1e293b',
                    color: '#f8fafc',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  Fechar inspeção
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}