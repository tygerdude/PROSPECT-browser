const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('desk', {
  autosave: (json, tag) => ipcRenderer.send('autosave', json, tag || '')
});
