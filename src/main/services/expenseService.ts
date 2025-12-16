import { InferSelectModel, desc, and, gte, lte } from 'drizzle-orm'
import dayjs from 'dayjs'
import { db } from '../db'
import { expenses } from '../db/schema'

export type Expense = InferSelectModel<typeof expenses>

export const getExpenses = async (startDate?: string, endDate?: string): Promise<Expense[]> => {
  let query = db.select().from(expenses).$dynamic()

  if (startDate && endDate) {
    const endDateTime = `${endDate} 23:59:59`
    const startDateTime = `${startDate} 00:00:00`
    query = query.where(and(gte(expenses.date, startDateTime), lte(expenses.date, endDateTime)))
  }

  return await query.orderBy(desc(expenses.date))
}

export const createExpense = async (
  category: string,
  amount: number,
  description: string
): Promise<void> => {
  await db.insert(expenses).values({
    category,
    amount,
    description,
    date: dayjs().format('YYYY-MM-DD HH:mm:ss')
  })
}
