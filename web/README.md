# Sarathi Web Application

The web frontend for the Sarathi vehicle rental platform. This application allows customers to browse and book vehicles, and enables business owners (partners) to manage their fleet, track bookings, and oversee their rental business.

## 🚀 Tech Stack

- **Framework**: React 19 + Vite
- **Language**: TypeScript
- **Styling**: Tailwind CSS v3 (Custom Dark Theme + Glassmorphism aesthetics)
- **State Management**:
  - [Zustand](https://github.com/pmndrs/zustand) (Client state: Auth & UI)
  - [TanStack Query v5](https://tanstack.com/query/latest) (Server state: API data fetching & caching)
- **Routing**: React Router v7
- **Forms & Validation**: React Hook Form + Zod
- **Icons**: Lucide React
- **Package Manager**: pnpm

## 📁 Project Structure

```text
web/
├── src/
│   ├── components/      # Reusable UI elements (Buttons, Cards, Dialogs, etc.)
│   │   ├── layout/      # Application layouts (AuthLayout, CustomerLayout, PartnerLayout)
│   │   └── ui/          # Core design system components
│   ├── hooks/           # Custom React hooks (useAuth, useToast, etc.)
│   ├── lib/             # Utilities and configurations
│   │   ├── api.ts       # Central API client
│   │   ├── types.ts     # Global TypeScript interfaces
│   │   └── utils.ts     # Helper functions
│   ├── pages/           # Route-based page components
│   │   ├── auth/        # Login, Signup, OTP, Welcome
│   │   ├── customer/    # Customer portal pages (Browse, Book, Profile)
│   │   └── partner/     # Partner portal pages (Dashboard, Fleet, Bookings)
│   ├── stores/          # Zustand global stores (authStore, uiStore)
│   ├── App.tsx          # Application routing definition
│   ├── index.css        # Global CSS and Tailwind directives
│   └── main.tsx         # Application entry point
├── .env.example         # Environment variable template
├── tailwind.config.js   # Tailwind theme, colors, and configuration
└── vite.config.ts       # Vite bundler configuration
```

## 🛠️ Getting Started

### Prerequisites

Ensure you have Node.js and `pnpm` installed.

### Installation

1. Navigate to the web directory:
   ```bash
   cd vehicle-rental/web
   ```

2. Install dependencies:
   ```bash
   pnpm install
   ```

3. Setup environment variables:
   Copy the example environment file and configure it if necessary.
   ```bash
   cp .env.example .env
   ```
   *Note: Ensure the backend is running and `VITE_API_URL` points to it correctly (default is `http://localhost:8080/api`).*

### Running the App Locally

To start the Vite development server:

```bash
pnpm dev
```

The application will be available at `http://localhost:3000`.

### Building for Production

To create a production build:

```bash
pnpm build
```

This will run TypeScript type-checking (`tsc -b`) followed by the Vite build process, generating the optimized static files in the `dist` folder.

## 🎨 Design System

The application uses a custom design system built entirely on top of Tailwind CSS. It features:
- Deep slate backgrounds (`slate-950`, `slate-900`)
- Primary Indigo accents (`#6366f1`) and Amber highlight colors (`#f59e0b`)
- Custom CSS utilities like `.glass-card`, `.shadow-glass`, and `.btn-primary` located in `index.css`.
- Micro-animations (Slide up, Fade in) defined within the `tailwind.config.js` theme block.
