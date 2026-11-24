"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const electron_1 = require("electron");
electron_1.contextBridge.exposeInMainWorld('emAgentAPI', {
    selectWorkspace: () => electron_1.ipcRenderer.invoke('select-workspace'),
    getWorkspace: () => electron_1.ipcRenderer.invoke('get-workspace'),
    listFiles: (dirPath) => electron_1.ipcRenderer.invoke('list-files', dirPath),
    readFile: (filePath) => electron_1.ipcRenderer.invoke('read-file', filePath),
    writeFile: (filePath, content) => electron_1.ipcRenderer.invoke('write-file', { filePath, content }),
    runTask: (task, provider, model) => electron_1.ipcRenderer.invoke('run-task', { task, provider, model }),
});
