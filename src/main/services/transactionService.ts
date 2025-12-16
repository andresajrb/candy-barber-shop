import { InferSelectModel, desc, eq, and, gte, lte } from 'drizzle-orm'
import dayjs from 'dayjs'
import { db } from '../db'
import { transactions, barbers } from '../db/schema'

export type Transaction = InferSelectModel<typeof transactions>
export type TransactionWithBarber = Transaction & { barberName: string | null }

export const getTransactions = async (
  startDate?: string,
  endDate?: string
): Promise<TransactionWithBarber[]> => {
  let query = db
    .select({
      id: transactions.id,
      date: transactions.date,
      barberId: transactions.barberId,
      serviceName: transactions.serviceName,
      amountCharged: transactions.amountCharged,
      paymentMethod: transactions.paymentMethod,
      commissionAmount: transactions.commissionAmount,
      isPaid: transactions.isPaid,
      notes: transactions.notes,
      barberName: barbers.name
    })
    .from(transactions)
    .leftJoin(barbers, eq(transactions.barberId, barbers.id))
    .$dynamic()

  if (startDate && endDate) {
    const endDateTime = `${endDate} 23:59:59`
    const startDateTime = `${startDate} 00:00:00`
    query = query.where(
      and(gte(transactions.date, startDateTime), lte(transactions.date, endDateTime))
    )
  }

  const result = await query.orderBy(desc(transactions.date))

  return result
}

export const createTransaction = async (
  barberId: number,
  serviceName: string,
  amount: number,
  paymentMethod: string,
  isPaid: boolean,
  notes: string
): Promise<void> => {
  const [barber] = await db.select().from(barbers).where(eq(barbers.id, barberId))

  if (!barber) {
    throw new Error('Barbero no encontrado')
  }

  const commission = amount * barber.commissionPercentage

  await db.insert(transactions).values({
    barberId,
    serviceName,
    amountCharged: amount,
    paymentMethod,
    commissionAmount: commission,
    isPaid,
    notes,
    date: dayjs().format('YYYY-MM-DD HH:mm:ss')
  })
}

export const updateTransactionStatus = async (id: number, isPaid: boolean): Promise<void> => {
  await db.update(transactions).set({ isPaid }).where(eq(transactions.id, id))
}
