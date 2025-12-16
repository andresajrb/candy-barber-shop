import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'

interface Barber {
  id: number
  name: string
  commissionPercentage: number
  active: boolean
}

export function BarberList(): React.JSX.Element {
  const [barbers, setBarbers] = useState<Barber[]>([])

  const [editingId, setEditingId] = useState<number | null>(null)
  const [name, setName] = useState('')
  const [commission, setCommission] = useState('0.5')

  const loadBarbers = async (): Promise<void> => {
    const data = await window.api.getBarbers()
    setBarbers(data)
  }

  useEffect(() => {
    loadBarbers()
  }, [])

  const handleSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault()
    if (!name) return

    if (editingId) {
      await window.api.updateBarber(editingId, {
        name,
        commissionPercentage: parseFloat(commission)
      })
      setEditingId(null)
    } else {
      await window.api.createBarber({
        name,
        commission: parseFloat(commission)
      })
    }

    setName('')
    setCommission('0.5')
    loadBarbers()
  }

  const handleEdit = (barber: Barber): void => {
    setEditingId(barber.id)
    setName(barber.name)
    setCommission(barber.commissionPercentage.toString())
  }

  const handleCancelEdit = (): void => {
    setEditingId(null)
    setName('')
    setCommission('0.5')
  }

  const toggleActive = async (barber: Barber): Promise<void> => {
    await window.api.updateBarber(barber.id, { active: !barber.active })
    loadBarbers()
  }

  return (
    <div className="p-4 space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>{editingId ? 'Editar Barbero' : 'Nuevo Barbero'}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="flex gap-4 mb-6 items-end">
            <div className="space-y-2">
              <Label>Nombre</Label>
              <Input
                placeholder="Nombre del Barbero"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div className="space-y-2 w-32">
              <Label>Comisión (0-1)</Label>
              <Input
                type="number"
                step="0.01"
                placeholder="0.5"
                value={commission}
                onChange={(e) => setCommission(e.target.value)}
              />
            </div>
            <Button type="submit">{editingId ? 'Guardar Cambios' : 'Agregar'}</Button>
            {editingId && <Button type="button" variant="outline" onClick={handleCancelEdit}>Cancelar</Button>}
          </form>

          <div className="grid gap-2">
            {barbers.map((barber) => (
              <div
                key={barber.id}
                className={`flex justify-between items-center p-3 border rounded-lg ${!barber.active ? 'bg-gray-100 opacity-60' : 'bg-white'}`}
              >
                <div className="flex items-center gap-4">
                   <div className={`w-3 h-3 rounded-full ${barber.active ? 'bg-green-500' : 'bg-gray-400'}`} />
                   <div>
                    <span className="font-medium block">{barber.name}</span>
                    <span className="text-sm text-gray-500">
                      Comisión: {(barber.commissionPercentage * 100).toFixed(0)}%
                    </span>
                   </div>
                </div>

                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => handleEdit(barber)}>
                    ✏️ Editar
                  </Button>
                  <Button
                    variant={barber.active ? "destructive" : "secondary"}
                    size="sm"
                    onClick={() => toggleActive(barber)}
                  >
                    {barber.active ? 'Desactivar' : 'Activar'}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
