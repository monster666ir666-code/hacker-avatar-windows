'use strict';

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('hackerAvatar', {
  getSettings: () => ipcRenderer.invoke('settings:get'),
  updateSettings: (patch) => ipcRenderer.invoke('settings:update', patch),
  showContextMenu: () => ipcRenderer.send('menu:show'),
  moveBy: (dx, dy) => ipcRenderer.send('window:move-by', { dx, dy }),
  savePosition: () => ipcRenderer.send('window:save-position'),
  setExpanded: (expanded) => ipcRenderer.send('window:set-expanded', Boolean(expanded)),
  chooseAvatar: () => ipcRenderer.invoke('avatar:choose'),
  saveDroppedAvatar: (dataUrl) => ipcRenderer.invoke('avatar:save-dropped', dataUrl),
  setAiKey: (key) => ipcRenderer.invoke('ai:set-key', key),
  chat: (messages) => ipcRenderer.invoke('ai:chat', messages),
  hide: () => ipcRenderer.send('window:hide'),
  onSettings: (callback) => {
    const listener = (_event, settings) => callback(settings);
    ipcRenderer.on('settings:changed', listener);
    return () => ipcRenderer.removeListener('settings:changed', listener);
  },
  onSpeak: (callback) => {
    const listener = () => callback();
    ipcRenderer.on('avatar:speak', listener);
    return () => ipcRenderer.removeListener('avatar:speak', listener);
  },
  onOpenPanel: (callback) => {
    const listener = (_event, tab) => callback(tab);
    ipcRenderer.on('panel:open', listener);
    return () => ipcRenderer.removeListener('panel:open', listener);
  }
});
