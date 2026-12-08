'use strict';

const path = require('node:path');
const fs = require('node:fs');
const os = require('node:os');
const { app, BrowserWindow, dialog } = require('electron');

let mainWindow = null;

// Main-process exceptions are otherwise invisible in the portable build: log
// the full stack to the temp folder instead of only showing a generic dialog.
function logCrash(kind, error) {
  const message = `${new Date().toISOString()} ${kind}: ${error && error.stack ? error.stack : String(error)}\n`;
  try {
    fs.appendFileSync(path.join(os.tmpdir(), 'last-line-crash.log'), message);
  } catch {
    // Nothing more we can do if logging fails.
  }
  dialog.showErrorBox('Last Line error', message);
}

process.on('uncaughtException', (error) => logCrash('uncaughtException', error));
process.on('unhandledRejection', (reason) => logCrash('unhandledRejection', reason));

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1180,
    height: 900,
    minWidth: 360,
    minHeight: 680,
    show: false,
    backgroundColor: '#080d0a',
    title: 'Last Line',
    icon: path.join(__dirname, 'icon.png'),
    autoHideMenuBar: true,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  mainWindow.once('ready-to-show', () => mainWindow.show());
  mainWindow.on('closed', () => { mainWindow = null; });
  mainWindow.loadFile(path.join(__dirname, 'index.html'));
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => app.quit());
