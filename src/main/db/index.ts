import { app } from 'electron'
import { createClient } from '@libsql/client'
import { drizzle } from 'drizzle-orm/libsql'
import path from 'path'
import * as schema from './schema'

const dbPath = app.isPackaged
  ? path.join(app.getPath('userData'), 'barber-shop.db')
  : path.join(app.getAppPath(), 'barber-shop.db')

console.log('Database Path:', dbPath)

const client = createClient({
  url: `file:${dbPath}`
})

export const db = drizzle(client, { schema })

// Auto migration (MVP Solution)
// SQLite 'IF NOT EXISTS' ensures data safety

const initScript = `
  CREATE TABLE IF NOT EXISTS barbers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    commission_percentage REAL DEFAULT 0 NOT NULL,
    active INTEGER DEFAULT 1 NOT NULL
  );

  CREATE TABLE IF NOT EXISTS services (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    base_price REAL NOT NULL,
    duration_minutes INTEGER DEFAULT 30,
    active INTEGER DEFAULT 1 NOT NULL
  );

  CREATE TABLE IF NOT EXISTS transactions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT DEFAULT CURRENT_TIMESTAMP NOT NULL,
    barber_id INTEGER,
    service_name TEXT NOT NULL,
    amount_charged REAL NOT NULL,
    payment_method TEXT NOT NULL,
    commission_amount REAL NOT NULL,
    is_paid INTEGER DEFAULT 1 NOT NULL,
    notes TEXT,
    FOREIGN KEY (barber_id) REFERENCES barbers(id)
  );

  CREATE TABLE IF NOT EXISTS expenses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT DEFAULT CURRENT_TIMESTAMP NOT NULL,
    category TEXT NOT NULL,
    description TEXT,
    amount REAL NOT NULL
  );
`

const runMigrations = async () => {
  try {
    await client.executeMultiple(initScript)
    console.log('Tablas base verificadas/creadas.')

    // Manual migrations for updates
    try {
      await client.execute(`ALTER TABLE transactions ADD COLUMN is_paid INTEGER DEFAULT 1 NOT NULL`)
      console.log('Columna is_paid agregada.')
    } catch (e) {
      // Ignore 'duplicate column name' error
    }

    try {
      await client.execute(`ALTER TABLE transactions ADD COLUMN notes TEXT`)
      console.log('Columna notes agregada.')
    } catch (e) {
      // Ignore error
    }

    console.log('Base de datos inicializada correctamente en:', dbPath)
  } catch (error) {
    console.error('Error inicializando base de datos:', error)
  }
}

runMigrations()
