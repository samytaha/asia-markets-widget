const { app, BrowserWindow, Menu, Tray, nativeImage } = require('electron');
const path = require('node:path');

const isDev = !app.isPackaged;
const DEV_URL = 'http://localhost:5173';

let mainWindow = null;
let tray = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 490,
    height: 350,
    minWidth: 400,
    minHeight: 260,
    alwaysOnTop: true,
    autoHideMenuBar: true,
    backgroundColor: '#0b0d10',
    title: 'Asia-Pac Markets',
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  // Suppress the default menu bar (no File/Edit/Help on a trader widget).
  Menu.setApplicationMenu(null);

  if (isDev) {
    mainWindow.loadURL(DEV_URL);
  } else {
    mainWindow.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

function buildTray() {
  // Use the default empty image — Electron will fall back to its built-in icon.
  // Replacing this with a real .ico/.png is a quality-of-life polish for v2.
  const icon = nativeImage.createEmpty();
  tray = new Tray(icon);
  const menu = Menu.buildFromTemplate([
    {
      label: 'Show widget',
      click: () => {
        if (!mainWindow) createWindow();
        mainWindow?.show();
        mainWindow?.focus();
      },
    },
    {
      label: 'Always on top',
      type: 'checkbox',
      checked: true,
      click: (item) => {
        mainWindow?.setAlwaysOnTop(item.checked);
      },
    },
    { type: 'separator' },
    { label: 'Quit', role: 'quit' },
  ]);
  tray.setToolTip('Asia-Pac Markets');
  tray.setContextMenu(menu);
}

app.whenReady().then(() => {
  createWindow();
  buildTray();
});

app.on('window-all-closed', () => {
  // On Windows/Linux, quit when the widget window is closed.
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});
