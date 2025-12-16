import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'

const api = {
  getAppVersion: (): Promise<string> => ipcRenderer.invoke('get-app-version'),

  getBarbers: (): Promise<unknown> => ipcRenderer.invoke('get-barbers'),
  createBarber: (data: unknown): Promise<unknown> => ipcRenderer.invoke('create-barber', data),
  updateBarber: (id: number, data: unknown): Promise<unknown> => ipcRenderer.invoke('update-barber', { id, data }),

  getServices: (): Promise<unknown> => ipcRenderer.invoke('get-services'),
  createService: (data: unknown): Promise<unknown> => ipcRenderer.invoke('create-service', data),
  updateService: (id: number, data: unknown): Promise<unknown> => ipcRenderer.invoke('update-service', { id, data }),

  getTransactions: (startDate?: string, endDate?: string): Promise<unknown> => ipcRenderer.invoke('get-transactions', { startDate, endDate }),
  createTransaction: (data: unknown): Promise<unknown> => ipcRenderer.invoke('create-transaction', data),
  updateTransactionStatus: (id: number, isPaid: boolean): Promise<unknown> => ipcRenderer.invoke('update-transaction-status', { id, isPaid }),

  getExpenses: (startDate?: string, endDate?: string): Promise<unknown> => ipcRenderer.invoke('get-expenses', { startDate, endDate }),
  createExpense: (data: unknown): Promise<unknown> => ipcRenderer.invoke('create-expense', data)
}

if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI)
    contextBridge.exposeInMainWorld('api', api)
  } catch (error) {
    console.error(error)
  }
} else {
  // @ts-ignore (define in dts)
  window.electron = electronAPI
  // @ts-ignore (define in dts)
  window.api = api
}
