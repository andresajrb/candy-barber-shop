import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'

interface Service {
  id: number
  name: string
  basePrice: number
  durationMinutes: number | null
  active: boolean
}

export function ServiceList(): React.JSX.Element {
  const [services, setServices] = useState<Service[]>([])

  const [editingId, setEditingId] = useState<number | null>(null)
  const [name, setName] = useState('')
  const [price, setPrice] = useState('')
  const [duration, setDuration] = useState('30')

  const loadServices = async (): Promise<void> => {
    const data = await window.api.getServices()
    setServices(data)
  }

  useEffect(() => {
    loadServices()
  }, [])

  const handleSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault()
    if (!name || !price) return

    if (editingId) {
      await window.api.updateService(editingId, {
        name,
        basePrice: parseFloat(price),
        durationMinutes: parseInt(duration)
      })
      setEditingId(null)
    } else {
      await window.api.createService({
        name,
        price: parseFloat(price),
        duration: parseInt(duration)
      })
    }

    setName('')
    setPrice('')
    setDuration('30')
    loadServices()
  }

  const handleEdit = (service: Service): void => {
    setEditingId(service.id)
    setName(service.name)
    setPrice(service.basePrice.toString())
    setDuration(service.durationMinutes?.toString() || '30')
  }

  const handleCancelEdit = (): void => {
    setEditingId(null)
    setName('')
    setPrice('')
    setDuration('30')
  }

  const toggleActive = async (service: Service): Promise<void> => {
    await window.api.updateService(service.id, { active: !service.active })
    loadServices()
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{editingId ? 'Editar Servicio' : 'Nuevo Servicio'}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="flex gap-4 mb-6 items-end">
          <div className="space-y-1">
            <Label>Nombre</Label>
            <Input
              placeholder="Nombre (ej: Corte Clásico)"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-64"
            />
          </div>
          <div className="space-y-1 w-32">
            <Label>Precio ($)</Label>
            <Input
              type="number"
              placeholder="Precio"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
            />
          </div>
          <div className="space-y-1 w-32">
             <Label>Minutos</Label>
            <Input
              type="number"
              placeholder="Minutos"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
            />
          </div>
          <Button type="submit">{editingId ? 'Guardar' : 'Crear'}</Button>
          {editingId && <Button type="button" variant="outline" onClick={handleCancelEdit}>Cancelar</Button>}
        </form>

        <div className="grid gap-2">
          {services.map((service) => (
            <div
              key={service.id}
              className={`flex justify-between items-center p-3 border rounded-lg ${!service.active ? 'bg-gray-100 opacity-60' : 'bg-white'}`}
            >
              <div className="flex items-center gap-3">
                <div className={`w-3 h-3 rounded-full ${service.active ? 'bg-green-500' : 'bg-gray-400'}`} />
                <div>
                  <span className="font-medium block">{service.name}</span>
                  <div className="flex gap-4 text-sm text-gray-600">
                    <span>${service.basePrice}</span>
                    <span>{service.durationMinutes} min</span>
                  </div>
                </div>
              </div>

              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => handleEdit(service)}>
                    ✏️ Editar
                </Button>
                <Button
                  variant={service.active ? "destructive" : "secondary"}
                  size="sm"
                  onClick={() => toggleActive(service)}
                >
                  {service.active ? 'Desactivar' : 'Activar'}
                </Button>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
