import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  CheckCircle2,
  Clock,
  User,
  Calendar,
  Banknote,
  MessageSquare
} from 'lucide-react'

interface Transaction {
  id: number
  date: string
  barberId: number | null
  serviceName: string
  amountCharged: number
  paymentMethod: string
  commissionAmount: number
  barberName?: string | null
  isPaid: boolean
  notes: string | null
}

export function DebtList(): React.JSX.Element {
  const [debts, setDebts] = useState<Transaction[]>([])

  const loadDebts = async (): Promise<void> => {
    const allTransactions = await window.api.getTransactions()

    const pending = allTransactions.filter((t) => !t.isPaid)
    setDebts(pending)
  }

  useEffect(() => {
    loadDebts()
  }, [])

  const handleMarkAsPaid = async (id: number): Promise<void> => {
    if (confirm('¿Confirmar que esta deuda ha sido pagada?')) {
      await window.api.updateTransactionStatus(id, true)
      loadDebts()
    }
  }

  const totalDebt = debts.reduce((acc, t) => acc + t.amountCharged, 0)

  return (
    <div className="space-y-6">
      <Card className="border-orange-200 bg-orange-50">
        <CardHeader className="pb-2">
          <CardTitle className="text-orange-800 flex items-center gap-2">
             <Clock className="h-5 w-5" />
             Total por Cobrar
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-orange-700">
            ${totalDebt.toFixed(2)}
          </div>
          <p className="text-sm text-orange-600 mt-1">
            {debts.length} pagos pendientes
          </p>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {debts.length === 0 ? (
           <div className="col-span-full text-center py-10 text-gray-500">
             <CheckCircle2 className="h-12 w-12 mx-auto mb-2 text-green-500 opacity-50" />
             <p>¡Excelente! No hay deudas pendientes.</p>
           </div>
        ) : (
          debts.map((t) => (
            <Card key={t.id} className="border-l-4 border-l-orange-400 shadow-sm">
              <CardContent className="pt-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="font-bold text-lg">{t.notes || 'Cliente sin nombre'}</h3>
                    <p className="text-sm text-gray-500 flex items-center gap-1 mt-1">
                      <User className="h-3 w-3" /> {t.barberName}
                    </p>
                    <p className="text-sm text-gray-500 flex items-center gap-1">
                      <Calendar className="h-3 w-3" /> {new Date(t.date).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="block text-xl font-bold text-orange-600">
                      ${t.amountCharged}
                    </span>
                    <span className="text-xs text-gray-400 bg-gray-100 px-2 py-1 rounded-full mt-1 inline-block">
                      {t.serviceName}
                    </span>
                  </div>
                </div>

                {t.notes && (
                  <div className="bg-orange-100/50 p-2 rounded text-sm text-orange-800 mb-4 flex gap-2">
                    <MessageSquare className="h-4 w-4 shrink-0 mt-0.5" />
                    <span className="italic">"{t.notes}"</span>
                  </div>
                )}

                <Button
                  className="w-full bg-green-600 hover:bg-green-700 text-white gap-2"
                  onClick={() => handleMarkAsPaid(t.id)}
                >
                  <Banknote className="h-4 w-4" />
                  Marcar como Pagado
                </Button>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}

