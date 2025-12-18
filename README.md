# Mini Wallet Dashboard

A modern, responsive dashboard for managing transactions and transferring funds, built with React, TypeScript, and Tailwind CSS.

## 🚀 Setup & Running

### Prerequisites
- **Node.js**: Version **20.x** or **22.x** is required.
  > ⚠️ **Note**: Node.js 18 and older are **not supported** due to newer build tool requirements. Please use nvm to switch: `nvm use 22`.

### Installation
1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Start Dev Server**
   ```bash
   npm run dev
   ```

3. **Build for Production**
   ```bash
   npm run build
   ```

## 🛠 Tech Stack & Decisions

- **Vite + React + TypeScript**: Chosen for performance, type safety, and modern tooling ecosystem.
- **Tailwind CSS**: For rapid, utility-first styling that scales well and allows for easy theming (Dark/Light mode ready).
- **Zustand**: Selected for state management. It is lightweight, boilerplate-free, and sufficient for this scale compared to Redux.
- **React Hook Form + Zod**: For robust form validation and performance (uncontrolled inputs).
- **Date-fns**: For reliable date formatting and manipulation.
- **Lucide React**: For consistent, clean iconography.

## 📂 Project Structure

- `src/components`: Reusable UI components (`common`) and feature-specific components (`dashboard`, `transfer`).
- `src/store`: Zustand store managing accounts and transactions state.
- `src/pages`: Top-level page components (`Dashboard`, `Transfer`).
- `src/utils`: Helper functions (currency formatting, class merging).
- `src/data`: Mock JSON data.

## ✅ Features Implemented

1. **Transactions List**: Displays history with date, merchant, category, and amount updates.
2. **Transfer Funds**: 
   - Move money between accounts (Main <-> Savings).
   - Validations: Sufficient funds, positive amounts, self-transfer prevention.
   - **Optimistic UI**: Updates balance immediately upon transfer for a snappy feel.
3. **Filtering & Search**:
   - Filter by Category.
   - Text search by Merchant name.
   - Filter by Date Range.
4. **Responsive Design**: Fully responsive layout using CSS Grid/Flexbox, tested from mobile (360px) to desktop.
5. **Accessibility**: Semantic HTML elements, accessible form labels, and focus management.

## 🔒 Security & Hygiene

- No sensitive data logging in console.
- Inputs validated against strict Zod schema (Max 2 decimals, positive numbers).
- Error messages handled gracefully without exposing system internals.
