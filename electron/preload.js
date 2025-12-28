const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
  getConfig: () => ipcRenderer.invoke('get-config'),
  saveConfig: (config) => ipcRenderer.invoke('save-config', config),
  loginManual: () => ipcRenderer.invoke('login-manual'),
  loginAuto: (credentials) => ipcRenderer.invoke('login-auto', credentials),
  getSavedEmail: () => ipcRenderer.invoke('get-saved-email'),
  clearCredentials: () => ipcRenderer.invoke('clear-credentials'),
  fetchTeachers: () => ipcRenderer.invoke('fetch-teachers'),
  startRush: (week) => ipcRenderer.invoke('start-rush', week),
  enableAutoSchedule: () => ipcRenderer.invoke('enable-auto-schedule'),
  disableAutoSchedule: () => ipcRenderer.invoke('disable-auto-schedule')
});


