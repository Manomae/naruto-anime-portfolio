import React, { useState, useEffect, useCallback } from 'react';
import NotebookMascoteAgente, { type EventoAgenteMascote } from './components/NotebookMascoteAgente';

interface Message {
  sender: 'user' | 'agent' | 'system';
  text: string;
}

interface WorkspaceEntry {
  name: string;
  isDirectory: boolean;
}

interface PreviewFile {
  name: string;
  path: string;
  content: string;
  truncated?: boolean;
}

function joinWindowsOrPosixPath(basePath: string, childName: string): string {
  const separator = basePath.includes('\\') ? '\\' : '/';
  const cleanBase = basePath.replace(/[\\/]+$/, '');
  return `${cleanBase}${separator}${childName}`;
}

function getParentPath(targetPath: string): string | null {
  const clean = targetPath.replace(/[\\/]+$/, '');
  if (/^[a-zA-Z]:$/.test(clean) || clean === '') {
    return null;
  }
  const lastSep = Math.max(clean.lastIndexOf('\\'), clean.lastIndexOf('/'));
  if (lastSep === -1) return null;
  const parent = clean.slice(0, lastSep);
  if (/^[a-zA-Z]:$/.test(parent)) {
    return `${parent}\\`;
  }
  return parent || '/';
}

export default function App() {
  const [workspace, setWorkspace] = useState<string>('Carregando...');
  const [browsedDir, setBrowsedDir] = useState<string>('Carregando...');
  const [entries, setEntries] = useState<WorkspaceEntry[]>([]);
  const [loadingFiles, setLoadingFiles] = useState<boolean>(true);
  const [messages, setMessages] = useState<Message[]>([
    { sender: 'system', text: '🤖 EM Agent Desktop inicializado e pronto para executar tarefas locais.' }
  ]);
  const [inputTask, setInputTask] = useState('');
  const [provider, setProvider] = useState<'cloud' | 'local'>('cloud');
  const [model, setModel] = useState('gemini-2.5-flash');
  const [loading, setLoading] = useState(false);
  const [eventoMascote, setEventoMascote] = useState<EventoAgenteMascote | null>(null);

  const [selectedFile, setSelectedFile] = useState<PreviewFile | null>(null);
  const [loadingFile, setLoadingFile] = useState<boolean>(false);
  const [draftContent, setDraftContent] = useState<string>('');
  const [originalContent, setOriginalContent] = useState<string>('');
  const [savingFile, setSavingFile] = useState<boolean>(false);

  const refreshFiles = useCallback(async (targetPath?: string) => {
    const api = (window as any).emAgentAPI;
    if (!api?.listFiles) return;
    setLoadingFiles(true);
    try {
      const items = await api.listFiles(targetPath);
      setEntries(items || []);
    } catch (err) {
      console.error('Erro ao listar arquivos:', err);
      setEntries([]);
    } finally {
      setLoadingFiles(false);
    }
  }, []);

  useEffect(() => {
    const api = (window as any).emAgentAPI;
    if (!api) {
      setWorkspace('Erro: preload não carregado');
      setBrowsedDir('Erro: preload não carregado');
      setLoadingFiles(false);
      setMessages(prev => [
        ...prev,
        { sender: 'system', text: '❌ Falha na ponte Electron (window.emAgentAPI indisponível). Verifique dist-electron/preload.cjs.' }
      ]);
      return;
    }

    api.getWorkspace()
      .then((dirPath: string) => {
        setWorkspace(dirPath);
        setBrowsedDir(dirPath);
        return refreshFiles(dirPath);
      })
      .catch((err: any) => {
        setWorkspace('Erro ao obter pasta');
        setBrowsedDir('Erro ao obter pasta');
        setLoadingFiles(false);
        setMessages(prev => [...prev, { sender: 'system', text: `❌ Erro ao carregar pasta: ${err.message}` }]);
      });
  }, [refreshFiles]);

  const handleSelectWorkspace = async () => {
    const api = (window as any).emAgentAPI;
    if (!api) return;
    try {
      const selected = await api.selectWorkspace();
      if (selected) {
        setWorkspace(selected);
        setBrowsedDir(selected);
        await refreshFiles(selected);
      }
    } catch (err: any) {
      setMessages(prev => [...prev, { sender: 'system', text: `❌ Erro ao selecionar pasta: ${err.message}` }]);
    }
  };

  const handleOpenFolder = async (folderName: string) => {
    const nextDir = joinWindowsOrPosixPath(browsedDir, folderName);
    setBrowsedDir(nextDir);
    await refreshFiles(nextDir);
  };

  const handleGoBack = async () => {
    if (browsedDir === workspace) return;
    const parent = getParentPath(browsedDir);
    if (!parent) return;
    setBrowsedDir(parent);
    await refreshFiles(parent);
  };

  const handleOpenFile = async (fileName: string) => {
    const api = (window as any).emAgentAPI;
    if (!api?.readFile) return;

    const fullFilePath = joinWindowsOrPosixPath(browsedDir, fileName);
    setLoadingFile(true);
    try {
      const fileData: PreviewFile = await api.readFile(fullFilePath);
      setSelectedFile(fileData);
      setDraftContent(fileData.content);
      setOriginalContent(fileData.content);
      setEventoMascote({
        tipo: 'arquivo',
        nomeArquivo: fileData.name,
        tamanho: fileData.content?.length || 0,
        hora: Date.now()
      });
    } catch (err: any) {
      setMessages(prev => [
        ...prev,
        { sender: 'system', text: `❌ Erro ao abrir "${fileName}": ${err.message}` }
      ]);
    } finally {
      setLoadingFile(false);
    }
  };

  const hasUnsavedChanges = selectedFile !== null && draftContent !== originalContent;

  const handleSaveFile = async () => {
    if (!selectedFile || savingFile || selectedFile.truncated) return;
    const api = (window as any).emAgentAPI;
    if (!api?.writeFile) return;

    setSavingFile(true);
    try {
      await api.writeFile(selectedFile.path, draftContent);
      setOriginalContent(draftContent);
      setSelectedFile(prev => (prev ? { ...prev, content: draftContent } : null));
      setEventoMascote({
        tipo: 'arquivo',
        nomeArquivo: selectedFile.name,
        tamanho: draftContent.length,
        hora: Date.now()
      });
      setMessages(prev => [
        ...prev,
        { sender: 'system', text: `💾 Arquivo "${selectedFile.name}" salvo com sucesso.` }
      ]);
      await refreshFiles(browsedDir);
    } catch (err: any) {
      setMessages(prev => [
        ...prev,
        { sender: 'system', text: `❌ Erro ao salvar "${selectedFile.name}": ${err.message}` }
      ]);
    } finally {
      setSavingFile(false);
    }
  };

  const handleCloseModal = () => {
    if (hasUnsavedChanges) {
      const confirmDiscard = window.confirm('Existem alterações não salvas. Deseja fechar mesmo assim?');
      if (!confirmDiscard) return;
    }
    setSelectedFile(null);
    setDraftContent('');
    setOriginalContent('');
  };

  const handleSendTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputTask.trim() || loading) return;

    const api = (window as any).emAgentAPI;
    if (!api) {
      setMessages(prev => [...prev, { sender: 'system', text: '❌ API do Electron indisponível.' }]);
      return;
    }

    const taskText = inputTask;
    setInputTask('');
    setMessages(prev => [...prev, { sender: 'user', text: taskText }]);
    setEventoMascote({ tipo: 'pergunta', texto: taskText, hora: Date.now() });
    setLoading(true);

    try {
      setMessages(prev => [...prev, { sender: 'agent', text: `⚙️ Processando tarefa na pasta: ${workspace}...` }]);
      const response = await api.runTask(taskText, provider, model);
      setMessages(prev => [...prev, { sender: 'agent', text: response || 'Tarefa concluída com sucesso!' }]);
      await refreshFiles(browsedDir);
    } catch (err: any) {
      setMessages(prev => [...prev, { sender: 'system', text: `❌ Erro: ${err.message}` }]);
    } finally {
      setLoading(false);
    }
  };

  const canGoBack = browsedDir !== workspace && getParentPath(browsedDir) !== null;

  return (
    <div style={{ display: 'flex', height: '100vh', backgroundColor: '#0f172a', color: '#f8fafc', fontFamily: 'sans-serif' }}>
      {/* Painel Esquerdo: Chat / Controlo */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', borderRight: '1px solid #334155', minWidth: 0 }}>
        {/* Topbar */}
        <div style={{ padding: '12px 20px', borderBottom: '1px solid #334155', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
          <span style={{ fontWeight: 'bold', color: '#38bdf8', whiteSpace: 'nowrap' }}>🤖 EM Agent Desktop</span>
          <button
            type="button"
            onClick={handleSelectWorkspace}
            style={{ padding: '6px 12px', borderRadius: '6px', backgroundColor: '#1e293b', color: '#e2e8f0', border: '1px solid #475569', cursor: 'pointer', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '65%' }}
            title={workspace}
          >
            📍 Pasta: {workspace}
          </button>
        </div>

        {/* Notebook Futurístico com Mascotes Robotoc e Vegatocnyx */}
        <div style={{ padding: '12px 20px 0 20px' }}>
          <NotebookMascoteAgente compacto ultimoEvento={eventoMascote} />
        </div>

        {/* Mensagens do Chat */}
        <div style={{ flex: 1, padding: '16px 20px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {messages.map((m, idx) => (
            <div key={idx} style={{
              alignSelf: m.sender === 'user' ? 'flex-end' : 'flex-start',
              backgroundColor: m.sender === 'user' ? '#0284c7' : m.sender === 'agent' ? '#1e293b' : '#334155',
              padding: '10px 14px',
              borderRadius: '8px',
              maxWidth: '80%',
              whiteSpace: 'pre-wrap'
            }}>
              {m.text}
            </div>
          ))}
        </div>

        {/* Input e Opções */}
        <form onSubmit={handleSendTask} style={{ padding: '16px', borderTop: '1px solid #334155', display: 'flex', gap: '10px' }}>
          <select
            value={provider}
            onChange={e => {
              const val = e.target.value as 'cloud' | 'local';
              setProvider(val);
              setModel(val === 'cloud' ? 'gemini-2.5-flash' : 'llama3.2');
            }}
            style={{ padding: '8px', backgroundColor: '#1e293b', color: '#fff', border: '1px solid #475569', borderRadius: '6px' }}
          >
            <option value="cloud">Nuvem (Gemini)</option>
            <option value="local">Local (Ollama)</option>
          </select>
          <input
            type="text"
            placeholder="Digite a tarefa a executar..."
            value={inputTask}
            onChange={e => setInputTask(e.target.value)}
            style={{ flex: 1, padding: '8px 12px', backgroundColor: '#1e293b', color: '#fff', border: '1px solid #475569', borderRadius: '6px' }}
          />
          <button
            type="submit"
            disabled={loading}
            style={{ padding: '8px 16px', backgroundColor: loading ? '#475569' : '#0284c7', color: '#fff', border: 'none', borderRadius: '6px', cursor: loading ? 'not-allowed' : 'pointer' }}
          >
            {loading ? 'A executar...' : 'Enviar'}
          </button>
        </form>
      </div>

      {/* Painel Direito: Monitorização da Pasta */}
      <div style={{ width: '320px', padding: '20px', backgroundColor: '#0b0f19', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', gap: '6px' }}>
          <h3 style={{ margin: 0, color: '#94a3b8' }}>📂 Explorador</h3>
          <div style={{ display: 'flex', gap: '6px' }}>
            {canGoBack && (
              <button
                type="button"
                onClick={handleGoBack}
                style={{ padding: '4px 8px', fontSize: '12px', backgroundColor: '#1e293b', color: '#38bdf8', border: '1px solid #334155', borderRadius: '4px', cursor: 'pointer' }}
              >
                ⬅ Voltar
              </button>
            )}
            <button
              type="button"
              onClick={() => refreshFiles(browsedDir)}
              style={{ padding: '4px 8px', fontSize: '12px', backgroundColor: '#1e293b', color: '#cbd5e1', border: '1px solid #334155', borderRadius: '4px', cursor: 'pointer' }}
            >
              Atualizar
            </button>
          </div>
        </div>

        <p style={{ fontSize: '12px', color: '#64748b', wordBreak: 'break-all', marginTop: 0, marginBottom: '4px' }}>
          {browsedDir}
        </p>

        {browsedDir !== workspace && (
          <button
            type="button"
            onClick={() => {
              setBrowsedDir(workspace);
              refreshFiles(workspace);
            }}
            style={{ alignSelf: 'flex-start', padding: '2px 6px', fontSize: '11px', background: 'transparent', color: '#94a3b8', border: '1px solid #1e293b', borderRadius: '4px', cursor: 'pointer', marginBottom: '8px' }}
          >
            ↩ Voltar para a pasta de trabalho
          </button>
        )}

        <div style={{ flex: 1, marginTop: '6px', padding: '10px', border: '1px solid #1e293b', borderRadius: '6px', backgroundColor: '#0f172a', overflowY: 'auto' }}>
          {loadingFiles ? (
            <p style={{ fontSize: '13px', color: '#64748b', margin: 0 }}>Carregando arquivos...</p>
          ) : entries.length === 0 ? (
            <p style={{ fontSize: '13px', color: '#64748b', margin: 0 }}>Nenhum arquivo ou pasta encontrado.</p>
          ) : (
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '13px' }}>
              {entries.map((entry) => (
                <li key={entry.name}>
                  {entry.isDirectory ? (
                    <button
                      type="button"
                      onClick={() => handleOpenFolder(entry.name)}
                      style={{
                        width: '100%',
                        textAlign: 'left',
                        background: 'transparent',
                        border: 'none',
                        padding: '4px 6px',
                        borderRadius: '4px',
                        color: '#38bdf8',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px'
                      }}
                      title={`Abrir pasta ${entry.name}`}
                    >
                      <span>📁</span>
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{entry.name}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleOpenFile(entry.name)}
                      disabled={loadingFile}
                      style={{
                        width: '100%',
                        textAlign: 'left',
                        background: 'transparent',
                        border: 'none',
                        padding: '4px 6px',
                        borderRadius: '4px',
                        color: '#e2e8f0',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px'
                      }}
                      title={`Visualizar ${entry.name}`}
                    >
                      <span>📄</span>
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{entry.name}</span>
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Modal de Visualização / Edição de Arquivo */}
      {selectedFile && (
        <div
          onClick={handleCloseModal}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(2, 6, 23, 0.78)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '24px',
            zIndex: 50,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: 'min(920px, 95vw)',
              height: '82vh',
              backgroundColor: '#0f172a',
              border: '1px solid #334155',
              borderRadius: '10px',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                padding: '12px 18px',
                borderBottom: '1px solid #334155',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '12px',
                backgroundColor: '#0b0f19',
              }}
            >
              <div style={{ overflow: 'hidden' }}>
                <div style={{ fontWeight: 'bold', color: '#38bdf8', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span>📄 {selectedFile.name}</span>
                  {hasUnsavedChanges && (
                    <span style={{ fontSize: '11px', color: '#fbbf24', fontWeight: 'normal' }}>
                      ● Não salvo
                    </span>
                  )}
                </div>
                <div style={{ fontSize: '11px', color: '#64748b', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {selectedFile.path}
                </div>
              </div>

              <div style={{ display: 'flex', gap: '8px', flexShrink: 0 }}>
                <button
                  type="button"
                  onClick={handleSaveFile}
                  disabled={savingFile || !hasUnsavedChanges || Boolean(selectedFile.truncated)}
                  style={{
                    padding: '6px 14px',
                    backgroundColor: savingFile || !hasUnsavedChanges || selectedFile.truncated ? '#334155' : '#0284c7',
                    color: '#f8fafc',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: savingFile || !hasUnsavedChanges || selectedFile.truncated ? 'not-allowed' : 'pointer',
                    fontWeight: 'bold',
                  }}
                >
                  {savingFile ? 'Salvando...' : 'Salvar'}
                </button>

                <button
                  type="button"
                  onClick={handleCloseModal}
                  style={{
                    padding: '6px 12px',
                    backgroundColor: '#1e293b',
                    color: '#f8fafc',
                    border: '1px solid #475569',
                    borderRadius: '6px',
                    cursor: 'pointer',
                  }}
                >
                  Fechar
                </button>
              </div>
            </div>

            <textarea
              value={draftContent}
              onChange={(e) => setDraftContent(e.target.value)}
              readOnly={Boolean(selectedFile.truncated)}
              spellCheck={false}
              style={{
                flex: 1,
                width: '100%',
                boxSizing: 'border-box',
                margin: 0,
                padding: '18px',
                resize: 'none',
                border: 'none',
                outline: 'none',
                fontSize: '13px',
                lineHeight: 1.5,
                color: '#e2e8f0',
                backgroundColor: '#020617',
                fontFamily: 'Consolas, Monaco, "Courier New", monospace',
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}