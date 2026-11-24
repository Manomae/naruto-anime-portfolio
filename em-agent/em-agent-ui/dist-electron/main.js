import { app, BrowserWindow, ipcMain, dialog } from 'electron';
import path from 'path';
import fs from 'fs/promises';
import { fileURLToPath } from 'url';
import { runEMAgent } from '../../dist/engine.js';
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
let mainWindow = null;
let currentWorkspace = process.cwd();
function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1280,
        height: 800,
        title: 'EM Agent Desktop',
        backgroundColor: '#0f172a',
        webPreferences: {
            preload: path.join(__dirname, 'preload.cjs'),
            nodeIntegration: false,
            contextIsolation: true,
        },
    });
    const devUrl = process.env.VITE_DEV_SERVER_URL || 'http://localhost:5173';
    mainWindow.loadURL(devUrl).catch(() => {
        setTimeout(() => {
            mainWindow?.loadURL(devUrl);
        }, 1000);
    });
}
// IPC Handlers
ipcMain.handle('select-workspace', async () => {
    const result = await dialog.showOpenDialog({
        properties: ['openDirectory'],
    });
    if (!result.canceled && result.filePaths.length > 0) {
        currentWorkspace = result.filePaths[0];
    }
    return currentWorkspace;
});
ipcMain.handle('get-workspace', () => currentWorkspace);
ipcMain.handle('list-files', async (_, dirPath) => {
    const targetDir = dirPath || currentWorkspace;
    try {
        const entries = await fs.readdir(targetDir, { withFileTypes: true });
        return entries
            .filter((entry) => entry.name !== 'node_modules' && entry.name !== '.git')
            .map((entry) => ({
            name: entry.name,
            isDirectory: entry.isDirectory(),
        }))
            .sort((a, b) => Number(b.isDirectory) - Number(a.isDirectory) || a.name.localeCompare(b.name));
    }
    catch (error) {
        console.error('[IPC list-files] erro:', error);
        return [];
    }
});
ipcMain.handle('read-file', async (_, targetFilePath) => {
    try {
        const resolvedPath = path.resolve(targetFilePath);
        const stat = await fs.stat(resolvedPath);
        if (!stat.isFile()) {
            throw new Error('O item selecionado não é um arquivo.');
        }
        const maxBytes = 1024 * 1024;
        if (stat.size > maxBytes) {
            return {
                name: path.basename(resolvedPath),
                path: resolvedPath,
                content: `⚠️ Arquivo muito grande (${Math.round(stat.size / 1024)} KB) para pré-visualização rápida na interface (limite: 1024 KB).`,
                truncated: true,
            };
        }
        const content = await fs.readFile(resolvedPath, 'utf-8');
        return {
            name: path.basename(resolvedPath),
            path: resolvedPath,
            content,
            truncated: false,
        };
    }
    catch (error) {
        console.error('[IPC read-file] erro:', error);
        throw new Error(error?.message || 'Não foi possível ler o arquivo.');
    }
});
ipcMain.handle('write-file', async (_, { filePath, content }) => {
    try {
        if (!filePath || typeof content !== 'string') {
            throw new Error('Caminho ou conteúdo do arquivo inválido.');
        }
        const resolvedPath = path.resolve(filePath);
        await fs.writeFile(resolvedPath, content, 'utf-8');
        return {
            ok: true,
            path: resolvedPath,
        };
    }
    catch (error) {
        console.error('[IPC write-file] erro:', error);
        throw new Error(error?.message || 'Não foi possível salvar o arquivo.');
    }
});
ipcMain.handle('run-task', async (_, { task, provider, model }) => {
    console.log('[IPC run-task] iniciando:', { task, provider, model, currentWorkspace });
    try {
        const result = await runEMAgent({
            task,
            workspaceDir: currentWorkspace,
            provider,
            modelName: model,
        });
        console.log('[IPC run-task] concluído');
        return typeof result === 'string' && result.trim()
            ? result
            : `Tarefa "${task}" executada com sucesso!`;
    }
    catch (error) {
        console.error('[IPC run-task] erro:', error);
        throw new Error(error?.message || 'Erro desconhecido ao executar tarefa.');
    }
});
app.whenReady().then(createWindow);
app.on('window-all-closed', () => {
    if (process.platform !== 'darwin')
        app.quit();
});
