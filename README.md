# Candy Barber Shop Management System

A comprehensive desktop application for managing barbershops, built with modern web technologies (Electron, React, TypeScript, and SQLite). This system allows barbershop owners to control sales, manage staff commissions, track expenses, and monitor financial health in real-time.

![Barber Shop System](./resources/icon.png)

## 🚀 Features

### Phase 1: Core Management (Current Version)
*   **💰 Point of Sale (POS):** Fast transaction recording with support for multiple payment methods (Cash, Mobile Payment, Card, Transfer).
*   **📝 Debt Management:** Dedicated module to track pending payments (credits/tabs), with partial payment tracking and debt settlement.
*   **👥 Staff Management:** Register barbers and configure individual commission percentages.
*   **💸 Expense Tracking:** Record operational expenses (Rent, Utilities, Supplies) to calculate real net profit.
*   **📊 Financial Reports:**
    *   **Daily Close:** Real-time cash reconciliation.
    *   **Net Profit Calculation:** (Income - Expenses - Commissions).
    *   **Commission Breakdown:** Automatic calculation of earnings per barber based on completed sales.
*   **🛠️ Service Catalog:** customizable list of services with standard prices and durations.

### Tech Stack
*   **Runtime:** [Electron](https://www.electronjs.org/)
*   **Frontend:** [React](https://react.dev/) + [Vite](https://vitejs.dev/)
*   **Language:** [TypeScript](https://www.typescriptlang.org/)
*   **Database:** [SQLite](https://www.sqlite.org/) (Local storage, no internet required) + [Drizzle ORM](https://orm.drizzle.team/)
*   **Styling:** [Tailwind CSS](https://tailwindcss.com/) + [Shadcn/ui](https://ui.shadcn.com/)

---

## 🛠️ Setup & Installation

### Prerequisites
*   Node.js (v18 or higher recommended)
*   npm (comes with Node.js)

### 1. Clone the repository
```bash
git clone https://github.com/andresajrb/candy-barber-shop.git
cd candy-barber-shop
```

### 2. Install dependencies
```bash
npm install
```

### 3. Run in Development Mode
This will start the Electron app with Hot Module Replacement (HMR).
```bash
npm run dev
```

---

## 📦 Building for Production

To create a distributable executable (installer) for your operating system.

### Windows
Creates a `.exe` installer in the `dist/` folder.
```bash
npm run build:win
```

### macOS
Creates a `.dmg` or `.app` file.
```bash
npm run build:mac
```

### Linux
Creates a AppImage or deb file.
```bash
npm run build:linux
```

---

## 📂 Project Structure

```
candy-barber-shop/
├── src/
│   ├── main/          # Electron Main Process (Backend logic)
│   │   ├── db/        # Database schema & connection
│   │   ├── services/  # Business logic (CRUD operations)
│   │   └── index.ts   # App entry point
│   ├── preload/       # Context Bridge (Security layer)
│   └── renderer/      # React Application (Frontend UI)
│       ├── src/
│       │   ├── components/  # UI Components (POS, Reports, etc.)
│       │   └── App.tsx
├── electron-builder.yml # Build configuration
└── package.json
```

## 📄 License

This project is proprietary software developed by **CyLabs**.
