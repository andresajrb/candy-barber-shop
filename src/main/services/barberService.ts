import { InferSelectModel, eq } from 'drizzle-orm'
import { db } from '../db'
import { barbers } from '../db/schema'

export type Barber = InferSelectModel<typeof barbers>

export const getBarbers = async (): Promise<Barber[]> => {
  return await db.select().from(barbers)
}

export const createBarber = async (name: string, commission: number): Promise<Barber[]> => {
  return await db
    .insert(barbers)
    .values({
      name,
      commissionPercentage: commission,
      active: true
    })
    .returning()
}

export const updateBarber = async (
  id: number,
  data: Partial<{ name: string; commissionPercentage: number; active: boolean }>
): Promise<void> => {
  await db.update(barbers).set(data).where(eq(barbers.id, id))
}
