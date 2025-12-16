import { sqliteTable, text, integer, real } from 'drizzle-orm/sqlite-core'
import { relations, sql } from 'drizzle-orm'

export const barbers = sqliteTable('barbers', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  commissionPercentage: real('commission_percentage').notNull().default(0), // Example: 0.50 for 50%
  active: integer('active', { mode: 'boolean' }).notNull().default(true)
})

export const barbersRelations = relations(barbers, ({ many }) => ({
  transactions: many(transactions)
}))

export const services = sqliteTable('services', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  basePrice: real('base_price').notNull(),
  durationMinutes: integer('duration_minutes').default(30),
  active: integer('active', { mode: 'boolean' }).notNull().default(true)
})

export const transactions = sqliteTable('transactions', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  date: text('date')
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`), // ISO Format
  barberId: integer('barber_id').references(() => barbers.id),
  serviceName: text('service_name').notNull(), // Snapshot of service name
  amountCharged: real('amount_charged').notNull(),
  paymentMethod: text('payment_method').notNull(), // 'Cash', 'Card', 'Transfer'
  commissionAmount: real('commission_amount').notNull(),
  isPaid: integer('is_paid', { mode: 'boolean' }).notNull().default(true),
  notes: text('notes')
})

export const transactionsRelations = relations(transactions, ({ one }) => ({
  barber: one(barbers, {
    fields: [transactions.barberId],
    references: [barbers.id]
  })
}))

export const expenses = sqliteTable('expenses', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  date: text('date')
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),
  category: text('category').notNull(),
  description: text('description'),
  amount: real('amount').notNull()
})
