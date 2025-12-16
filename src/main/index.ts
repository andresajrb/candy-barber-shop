import { app, shell, BrowserWindow, ipcMain } from 'electron'
import { join } from 'path'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import icon from '../../resources/icon.ico?asset'
import { createBarber, getBarbers, updateBarber } from './services/barberService'
import { createService, getServices, updateService } from './services/serviceService'
import {
  createTransaction,
  getTransactions,
  updateTransactionStatus
} from './services/transactionService'
import { createExpense, getExpenses } from './services/expenseService'

function createWindow(): void {
  // Create the browser window.
  const mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 900,
    minHeight: 670,
    show: false,
    title: 'Candy Barber Shop',
    autoHideMenuBar: true,
    icon,
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false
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

// API HANDLERS

ipcMain.handle('get-barbers', async () => {
  return await getBarbers()
})

ipcMain.handle('create-barber', async (_, { name, commission }) => {
  return await createBarber(name, commission)
})

ipcMain.handle('update-barber', async (_, { id, data }) => {
  return await updateBarber(id, data)
})

ipcMain.handle('get-services', async () => {
  return await getServices()
})

ipcMain.handle('create-service', async (_, { name, price, duration }) => {
  return await createService(name, price, duration)
})

ipcMain.handle('update-service', async (_, { id, data }) => {
  return await updateService(id, data)
})

ipcMain.handle('get-transactions', async (_, { startDate, endDate } = {}) => {
  return await getTransactions(startDate, endDate)
})

ipcMain.handle(
  'create-transaction',
  async (_, { barberId, serviceName, amount, paymentMethod, isPaid, notes }) => {
    return await createTransaction(barberId, serviceName, amount, paymentMethod, isPaid, notes)
  }
)

ipcMain.handle('update-transaction-status', async (_, { id, isPaid }) => {
  return await updateTransactionStatus(id, isPaid)
})

ipcMain.handle('get-expenses', async (_, { startDate, endDate } = {}) => {
  return await getExpenses(startDate, endDate)
})

ipcMain.handle('create-expense', async (_, { category, amount, description }) => {
  return await createExpense(category, amount, description)
})

ipcMain.handle('get-app-version', () => app.getVersion())

// This method will be called when Electron has finished
// initialization and is ready to create browser windows.
// Some APIs can only be used after this event occurs.
app.whenReady().then(() => {
  // Set app user model id for windows
  electronApp.setAppUserModelId('com.electron')

  // Default open or close DevTools by F12 in development
  // and ignore CommandOrControl + R in production.
  // see https://github.com/alex8088/electron-toolkit/tree/master/packages/utils
  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window)
  })

  // IPC test
  ipcMain.on('ping', () => console.log('pong'))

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
