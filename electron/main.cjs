const { app, BrowserWindow, Menu, Tray, nativeImage } = require('electron');
const path = require('node:path');
const fs = require('node:fs');

// Allow the closing-bell sound to play without prior user interaction.
// Must be set before app.whenReady().
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');

const isDev = !app.isPackaged;
const DEV_URL = 'http://localhost:5173';

const STATE_FILE = path.join(app.getPath('userData'), 'window-state.json');

const DEFAULT_BOUNDS = { width: 600, height: 420 };
const MIN_SIZE = { minWidth: 360, minHeight: 280 };

let mainWindow = null;
let tray = null;

function loadWindowState() {
  try {
    const raw = fs.readFileSync(STATE_FILE, 'utf8');
    const s = JSON.parse(raw);
    if (
      typeof s?.width === 'number' &&
      typeof s?.height === 'number' &&
      s.width >= MIN_SIZE.minWidth &&
      s.height >= MIN_SIZE.minHeight
    ) {
      return s;
    }
  } catch {
    /* first launch — no saved state */
  }
  return null;
}

function saveWindowState(win) {
  if (!win || win.isDestroyed()) return;
  try {
    const bounds = win.getBounds();
    fs.writeFileSync(STATE_FILE, JSON.stringify(bounds));
  } catch {
    /* user-data dir not writable — ignore */
  }
}

function createWindow() {
  const saved = loadWindowState();
  mainWindow = new BrowserWindow({
    width: saved?.width ?? DEFAULT_BOUNDS.width,
    height: saved?.height ?? DEFAULT_BOUNDS.height,
    x: saved?.x,
    y: saved?.y,
    minWidth: MIN_SIZE.minWidth,
    minHeight: MIN_SIZE.minHeight,
    resizable: true,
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

  Menu.setApplicationMenu(null);

  if (isDev) {
    mainWindow.loadURL(DEV_URL);
  } else {
    mainWindow.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
  }

  // Persist size/position so the trader's preferred footprint survives restarts.
  // Throttle via a debounce so resize-storms don't hammer disk.
  let saveTimer;
  const queueSave = () => {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => saveWindowState(mainWindow), 400);
  };
  mainWindow.on('resize', queueSave);
  mainWindow.on('move', queueSave);
  mainWindow.on('close', () => saveWindowState(mainWindow));
  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

function buildTray() {
  // Default empty image — Electron falls back to its built-in icon.
  // Replacing with a real .ico is a v2 polish item.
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
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});
