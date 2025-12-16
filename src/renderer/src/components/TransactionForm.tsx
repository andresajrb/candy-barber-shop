import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { Banknote, ClipboardList } from 'lucide-react'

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
  barberName?: string | null
  isPaid: boolean
  notes: string | null
}

export function TransactionForm(): React.JSX.Element {
  const [barbers, setBarbers] = useState<Barber[]>([])
  const [services, setServices] = useState<Service[]>([])
  const [transactions, setTransactions] = useState<Transaction[]>([])

  const [selectedBarber, setSelectedBarber] = useState<string>('')
  const [selectedService, setSelectedService] = useState<string>('')
  const [amount, setAmount] = useState<string>('')
  const [paymentMethod, setPaymentMethod] = useState<string>('Pago movil')
  const [isPaid, setIsPaid] = useState<boolean>(true)
  const [notes, setNotes] = useState<string>('')

  const loadData = async (): Promise<void> => {
    const [bData, sData, tData] = await Promise.all([
      window.api.getBarbers(),
      window.api.getServices(),
      window.api.getTransactions()
    ])
    setBarbers(bData.filter((b) => b.active))
    setServices(sData.filter((s) => s.active))
    setTransactions(tData)
  }

  useEffect(() => {
    loadData()
  }, [])

  useEffect(() => {
    if (selectedService) {
      const service = services.find((s) => s.id.toString() === selectedService)
      if (service) {
        setAmount(service.basePrice.toString())
      }
    }
  }, [selectedService, services])

  const handleSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault()
    if (!selectedBarber || !selectedService || !amount) return

    if (!isPaid && !notes.trim()) {
      alert('Por favor indica el nombre del cliente en las Observaciones para las cuentas por cobrar.')
      return
    }

    const service = services.find((s) => s.id.toString() === selectedService)
    if (!service) return

    await window.api.createTransaction({
      barberId: parseInt(selectedBarber),
      serviceName: service.name,
      amount: parseFloat(amount),
      paymentMethod,
      isPaid,
      notes
    })

    setSelectedService('')
    setAmount('')
    setNotes('')
    setIsPaid(true)
    setPaymentMethod('Pago movil')
    loadData()
  }

  const handleMarkAsPaid = async (id: number): Promise<void> => {
    if (confirm('¿Confirmar que esta deuda ha sido pagada?')) {
      await window.api.updateTransactionStatus(id, true)
      loadData()
    }
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <Card className="h-fit">
        <CardHeader>
          <CardTitle>Nueva Venta (POS)</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>Barbero</Label>
              <Select value={selectedBarber} onValueChange={setSelectedBarber}>
                <SelectTrigger>
                  <SelectValue placeholder="Seleccionar Barbero" />
                </SelectTrigger>
                <SelectContent>
                  {barbers.map((barber) => (
                    <SelectItem key={barber.id} value={barber.id.toString()}>
                      {barber.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Servicio</Label>
              <Select value={selectedService} onValueChange={setSelectedService}>
                <SelectTrigger>
                  <SelectValue placeholder="Seleccionar Servicio" />
                </SelectTrigger>
                <SelectContent>
                  {services.map((service) => (
                    <SelectItem key={service.id} value={service.id.toString()}>
                      {service.name} - ${service.basePrice}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Monto a Cobrar ($)</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Método Pago</Label>
                <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Pago movil">Pago móvil</SelectItem>
                    <SelectItem value="Efectivo">Efectivo</SelectItem>
                    <SelectItem value="Transferencia">Transferencia</SelectItem>
                    <SelectItem value="Tarjeta">Tarjeta</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Estado del Pago</Label>
              <div className="flex items-center gap-2 p-2 border rounded-md">
                <input
                  type="checkbox"
                  id="isPaid"
                  checked={isPaid}
                  onChange={(e) => setIsPaid(e.target.checked)}
                  className="w-5 h-5 accent-green-600 cursor-pointer"
                />
                <Label htmlFor="isPaid" className="cursor-pointer flex-1 select-none">
                  {isPaid ? '✅ Cobrado (Dinero recibido)' : '❌ PENDIENTE (Fiado / Deuda)'}
                </Label>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Observaciones {(!isPaid) && <span className="text-red-500">*</span>}</Label>
              <Input
                placeholder={isPaid ? "Opcional: detalle extra..." : "Nombre del cliente (Obligatorio)"}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>

            <Button
              type="submit"
              className={`w-full h-12 text-lg gap-2 ${!isPaid ? 'bg-orange-500 hover:bg-orange-600' : 'bg-green-600 hover:bg-green-700'}`}
              disabled={!selectedBarber || !amount}
            >
              {isPaid ? (
                <>
                  <Banknote className="h-5 w-5" />
                  Cobrar
                </>
              ) : (
                <>
                  <ClipboardList className="h-5 w-5" />
                  Registrar Deuda
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card className="h-fit">
        <CardHeader>
          <CardTitle>Ventas Recientes</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
            {transactions.length === 0 ? (
              <p className="text-center text-gray-500 py-8">No hay ventas registradas.</p>
            ) : (
              transactions.map((t) => (
                <div
                  key={t.id}
                  className={`flex justify-between items-center p-3 border-b last:border-0 pb-3 rounded-lg ${!t.isPaid ? 'bg-orange-50 border-l-4 border-l-orange-400' : ''}`}
                >
                  <div>
                    <p className="font-semibold flex items-center gap-2">
                      {t.serviceName}
                      {!t.isPaid && <span className="text-xs bg-orange-200 text-orange-800 px-2 py-0.5 rounded-full">PENDIENTE</span>}
                    </p>
                    <p className="text-sm text-gray-500">
                      {t.barberName} • {t.paymentMethod}
                    </p>
                    {t.notes && (
                      <p className="text-sm italic text-gray-600 mt-1">
                        "{t.notes}"
                      </p>
                    )}
                    <p className="text-xs text-gray-400 mt-1">
                      {new Date(t.date).toLocaleString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className={`font-bold text-lg ${!t.isPaid ? 'text-orange-600' : 'text-green-600'}`}>
                      ${t.amountCharged}
                    </p>
                    {!t.isPaid && (
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-7 mt-1 text-xs border-green-500 text-green-600 hover:bg-green-50"
                        onClick={() => handleMarkAsPaid(t.id)}
                      >
                        Marcar Pagado
                      </Button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
