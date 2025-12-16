import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { DollarSign, TrendingDown, Users, Wallet } from 'lucide-react'

interface Transaction {
  id: number
  amountCharged: number
  paymentMethod: string
  commissionAmount: number
  isPaid: boolean
  date: string
  serviceName: string
  barberName?: string | null
}

interface Expense {
  id: number
  category: string
  description: string | null
  amount: number
  date: string
}

export function CashReport(): React.JSX.Element {
  const today = new Date().toISOString().split('T')[0]
  const [startDate, setStartDate] = useState<string>(today)
  const [endDate, setEndDate] = useState<string>(today)

  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [expenses, setExpenses] = useState<Expense[]>([])

  const loadReport = async (): Promise<void> => {
    const [tData, eData] = await Promise.all([
      window.api.getTransactions(startDate, endDate),
      window.api.getExpenses(startDate, endDate)
    ])
    setTransactions(tData)
    setExpenses(eData)
  }

  useEffect(() => {
    loadReport()
  }, [])

  const totalIncome = transactions
    .filter(t => t.isPaid)
    .reduce((acc, t) => acc + t.amountCharged, 0)

  const totalCredit = transactions
    .filter(t => !t.isPaid)
    .reduce((acc, t) => acc + t.amountCharged, 0)

  const totalExpenses = expenses.reduce((acc, e) => acc + e.amount, 0)

  const totalCommissions = transactions
    .filter(t => t.isPaid)
    .reduce((acc, t) => acc + t.commissionAmount, 0)

  const grossProfit = totalIncome - totalExpenses

  const netProfit = grossProfit - totalCommissions

  const commissionsByBarber = transactions
    .filter(t => t.isPaid)
    .reduce((acc: Record<string, number>, t) => {
      const name = t.barberName || 'Desconocido'
      acc[name] = (acc[name] || 0) + t.commissionAmount
      return acc
    }, {})

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-wrap items-end gap-4">
            <div className="space-y-2">
              <Label>Desde</Label>
              <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Hasta</Label>
              <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
            </div>
            <Button onClick={loadReport} className="mb-0.5">Generar Reporte</Button>
            {totalCredit > 0 && (
              <div className="ml-auto text-orange-600 text-sm font-medium px-3 py-2 bg-orange-50 rounded-md border border-orange-200">
                Por Cobrar: ${totalCredit.toFixed(2)}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-green-50 border-green-200">
          <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-sm font-medium text-green-600">Ingresos Totales</CardTitle>
            <DollarSign className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-700">${totalIncome.toFixed(2)}</div>
            <p className="text-xs text-green-600 mt-1">Dinero recibido en caja</p>
          </CardContent>
        </Card>

        <Card className="bg-red-50 border-red-200">
          <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-sm font-medium text-red-600">Gastos Operativos</CardTitle>
            <TrendingDown className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-700">-${totalExpenses.toFixed(2)}</div>
            <p className="text-xs text-red-600 mt-1">Insumos, Servicios, etc.</p>
          </CardContent>
        </Card>

        <Card className="bg-orange-50 border-orange-200">
          <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-sm font-medium text-orange-600">Comisiones Barberos</CardTitle>
            <Users className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-700">-${totalCommissions.toFixed(2)}</div>
            <p className="text-xs text-orange-600 mt-1">A pagar a empleados</p>
          </CardContent>
        </Card>

        <Card className={`${netProfit >= 0 ? 'bg-blue-50 border-blue-200' : 'bg-red-100 border-red-200'}`}>
          <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-sm font-medium text-gray-700">Utilidad Neta Dueño</CardTitle>
            <Wallet className="h-4 w-4 text-gray-700" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${netProfit >= 0 ? 'text-blue-700' : 'text-red-700'}`}>
              ${netProfit.toFixed(2)}
            </div>
            <p className="text-xs text-gray-500 mt-1">Ingresos - Gastos - Comisiones</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Pago de Comisiones</CardTitle>
          </CardHeader>
          <CardContent>
             <div className="space-y-4">
               {Object.keys(commissionsByBarber).length === 0 ? (
                  <p className="text-sm text-gray-500">No hay comisiones generadas en este periodo.</p>
               ) : (
                 Object.entries(commissionsByBarber).map(([barber, amount]) => (
                   <div key={barber} className="flex justify-between items-center border-b pb-3 last:border-0">
                      <div className="flex items-center gap-3">
                        <div className="bg-orange-100 p-2 rounded-full">
                          <Users className="h-4 w-4 text-orange-600" />
                        </div>
                        <span className="font-medium">{barber}</span>
                      </div>
                      <div className="text-right">
                        <span className="block font-bold text-orange-700">${amount.toFixed(2)}</span>
                        <span className="text-xs text-gray-400">A pagar</span>
                      </div>
                   </div>
                 ))
               )}
             </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Desglose de Gastos</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2">
              {expenses.length === 0 ? (
                <p className="text-sm text-gray-500">No hay gastos registrados en este periodo.</p>
              ) : (
                expenses.map((ex) => (
                  <div key={ex.id} className="flex justify-between items-center border-b pb-2 last:border-0">
                    <div>
                      <p className="font-medium text-sm">{ex.category}</p>
                      <p className="text-xs text-gray-500">{ex.description || '-'}</p>
                    </div>
                    <span className="font-bold text-red-600 text-sm">-${ex.amount.toFixed(2)}</span>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
