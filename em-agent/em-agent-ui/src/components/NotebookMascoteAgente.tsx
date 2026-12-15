import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';

export type NomeMascote = 'Robotoc' | 'Vegatocnyx';
export type EstiloResposta = 'Tático & Direto' | 'Criativo & Visual' | 'Técnico & Código';
export type EstadoRobo = 'idle' | 'pensando' | 'arquivo';

export interface EventoAgenteMascote {
  tipo?: 'pergunta' | 'arquivo';
  texto?: string;
  nomeArquivo?: string;
  tamanho?: number;
  hora?: number;
}

export interface LogInteracaoMascote {
  id: string;
  tipo: 'pergunta' | 'arquivo' | 'sistema';
  robo: NomeMascote;
  titulo: string;
  detalhe?: string;
  horario: string;
}

interface PerfilRobo {
  id: NomeMascote;
  nome: string;
  codinome: string;
  especialidade: string;
  corPrincipal: string;
  corBrilho: string;
  gradienteTela: string;
  saudacao: string;
  reacaoPergunta: (texto: string, estilo: EstiloResposta) => string;
  reacaoArquivo: (nome: string, tamanhoFmt: string, estilo: EstiloResposta) => string;
}

const PERFIS_ROBOS: Record<NomeMascote, PerfilRobo> = {
  Robotoc: {
    id: 'Robotoc',
    nome: 'Robotoc',
    codinome: 'EM-AGENT // UNIT-R07 TACTICAL',
    especialidade: 'Arquitetura, Código, Arquivos & Execução',
    corPrincipal: '#00f0ff',
    corBrilho: 'rgba(0, 240, 255, 0.22)',
    gradienteTela:
      'linear-gradient(155deg, rgba(15, 23, 42, 0.96) 0%, rgba(2, 6, 23, 0.99) 100%)',
    saudacao: 'Núcleo tático pronto no EM Agent. Mande uma pergunta ou arquivo.',
    reacaoPergunta: (texto, estilo) =>
      `[${estilo}] Analisando: "${texto}" — organizando diagnóstico e ação.`,
    reacaoArquivo: (nome, tamanhoFmt, estilo) =>
      `[${estilo}] Arquivo "${nome}" (${tamanhoFmt}) carregado para inspeção.`
  },
  Vegatocnyx: {
    id: 'Vegatocnyx',
    nome: 'Vegatocnyx',
    codinome: 'EM-AGENT // UNIT-V99 HOLO',
    especialidade: '3D, Animação, Design & Síntese Criativa',
    corPrincipal: '#ec4899',
    corBrilho: 'rgba(236, 72, 153, 0.24)',
    gradienteTela:
      'linear-gradient(155deg, rgba(24, 14, 44, 0.96) 0%, rgba(2, 6, 23, 0.99) 100%)',
    saudacao: 'Modo holográfico ativo no EM Agent! Envie uma ideia ou arquivo.',
    reacaoPergunta: (texto, estilo) =>
      `[${estilo}] Explorando conceitos para: "${texto}" — conectando ideias.`,
    reacaoArquivo: (nome, tamanhoFmt, estilo) =>
      `[${estilo}] Asset "${nome}" (${tamanhoFmt}) recebido para análise visual.`
  }
};

const ESTILOS_RESPOSTA: EstiloResposta[] = [
  'Tático & Direto',
  'Criativo & Visual',
  'Técnico & Código'
];

function formatarTamanhoBytes(bytes?: number): string {
  if (typeof bytes !== 'number' || Number.isNaN(bytes) || bytes <= 0) {
    return 'anexo';
  }
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function horaAtualFormatada(): string {
  return new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}

function MiniMascoteSVG({
  robo,
  estado,
  sincroniaDupla
}: {
  robo: NomeMascote;
  estado: EstadoRobo;
  sincroniaDupla: boolean;
}) {
  const isVega = robo === 'Vegatocnyx';
  const cor = isVega ? '#ec4899' : '#00f0ff';
  const corAux = isVega ? '#a855f7' : '#38bdf8';

  const transformMascote =
    estado === 'pensando'
      ? 'translateY(-4px) scale(1.05)'
      : estado === 'arquivo'
      ? 'translateY(-2px) rotate(-3deg) scale(1.06)'
      : 'translateY(0px) scale(1)';

  return (
    <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
      <div
        style={{
          width: '62px',
          height: '62px',
          borderRadius: '18px',
          background: `radial-gradient(circle at 30% 25%, ${cor}36, #020617 78%)`,
          border: `1.5px solid ${cor}`,
          boxShadow: `0 0 20px ${cor}55`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transform: transformMascote,
          transition: 'transform 0.25s ease, box-shadow 0.25s ease'
        }}
      >
        <svg viewBox="0 0 64 64" width="50" height="50" aria-label={`Mascote ${robo}`}>
          <line x1="32" y1="6" x2="32" y2="15" stroke={cor} strokeWidth="2.5" strokeLinecap="round" />
          {isVega ? (
            <polygon points="32,2 37,8 32,14 27,8" fill={cor} />
          ) : (
            <circle cx="32" cy="7" r="4" fill={cor} />
          )}

          <rect
            x="13"
            y="15"
            width="38"
            height="30"
            rx={isVega ? '13' : '9'}
            fill="#0f172a"
            stroke={cor}
            strokeWidth="2.2"
          />

          <rect
            x="18"
            y="22"
            width="28"
            height="13"
            rx="6"
            fill="#020617"
            stroke={corAux}
            strokeWidth="1.2"
          />

          {estado === 'arquivo' ? (
            <>
              <line x1="22" y1="28.5" x2="29" y2="28.5" stroke={cor} strokeWidth="2.6" strokeLinecap="round" />
              <line x1="35" y1="28.5" x2="42" y2="28.5" stroke={cor} strokeWidth="2.6" strokeLinecap="round" />
            </>
          ) : (
            <>
              <circle cx="25.5" cy="28.5" r={estado === 'pensando' ? '3.4' : '2.8'} fill={cor} />
              <circle cx="38.5" cy="28.5" r={estado === 'pensando' ? '3.4' : '2.8'} fill={corAux} />
            </>
          )}

          <rect
            x="25"
            y="38"
            width="14"
            height="3.5"
            rx="1.75"
            fill={estado === 'idle' ? '#475569' : cor}
          />

          <path d="M20 48 Q32 54 44 48" fill="none" stroke={cor} strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      </div>

      {sincroniaDupla && (
        <div
          style={{
            padding: '4px 6px',
            borderRadius: '10px',
            backgroundColor: 'rgba(15, 23, 42, 0.9)',
            border: '1px solid rgba(168, 85, 247, 0.65)',
            color: '#e879f9',
            fontSize: '10px',
            fontWeight: 800
          }}
        >
          DUO
        </div>
      )}
    </div>
  );
}

export interface NotebookMascoteAgenteProps {
  compacto?: boolean;
  ultimoEvento?: EventoAgenteMascote | null;
  onTrocarMascote?: (robo: NomeMascote) => void;
}

export default function NotebookMascoteAgente({
  compacto = false,
  ultimoEvento = null,
  onTrocarMascote
}: NotebookMascoteAgenteProps) {
  const hostRef = useRef<HTMLElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const ultimoDisparoRef = useRef<{ chave: string; tempo: number }>({ chave: '', tempo: 0 });

  const [roboAtivo, setRoboAtivo] = useState<NomeMascote>('Robotoc');
  const [sincroniaDupla, setSincroniaDupla] = useState(false);
  const [abaAtiva, setAbaAtiva] = useState<'console' | 'log' | 'tunagem'>('console');
  const [estiloResposta, setEstiloResposta] = useState<EstiloResposta>('Tático & Direto');
  const [modoCompacto, setModoCompacto] = useState(Boolean(compacto));
  const [autoEscutaPagina, setAutoEscutaPagina] = useState(true);

  const [estadoRobo, setEstadoRobo] = useState<EstadoRobo>('idle');
  const [falaAtual, setFalaAtual] = useState(PERFIS_ROBOS.Robotoc.saudacao);
  const [inputRapido, setInputRapido] = useState('');
  const [latenciaMs, setLatenciaMs] = useState(18);
  const [logs, setLogs] = useState<LogInteracaoMascote[]>(() => [
    {
      id: 'init-1',
      tipo: 'sistema',
      robo: 'Robotoc',
      titulo: 'Notebook EM Agent Pronto',
      detalhe: 'Compatível com TypeScript e reação automática a perguntas/arquivos.',
      horario: horaAtualFormatada()
    }
  ]);

  const perfil = PERFIS_ROBOS[roboAtivo] || PERFIS_ROBOS.Robotoc;

  const registrarLog = useCallback((item: Omit<LogInteracaoMascote, 'id' | 'horario'>) => {
    setLogs((prev) => [
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        horario: horaAtualFormatada(),
        ...item
      },
      ...prev.slice(0, 29)
    ]);
  }, []);

  const reagirEvento = useCallback(
    (evento: EventoAgenteMascote, roboEscolhido: NomeMascote = roboAtivo) => {
      const chave = `${evento.tipo || 'pergunta'}|${evento.texto || evento.nomeArquivo || ''}`;
      const agora = Date.now();
      if (ultimoDisparoRef.current.chave === chave && agora - ultimoDisparoRef.current.tempo < 500) {
        return;
      }
      ultimoDisparoRef.current = { chave, tempo: agora };

      const p = PERFIS_ROBOS[roboEscolhido] || PERFIS_ROBOS.Robotoc;
      const sufixoDuo = sincroniaDupla ? ' [DUO SYNC]' : '';

      if (evento.tipo === 'arquivo') {
        const nomeArq = evento.nomeArquivo || 'arquivo_anexo';
        const tamanhoFmt = formatarTamanhoBytes(evento.tamanho);
        setEstadoRobo('arquivo');
        setLatenciaMs(24);
        setFalaAtual(`${p.reacaoArquivo(nomeArq, tamanhoFmt, estiloResposta)}${sufixoDuo}`);
        registrarLog({
          tipo: 'arquivo',
          robo: roboEscolhido,
          titulo: `Arquivo: ${nomeArq}`,
          detalhe: `${tamanhoFmt} • ${estiloResposta}`
        });
      } else {
        const texto = String(evento.texto || '').trim();
        if (!texto) return;
        setEstadoRobo('pensando');
        setLatenciaMs(14);
        setFalaAtual(`${p.reacaoPergunta(texto, estiloResposta)}${sufixoDuo}`);
        registrarLog({
          tipo: 'pergunta',
          robo: roboEscolhido,
          titulo: texto,
          detalhe: `${estiloResposta}${sincroniaDupla ? ' • Robotoc + Vegatocnyx' : ''}`
        });
      }
    },
    [estiloResposta, registrarLog, roboAtivo, sincroniaDupla]
  );

  useEffect(() => {
    if (!ultimoEvento) return;
    reagirEvento(ultimoEvento, roboAtivo);
  }, [ultimoEvento, reagirEvento, roboAtivo]);

  useEffect(() => {
    if (!autoEscutaPagina || typeof document === 'undefined') return undefined;

    const handleChange = (e: Event) => {
      const target = e.target as HTMLInputElement | null;
      if (!target || hostRef.current?.contains(target)) return;
      if (target.tagName === 'INPUT' && target.type === 'file') {
        const files = Array.from(target.files || []);
        if (files.length > 0) {
          reagirEvento({
            tipo: 'arquivo',
            nomeArquivo: files.map((f) => f.name).join(', '),
            tamanho: files.reduce((acc, f) => acc + (f.size || 0), 0)
          });
        }
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' || e.shiftKey) return;
      const target = e.target as HTMLInputElement | HTMLTextAreaElement | null;
      if (!target || hostRef.current?.contains(target)) return;
      const tipoInput = (target as HTMLInputElement).type?.toLowerCase() || '';
      const isCampoTexto =
        target.tagName === 'TEXTAREA' ||
        (target.tagName === 'INPUT' && ['text', 'search', ''].includes(tipoInput));
      if (!isCampoTexto) return;

      const valor = String(target.value || '').trim();
      if (valor.length >= 2) {
        reagirEvento({ tipo: 'pergunta', texto: valor });
      }
    };

    const handleSubmit = (e: Event) => {
      const form = e.target as HTMLFormElement | null;
      if (!form || hostRef.current?.contains(form)) return;
      const campo = form.querySelector<HTMLInputElement | HTMLTextAreaElement>(
        'textarea, input[type="text"], input:not([type])'
      );
      const valor = String(campo?.value || '').trim();
      if (valor.length >= 2) {
        reagirEvento({ tipo: 'pergunta', texto: valor });
      }
    };

    document.addEventListener('change', handleChange, true);
    document.addEventListener('keydown', handleKeyDown, true);
    document.addEventListener('submit', handleSubmit, true);

    return () => {
      document.removeEventListener('change', handleChange, true);
      document.removeEventListener('keydown', handleKeyDown, true);
      document.removeEventListener('submit', handleSubmit, true);
    };
  }, [autoEscutaPagina, reagirEvento]);

  useEffect(() => {
    if (estadoRobo === 'idle') return undefined;
    const timer = setTimeout(() => {
      setEstadoRobo('idle');
      setLatenciaMs(18);
    }, 2800);
    return () => clearTimeout(timer);
  }, [estadoRobo]);

  const trocarRobo = (novoNome: NomeMascote) => {
    setRoboAtivo(novoNome);
    setEstadoRobo('idle');
    setFalaAtual(PERFIS_ROBOS[novoNome].saudacao);
    onTrocarMascote?.(novoNome);
  };

  const handleEnviarInterno = (e: React.FormEvent) => {
    e.preventDefault();
    const texto = inputRapido.trim();
    if (!texto) return;
    reagirEvento({ tipo: 'pergunta', texto });
    setInputRapido('');
  };

  const handleArquivoInterno = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    reagirEvento({
      tipo: 'arquivo',
      nomeArquivo: file.name,
      tamanho: file.size
    });
    e.target.value = '';
  };

  const logsOrdenados = useMemo(() => logs, [logs]);
  const corPrincipal = perfil.corPrincipal;

  return (
    <section
      ref={hostRef}
      aria-label="Notebook Futurístico EM Agent"
      style={{
        width: '100%',
        maxWidth: modoCompacto ? '420px' : '560px',
        fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
        color: '#f8fafc'
      }}
    >
      <div
        style={{
          background: perfil.gradienteTela,
          border: `1.5px solid ${corPrincipal}99`,
          borderRadius: '20px 20px 8px 8px',
          padding: modoCompacto ? '10px' : '14px',
          boxShadow: `0 18px 40px rgba(2, 6, 23, 0.78), 0 0 28px ${perfil.corBrilho}`,
          transition: 'border-color 0.25s ease, box-shadow 0.25s ease'
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '8px',
            marginBottom: '10px',
            flexWrap: 'wrap'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span
              style={{
                width: '9px',
                height: '9px',
                borderRadius: '50%',
                backgroundColor: corPrincipal,
                boxShadow: `0 0 10px ${corPrincipal}`
              }}
            />
            <span
              style={{
                fontSize: '11px',
                fontWeight: 800,
                letterSpacing: '0.06em',
                color: corPrincipal
              }}
            >
              {perfil.codinome}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '5px', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => trocarRobo('Robotoc')}
              style={{
                padding: '4px 10px',
                borderRadius: '999px',
                border: `1px solid ${roboAtivo === 'Robotoc' ? '#00f0ff' : '#334155'}`,
                backgroundColor: roboAtivo === 'Robotoc' ? '#0369a1' : 'rgba(15, 23, 42, 0.85)',
                color: '#ffffff',
                fontSize: '11px',
                fontWeight: 700,
                cursor: 'pointer'
              }}
            >
              Robotoc
            </button>

            <button
              type="button"
              onClick={() => trocarRobo('Vegatocnyx')}
              style={{
                padding: '4px 10px',
                borderRadius: '999px',
                border: `1px solid ${roboAtivo === 'Vegatocnyx' ? '#ec4899' : '#334155'}`,
                backgroundColor: roboAtivo === 'Vegatocnyx' ? '#9d174d' : 'rgba(15, 23, 42, 0.85)',
                color: '#ffffff',
                fontSize: '11px',
                fontWeight: 700,
                cursor: 'pointer'
              }}
            >
              Vegatocnyx
            </button>

            <button
              type="button"
              onClick={() => setSincroniaDupla((prev) => !prev)}
              style={{
                padding: '4px 8px',
                borderRadius: '999px',
                border: `1px solid ${sincroniaDupla ? '#c084fc' : '#334155'}`,
                backgroundColor: sincroniaDupla ? 'rgba(126, 34, 206, 0.45)' : 'rgba(15, 23, 42, 0.85)',
                color: sincroniaDupla ? '#f3e8ff' : '#94a3b8',
                fontSize: '10px',
                fontWeight: 800,
                cursor: 'pointer'
              }}
            >
              {sincroniaDupla ? 'Duo ON' : 'Duo'}
            </button>
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: modoCompacto ? '9px' : '12px',
            borderRadius: '14px',
            backgroundColor: 'rgba(15, 23, 42, 0.72)',
            border: '1px solid rgba(148, 163, 184, 0.16)',
            marginBottom: '10px'
          }}
        >
          <MiniMascoteSVG robo={roboAtivo} estado={estadoRobo} sincroniaDupla={sincroniaDupla} />

          <div style={{ flex: 1, minWidth: 0 }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '6px',
                marginBottom: '3px',
                flexWrap: 'wrap'
              }}
            >
              <strong style={{ fontSize: '13px', color: '#f8fafc' }}>{perfil.nome}</strong>
              <span
                style={{
                  fontSize: '10px',
                  fontWeight: 800,
                  padding: '2px 8px',
                  borderRadius: '999px',
                  backgroundColor: `${corPrincipal}22`,
                  color: corPrincipal
                }}
              >
                {estadoRobo === 'pensando'
                  ? 'RESPONDENDO'
                  : estadoRobo === 'arquivo'
                  ? 'LENDO ARQUIVO'
                  : `ATIVO • ${latenciaMs}ms`}
              </span>
            </div>

            {!modoCompacto && (
              <div style={{ fontSize: '10.5px', color: '#94a3b8', marginBottom: '5px' }}>
                {perfil.especialidade}
              </div>
            )}

            <p style={{ margin: 0, fontSize: '12px', lineHeight: 1.42, color: '#e2e8f0', wordBreak: 'break-word' }}>
              {falaAtual}
            </p>
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '6px',
            marginBottom: '10px',
            flexWrap: 'wrap'
          }}
        >
          <div style={{ display: 'flex', gap: '4px' }}>
            {(
              [
                { id: 'console', label: 'Console' },
                { id: 'log', label: `Log (${logsOrdenados.length})` },
                { id: 'tunagem', label: 'Tunagem' }
              ] as const
            ).map((aba) => {
              const ativa = abaAtiva === aba.id;
              return (
                <button
                  key={aba.id}
                  type="button"
                  onClick={() => setAbaAtiva(aba.id)}
                  style={{
                    padding: '4px 10px',
                    borderRadius: '8px',
                    border: ativa ? `1px solid ${corPrincipal}` : '1px solid #1e293b',
                    backgroundColor: ativa ? `${corPrincipal}24` : 'rgba(2, 6, 23, 0.65)',
                    color: ativa ? '#ffffff' : '#94a3b8',
                    fontSize: '11px',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  {aba.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setModoCompacto((prev) => !prev)}
            style={{
              padding: '4px 8px',
              borderRadius: '8px',
              border: '1px solid #1e293b',
              backgroundColor: 'rgba(2, 6, 23, 0.65)',
              color: '#94a3b8',
              fontSize: '10px',
              fontWeight: 700,
              cursor: 'pointer'
            }}
          >
            {modoCompacto ? 'Expandir' : 'Compacto'}
          </button>
        </div>

        {abaAtiva === 'console' && (
          <form
            onSubmit={handleEnviarInterno}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              backgroundColor: 'rgba(2, 6, 23, 0.85)',
              border: '1px solid rgba(148, 163, 184, 0.22)',
              borderRadius: '12px',
              padding: '6px 8px'
            }}
          >
            <input ref={fileInputRef} type="file" onChange={handleArquivoInterno} style={{ display: 'none' }} />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              style={{
                padding: '6px 9px',
                borderRadius: '8px',
                border: '1px solid #334155',
                backgroundColor: '#0f172a',
                color: '#e2e8f0',
                fontSize: '11px',
                fontWeight: 700,
                cursor: 'pointer',
                flexShrink: 0
              }}
            >
              + Arquivo
            </button>

            <input
              type="text"
              value={inputRapido}
              onChange={(e) => setInputRapido(e.target.value)}
              placeholder={`Perguntar ao ${perfil.nome}...`}
              style={{
                flex: 1,
                minWidth: 0,
                background: 'transparent',
                border: 'none',
                outline: 'none',
                color: '#f8fafc',
                fontSize: '12px',
                padding: '4px 6px'
              }}
            />

            <button
              type="submit"
              style={{
                padding: '6px 12px',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: corPrincipal,
                color: '#020617',
                fontSize: '11px',
                fontWeight: 800,
                cursor: 'pointer',
                flexShrink: 0
              }}
            >
              Enviar
            </button>
          </form>
        )}

        {abaAtiva === 'log' && (
          <div
            style={{
              maxHeight: '148px',
              overflowY: 'auto',
              display: 'flex',
              flexDirection: 'column',
              gap: '6px',
              padding: '8px',
              borderRadius: '12px',
              backgroundColor: 'rgba(2, 6, 23, 0.85)',
              border: '1px solid rgba(148, 163, 184, 0.18)'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '10px', fontWeight: 700, color: '#94a3b8' }}>HISTÓRICO DE INTERAÇÕES</span>
              <button
                type="button"
                onClick={() => setLogs([])}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#94a3b8',
                  fontSize: '10px',
                  cursor: 'pointer',
                  textDecoration: 'underline'
                }}
              >
                Limpar
              </button>
            </div>

            {logsOrdenados.length === 0 ? (
              <div style={{ fontSize: '11px', color: '#64748b', padding: '6px 0' }}>
                Nenhuma interação registrada ainda.
              </div>
            ) : (
              logsOrdenados.map((item) => (
                <div
                  key={item.id}
                  style={{
                    padding: '6px 8px',
                    borderRadius: '8px',
                    backgroundColor: 'rgba(15, 23, 42, 0.8)',
                    borderLeft: `2.5px solid ${item.robo === 'Vegatocnyx' ? '#ec4899' : '#00f0ff'}`
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: '10px',
                      color: '#94a3b8',
                      marginBottom: '2px'
                    }}
                  >
                    <strong>
                      {item.robo} • {item.tipo.toUpperCase()}
                    </strong>
                    <span>{item.horario}</span>
                  </div>
                  <div style={{ fontSize: '11px', color: '#f1f5f9', fontWeight: 600 }}>{item.titulo}</div>
                  {item.detalhe && <div style={{ fontSize: '10px', color: '#94a3b8' }}>{item.detalhe}</div>}
                </div>
              ))
            )}
          </div>
        )}

        {abaAtiva === 'tunagem' && (
          <div
            style={{
              padding: '10px',
              borderRadius: '12px',
              backgroundColor: 'rgba(2, 6, 23, 0.85)',
              border: '1px solid rgba(148, 163, 184, 0.18)',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px'
            }}
          >
            <div style={{ fontSize: '10.5px', fontWeight: 700, color: '#cbd5e1' }}>ESTILO DE RESPOSTA</div>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {ESTILOS_RESPOSTA.map((estilo) => {
                const selecionado = estiloResposta === estilo;
                return (
                  <button
                    key={estilo}
                    type="button"
                    onClick={() => setEstiloResposta(estilo)}
                    style={{
                      padding: '5px 10px',
                      borderRadius: '8px',
                      border: selecionado ? `1px solid ${corPrincipal}` : '1px solid #334155',
                      backgroundColor: selecionado ? `${corPrincipal}26` : '#0f172a',
                      color: selecionado ? '#ffffff' : '#94a3b8',
                      fontSize: '11px',
                      fontWeight: 700,
                      cursor: 'pointer'
                    }}
                  >
                    {estilo}
                  </button>
                );
              })}
            </div>

            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: '11px',
                color: '#cbd5e1',
                cursor: 'pointer',
                marginTop: '2px'
              }}
            >
              <input
                type="checkbox"
                checked={autoEscutaPagina}
                onChange={(e) => setAutoEscutaPagina(e.target.checked)}
              />
              Reagir automaticamente a perguntas e arquivos na tela
            </label>
          </div>
        )}
      </div>

      <div
        style={{
          height: '13px',
          width: '104%',
          marginLeft: '-2%',
          background: 'linear-gradient(90deg, #1e293b 0%, #475569 50%, #1e293b 100%)',
          borderRadius: '0 0 16px 16px',
          border: '1px solid rgba(148, 163, 184, 0.28)',
          boxShadow: '0 10px 22px rgba(0, 0, 0, 0.55)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}
      >
        <div
          style={{
            width: '56px',
            height: '3px',
            borderRadius: '999px',
            backgroundColor: 'rgba(15, 23, 42, 0.75)'
          }}
        />
      </div>
    </section>
  );
}