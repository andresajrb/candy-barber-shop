import { ElectronAPI } from '@electron-toolkit/preload'

// Define basic types here to avoid importing from distant files for now
interface Barber {
  id: number
  name: string
  commissionPercentage: number
  active: boolean
}

interface Service {
  id: number
  name: string
  basePrice: number
  durationMinutes: number | null
  active: boolean
}

interface Transaction {
  id: number
  date: string
  barberId: number | null
  serviceName: string
  amountCharged: number
  paymentMethod: string
  commissionAmount: number
  isPaid: boolean
  notes: string | null
  barberName?: string | null
}

interface Expense {
  id: number
  date: string
  category: string
  description: string | null
  amount: number
}

declare global {
  interface Window {
    electron: ElectronAPI
    api: {
      getAppVersion: () => Promise<string>

      getBarbers: () => Promise<Barber[]>
      createBarber: (barber: { name: string; commission: number }) => Promise<Barber[]>
      updateBarber: (id: number, data: Partial<Barber>) => Promise<void>

      getServices: () => Promise<Service[]>
      createService: (service: {
        name: string
        price: number
        duration: number
      }) => Promise<Service[]>
      updateService: (id: number, data: Partial<Service>) => Promise<void>

      getTransactions: (startDate?: string, endDate?: string) => Promise<Transaction[]>
      createTransaction: (data: {
        barberId: number
        serviceName: string
        amount: number
        paymentMethod: string
        isPaid: boolean
        notes: string
      }) => Promise<void>
      updateTransactionStatus: (id: number, isPaid: boolean) => Promise<void>

      getExpenses: (startDate?: string, endDate?: string) => Promise<Expense[]>
      createExpense: (data: {
        category: string
        amount: number
        description: string
      }) => Promise<void>
    }
  }
}
