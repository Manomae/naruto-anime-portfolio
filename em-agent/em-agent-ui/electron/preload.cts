import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('emAgentAPI', {
  selectWorkspace: () => ipcRenderer.invoke('select-workspace'),
  getWorkspace: () => ipcRenderer.invoke('get-workspace'),
  listFiles: (dirPath?: string) => ipcRenderer.invoke('list-files', dirPath),
  readFile: (filePath: string) => ipcRenderer.invoke('read-file', filePath),
  writeFile: (filePath: string, content: string) =>
    ipcRenderer.invoke('write-file', { filePath, content }),
  runTask: (task: string, provider: string, model: string) =>
    ipcRenderer.invoke('run-task', { task, provider, model }),
});