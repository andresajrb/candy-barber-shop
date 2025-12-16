import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select'

interface Expense {
  id: number
  date: string
  category: string
  description: string | null
  amount: number
}

export function ExpenseForm(): React.JSX.Element {
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [category, setCategory] = useState<string>('Insumos')
  const [description, setDescription] = useState<string>('')
  const [amount, setAmount] = useState<string>('')

  const loadExpenses = async (): Promise<void> => {
    const data = await window.api.getExpenses()
    setExpenses(data)
  }

  useEffect(() => {
    loadExpenses()
  }, [])

  const handleSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault()
    if (!amount) return

    await window.api.createExpense({
      category,
      amount: parseFloat(amount),
      description
    })

    setAmount('')
    setDescription('')
    loadExpenses()
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <Card className="h-fit">
        <CardHeader>
          <CardTitle>Registrar Gasto (Salida de dinero)</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>Categoría</Label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Insumos">Insumos (Productos, etc.)</SelectItem>
                  <SelectItem value="Servicios">Servicios Básicos (Luz, Agua)</SelectItem>
                  <SelectItem value="Arriendo">Arriendo</SelectItem>
                  <SelectItem value="Mantenimiento">Mantenimiento</SelectItem>
                  <SelectItem value="Adelanto">Adelanto de Sueldo</SelectItem>
                  <SelectItem value="Publicidad">Publicidad</SelectItem>
                  <SelectItem value="Otros">Otros</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Monto ($)</Label>
              <Input
                type="number"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
              />
            </div>

            <div className="space-y-2">
              <Label>Descripción (Opcional)</Label>
              <Input
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Ej: Compra de toallas..."
              />
            </div>

            <Button type="submit" variant="destructive" className="w-full h-12 text-lg" disabled={!amount}>
              💸 Registrar Egreso
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card className="h-fit">
        <CardHeader>
          <CardTitle>Historial de Gastos</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2">
            {expenses.length === 0 ? (
              <p className="text-center text-gray-500 py-8">No hay gastos registrados.</p>
            ) : (
              expenses.map((ex) => (
                <div key={ex.id} className="flex justify-between items-center p-3 border-b last:border-0">
                  <div>
                    <p className="font-semibold text-red-700">{ex.category}</p>
                    <p className="text-sm text-gray-600">{ex.description || 'Sin descripción'}</p>
                    <p className="text-xs text-gray-400">{new Date(ex.date).toLocaleString()}</p>
                  </div>
                  <p className="font-bold text-lg text-red-600">-${ex.amount}</p>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

