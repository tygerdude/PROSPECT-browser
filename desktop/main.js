const { app, BrowserWindow, Menu, shell, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');

const SAVE_DIR = path.join(app.getPath('documents'), 'Prospect Saves');
const BACKUP_DIR = path.join(SAVE_DIR, 'backups');
const KEEP_BACKUPS = 15;          // timestamped backups kept
const BACKUP_EVERY_MS = 10 * 60 * 1000;
let lastBackup = 0;

function ensureDirs() { fs.mkdirSync(BACKUP_DIR, { recursive: true }); }

// Atomic write: write to a temp file, then rename, so a crash never leaves a half-written save.
function writeAtomic(file, data) {
  const tmp = file + '.tmp';
  fs.writeFileSync(tmp, data);
  fs.renameSync(tmp, file);
}

ipcMain.on('autosave', (_ev, json, tag) => {
  try {
    ensureDirs();
    writeAtomic(path.join(SAVE_DIR, 'autosave_latest.json'), json);
    const now = Date.now();
    if (now - lastBackup > BACKUP_EVERY_MS) {
      lastBackup = now;
      const stamp = new Date(now).toISOString().replace(/[:.]/g, '-').slice(0, 19);
      writeAtomic(path.join(BACKUP_DIR, 'autosave_' + stamp + (tag ? '_' + tag : '') + '.json'), json);
      const old = fs.readdirSync(BACKUP_DIR).filter(f => f.endsWith('.json')).sort();
      while (old.length > KEEP_BACKUPS) fs.unlinkSync(path.join(BACKUP_DIR, old.shift()));
    }
  } catch (e) { console.error('autosave failed', e); }
});

function createWindow() {
  const win = new BrowserWindow({
    width: 1280, height: 860, backgroundColor: '#eef1f4', title: 'Prospect',
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false }
  });
  win.loadFile(path.join(__dirname, 'game', 'scouting_desk.html'));
  win.webContents.setWindowOpenHandler(({ url }) => { shell.openExternal(url); return { action: 'deny' }; });
  const menu = Menu.buildFromTemplate([
    { label: 'Game', submenu: [
      { label: 'Open saves folder', click: () => { ensureDirs(); shell.openPath(SAVE_DIR); } },
      { type: 'separator' }, { role: 'quit' } ] },
    { label: 'View', submenu: [ { role: 'reload' }, { role: 'togglefullscreen' }, { role: 'zoomIn' }, { role: 'zoomOut' }, { role: 'resetZoom' } ] }
  ]);
  Menu.setApplicationMenu(menu);
}

app.whenReady().then(() => { ensureDirs(); createWindow(); });
app.on('window-all-closed', () => app.quit());
