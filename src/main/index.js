import { app, shell, BrowserWindow, ipcMain, Menu } from 'electron'
import electron from 'electron'
import { join } from 'path'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import icon from '../../resource/icon.png'
import os from "os"
import fs from "fs"
import url from "url"
import path from "path"

const hostsFilePath = path.join(os.homedir(), 'hosts.bukutamu.file');
const urlApiDefault = "https://bukutamu.smkn2-singosari.sch.id/";

function createWindow() {
  // Create the browser window.
  const mainWindow = new BrowserWindow({
    width: 900,
    height: 670,
    show: false,
    autoHideMenuBar: true, // Development View
    ...(process.platform === 'linux' ? { icon } : {}),
    webPreferences: {
      preload: join(__dirname, '../preload/index.mjs'),
      sandbox: false,
      webSecurity: true,
      nodeIntegration: false,
      contextIsolation: true
    }
  })

  mainWindow.on('ready-to-show', () => {
    mainWindow.show()
  })

  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  // HMR for renderer base on electron-vite cli.
  // Load the remote URL for development or the local html file for production.
  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }
}
function createContextMenu() {
  const template = [
    {
      label: "Copy",
      click: () => {
        const focusedWindow = electron.BrowserWindow.getFocusedWindow();
        if (focusedWindow) {
          focusedWindow.webContents.copy();
        }
      }
    },
    {
      label: "Paste",
      click: () => {
        const focusedWindow = electron.BrowserWindow.getFocusedWindow();
        if (focusedWindow) {
          focusedWindow.webContents.paste();
        }
      }
    },
    { type: 'separator' },
    {
      label: "Change File Host",
      click: () => {
        electron.shell.openPath(hostsFilePath).catch(err => {
          console.error("Failed to open hosts file:", err);
          electron.dialog.showErrorBox(
            "Error",
            `Tidak dapat membuka file host ${hostsFilePath}, silahkan cek ada atau tidaknya file tersebut`
          );
          electron.shell.openPath(path.parse(hostsFilePath).dir)
        });
      }
    }
  ];
  return Menu.buildFromTemplate(template);
}
app.whenReady().then(() => {
  // Set app user model id for windows
  electronApp.setAppUserModelId('com.smkn2singosari.bukutamu.dekstopapp')
  electron.protocol.handle('app', (request) => {
    const filePath = path.join(electron.app.getAppPath(), 'public', new URL(request.url).pathname);
    console.log(`Serving file from: ${filePath}`); // Untuk debugging
    return electron.net.fetch(url.pathToFileURL(filePath).toString());
  })

  // Default open or close DevTools by F12 in development
  // and ignore CommandOrControl + R in production.
  // see https://github.com/alex8088/electron-toolkit/tree/master/packages/utils
  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window)
  })

  // IPC test
  // ipcMain.on('ping', () => console.log('pong'))
  ipcMain.handle("read-host-file", async () => {
    try {
      if (fs.existsSync(hostsFilePath)) {
        const data = await fs.promises.readFile(hostsFilePath, 'utf8');
        return data.trim(); 
      } else {
        await fs.promises.writeFile(hostsFilePath, String(urlApiDefault).trim(), 'utf8');
        return String(urlApiDefault).trim();
      }
    } catch(e) {
      console.error('Failed to read or create hosts file:', e)
      return null;
    }
  })
  ipcMain.on('open-host-file', () => {
    shell.openPath(hostsFilePath).catch(err => {
      console.error('Failed to open hosts file:', err);
      electron.dialog.showErrorBox('Error', `Could not open ${hostsFilePath}. Please check if you have an application associated with '.file' extension.`);
    });
  });
  ipcMain.on("file-media", (paths = "/") => {
    const filePath = path.join(electron.app.getAppPath(), 'public', paths)
    return filePath
  });
  ipcMain.on("show-context-menu", (event) => {
    const menu = createContextMenu();
    menu.popup({ window: electron.BrowserWindow.fromWebContents(event.sender) });
  });
  createWindow()

  app.on('activate', function () {
    // On macOS it's common to re-create a window in the app when the
    // dock icon is clicked and there are no other windows open.
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

// Quit when all windows are closed, except on macOS. There, it's common
// for applications and their menu bar to stay active until the user quits
// explicitly with Cmd + Q.
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})
