import { InferSelectModel, eq } from 'drizzle-orm'
import { db } from '../db'
import { services } from '../db/schema'

export type Service = InferSelectModel<typeof services>

export const getServices = async (): Promise<Service[]> => {
  return await db.select().from(services)
}

export const createService = async (
  name: string,
  price: number,
  duration: number
): Promise<Service[]> => {
  return await db
    .insert(services)
    .values({
      name,
      basePrice: price,
      durationMinutes: duration,
      active: true
    })
    .returning()
}

export const updateService = async (
  id: number,
  data: Partial<{ name: string; basePrice: number; active: boolean }>
): Promise<void> => {
  await db.update(services).set(data).where(eq(services.id, id))
}
