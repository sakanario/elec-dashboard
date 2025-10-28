# ElectroStore Admin Dashboard

## Overview

ElectroStore Admin is a modern web-based admin dashboard for managing an electronics store's inventory and products. Built as a full-stack application, it provides comprehensive product management capabilities with real-time statistics, category-based organization, and data visualization through charts. The application follows a clean, minimalist design philosophy inspired by Linear and Stripe's admin interfaces, prioritizing efficiency, readability, and data density.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build System**
- React 18+ with TypeScript for type-safe component development
- Vite as the build tool and development server for fast HMR and optimized builds
- Wouter for client-side routing (lightweight alternative to React Router)
- TanStack Query (React Query) for server state management with automatic caching and refetching

**UI Component System**
- Radix UI primitives for accessible, unstyled base components
- shadcn/ui component library (New York style variant) built on top of Radix
- Tailwind CSS for utility-first styling with custom design tokens
- Class Variance Authority (CVA) for type-safe component variant management
- Chart.js with react-chartjs-2 for data visualization (bar charts, doughnut charts)

**Design System**
- Custom color system using CSS variables (HSL values) for theming support
- Light and dark mode toggle capability
- Inter font family for both body text and headings
- Consistent spacing scale (2, 4, 6, 8, 12, 16) using Tailwind units
- Professional polish with subtle shadows, hover states, and transitions

**State Management Strategy**
- Server state: TanStack Query with `/api/*` query keys
- UI state: React hooks (useState, useContext) for local component state
- Theme state: Context API with localStorage persistence
- Form state: React Hook Form with Zod validation

### Backend Architecture

**Server Framework**
- Express.js for HTTP server and API routing
- Node.js runtime with ES modules (`"type": "module"`)
- TypeScript for type safety across the entire codebase

**API Design**
- RESTful API pattern with `/api` prefix
- CRUD operations for products: GET, POST, PUT, DELETE
- File upload support via multer for product images
- Structured JSON responses with pagination metadata

**Data Layer**
- Drizzle ORM for type-safe database queries
- PostgreSQL dialect configured (via @neondatabase/serverless)
- Schema-first approach with `drizzle-zod` for automatic validation schema generation
- In-memory storage fallback (MemStorage class) for development/testing

**Database Schema**
```typescript
products table:
- id (varchar, UUID primary key)
- name (text, required)
- category (text, required)
- price (decimal 10,2, required)
- stock (integer, default 0)
- status (text, default "active")
- description (text, optional)
- image (text, optional)
```

**Validation Layer**
- Zod schemas for runtime type validation
- Derived from Drizzle schema using `createInsertSchema`
- Custom refinements (e.g., positive prices, non-negative stock)
- Enum validation for predefined categories

### File Upload System

**Image Upload Configuration**
- Multer middleware for multipart/form-data handling
- Uploads stored in `uploads/products/` directory
- File naming: `{timestamp}-{random}.{ext}`
- Size limit: 10MB per file
- Allowed formats: jpeg, jpg, png, gif, webp
- Static file serving via Express middleware with security validation

### Development Environment

**Vite Development Setup**
- Custom middleware mode for integration with Express server
- HMR (Hot Module Replacement) via WebSocket
- Replit-specific plugins for error overlays, cartographer, and dev banner
- SSR-ready template transformation for production builds

**Build Process**
- Frontend: Vite builds React app to `dist/public`
- Backend: esbuild bundles Express server to `dist/index.js`
- Platform: Node.js with external package resolution
- Output format: ESM (ES Modules)

### Path Aliases & Module Resolution

TypeScript and Vite configured with consistent path mappings:
- `@/*` → `client/src/*` (frontend components, pages, utilities)
- `@shared/*` → `shared/*` (shared types, schemas between frontend/backend)
- `@assets/*` → `attached_assets/*` (static assets)

## External Dependencies

### Core Framework Dependencies
- **@neondatabase/serverless**: PostgreSQL database driver for Neon serverless PostgreSQL
- **drizzle-orm**: TypeScript ORM for database queries and schema management
- **drizzle-kit**: CLI tool for database migrations and schema push operations

### UI Component Libraries
- **@radix-ui/react-***: Collection of accessible, unstyled UI primitives (dialogs, dropdowns, tooltips, etc.)
- **lucide-react**: Icon library for consistent iconography
- **react-chartjs-2** + **chart.js**: Data visualization for dashboard statistics

### Form Management & Validation
- **react-hook-form**: Performant form state management with minimal re-renders
- **@hookform/resolvers**: Resolver integration for Zod validation
- **zod**: Runtime type validation and schema definition
- **drizzle-zod**: Automatic Zod schema generation from Drizzle schemas

### Utility Libraries
- **clsx** + **tailwind-merge**: Conditional className composition
- **class-variance-authority**: Type-safe component variant API
- **date-fns**: Date formatting and manipulation

### Development Tools
- **tsx**: TypeScript execution for development server
- **esbuild**: Fast JavaScript bundler for production builds
- **@vitejs/plugin-react**: Official Vite plugin for React Fast Refresh
- **@replit/vite-plugin-***: Replit-specific development enhancements

### Backend Infrastructure
- **multer**: Multipart form data handling for file uploads
- **express**: Web application framework
- **connect-pg-simple**: PostgreSQL session store (configured but sessions not actively used)

### Styling Dependencies
- **tailwindcss**: Utility-first CSS framework
- **autoprefixer**: PostCSS plugin for vendor prefixing
- **postcss**: CSS transformation pipeline

### Database Configuration
Environment variable `DATABASE_URL` required for PostgreSQL connection. Drizzle Kit configured for schema migrations with:
- Dialect: PostgreSQL
- Schema location: `shared/schema.ts`
- Migrations output: `./migrations`