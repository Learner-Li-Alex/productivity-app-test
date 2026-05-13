const { app, BrowserWindow, ipcMain } = require('electron')
const path = require('path')
const Store = require('electron-store')

const store = new Store()
const isDev = process.env.NODE_ENV === 'development'

function createWindow() {
  const win = new BrowserWindow({
    width: 900,
    height: 680,
    minWidth: 800,
    minHeight: 600,
    frame: false,
    titleBarStyle: 'hidden',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.cjs'),
    },
    backgroundColor: '#0f0f13',
  })

  if (isDev) {
    win.loadURL('http://localhost:5173')
  } else {
    win.loadFile(path.join(__dirname, '../dist/index.html'))
  }
}

function pruneOldKeys(days = 90) {
  const cutoff = new Date()
  cutoff.setDate(cutoff.getDate() - days)
  const cutoffStr = cutoff.toISOString().slice(0, 10)
  for (const key of Object.keys(store.store)) {
    const m = key.match(/^(?:tasks|pomodoro|log)-(\d{4}-\d{2}-\d{2})$/)
    if (m && m[1] < cutoffStr) store.delete(key)
  }
}

app.whenReady().then(() => { pruneOldKeys(); createWindow() })

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})

// IPC: store operations
ipcMain.handle('store-get', (_, key) => store.get(key))
ipcMain.handle('store-set', (_, key, value) => store.set(key, value))

// IPC: window controls
ipcMain.on('window-minimize', (e) => BrowserWindow.fromWebContents(e.sender).minimize())
ipcMain.on('window-close', (e) => BrowserWindow.fromWebContents(e.sender).close())
