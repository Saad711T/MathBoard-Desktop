const { app, BrowserWindow, session } = require('electron');
const path = require('node:path');
app.setAppUserModelId('studio.mathboard.desktop');
const entry = path.join(__dirname, '../website/index.html');
function openWindow() {
  const win = new BrowserWindow({ width: 1440, height: 960, minWidth: 420, minHeight: 560,
    title: 'MathBoard Studio', backgroundColor: '#f5f6f8', autoHideMenuBar: true,
    webPreferences: { nodeIntegration: false, contextIsolation: true, sandbox: true, webSecurity: true, devTools: !app.isPackaged } });
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.webContents.on('will-navigate', e => e.preventDefault());
  win.loadFile(entry);
}
app.whenReady().then(() => {
  session.defaultSession.setPermissionRequestHandler((_wc, _p, callback) => callback(false));
  session.defaultSession.setPermissionCheckHandler(() => false);
  session.defaultSession.webRequest.onBeforeRequest({ urls: ['http://*/*', 'https://*/*', 'ws://*/*', 'wss://*/*'] }, (_details, callback) => callback({ cancel: true }));
  openWindow();
  app.on('activate', () => { if (!BrowserWindow.getAllWindows().length) openWindow(); });
});
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
