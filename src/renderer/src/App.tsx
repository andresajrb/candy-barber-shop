import { BarberList } from '@/components/BarberList'
import { ServiceList } from '@/components/ServiceList'
import { TransactionForm } from '@/components/TransactionForm'
import { ExpenseForm } from '@/components/ExpenseForm'
import { CashReport } from '@/components/CashReport'
import { DebtList } from '@/components/DebtList'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import logoHeader from '@/assets/principal-logo.png'

function App(): React.JSX.Element {
  return (
    <div className="container mx-auto py-6 px-4">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <img
            src={logoHeader}
            alt="Candy Barber Shop"
            className="h-24 w-auto object-contain"
          />
        </div>
        <div className="text-sm text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
          v{window.electron?.process?.versions?.app || '1.0.0'}
        </div>
      </div>

      <Tabs defaultValue="pos" className="w-full max-w-6xl mx-auto">
        <TabsList className="grid w-full grid-cols-6 mb-8 h-12">
          <TabsTrigger value="pos" className="text-lg">
            💰 Punto de Venta
          </TabsTrigger>
          <TabsTrigger value="debts">📝 Deudas</TabsTrigger>
          <TabsTrigger value="expenses">💸 Gastos</TabsTrigger>
          <TabsTrigger value="report">📊 Cierre Caja</TabsTrigger>
          <TabsTrigger value="barbers">👥 Barberos</TabsTrigger>
          <TabsTrigger value="services">✂️ Servicios</TabsTrigger>
        </TabsList>

        <TabsContent value="pos" className="animate-in fade-in-50 duration-300">
          <TransactionForm />
        </TabsContent>

        <TabsContent value="debts" className="animate-in fade-in-50 duration-300">
          <DebtList />
        </TabsContent>

        <TabsContent value="expenses" className="animate-in fade-in-50 duration-300">
          <ExpenseForm />
        </TabsContent>

        <TabsContent value="report" className="animate-in fade-in-50 duration-300">
          <CashReport />
        </TabsContent>

        <TabsContent value="barbers" className="animate-in fade-in-50 duration-300">
          <BarberList />
        </TabsContent>

        <TabsContent value="services" className="animate-in fade-in-50 duration-300">
          <ServiceList />
        </TabsContent>
      </Tabs>
    </div>
  )
}

export default App
