# Befy - Beauty Marketplace

## Overview

Befy is a comprehensive beauty marketplace application that connects professional beauty service providers (hairdressers, manicurists, estheticians) with clients seeking convenient appointment booking. The platform is built as a full-stack TypeScript application with a React frontend and Express.js backend, designed to serve as an MVP focusing on three core professional modules: Agenda (appointment management), Expediente (work schedule management), and Serviços (service catalog management).

The application follows a modern monorepo structure with shared schemas and types, implementing a clean separation between client-side and server-side code while maintaining type safety throughout the entire stack.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The client-side is built using React 18 with TypeScript, utilizing Vite as the build tool for optimal development experience. The UI is constructed using shadcn/ui components built on top of Radix UI primitives, providing a consistent and accessible design system with Tailwind CSS for styling. The application uses Wouter for lightweight client-side routing and React Hook Form with Zod validation for robust form handling.

State management is handled through TanStack Query (React Query) for server state management, providing caching, synchronization, and background updates. The authentication system uses a custom React context provider pattern, managing user sessions and protected routes throughout the application.

### Backend Architecture
The server is built with Express.js and TypeScript, implementing a RESTful API architecture. Authentication is handled using Passport.js with local strategy and express-session for session management. The server follows a modular approach with separate files for routes, storage abstraction, and authentication logic.

The storage layer implements an interface-based design pattern, allowing for easy switching between different storage implementations. Currently, it uses an in-memory storage system for development, but the architecture supports seamless migration to persistent databases.

### Database Design
The application uses Drizzle ORM with PostgreSQL as the target database, implementing a comprehensive schema with proper relationships and type safety. Key entities include:

- Users table supporting both professionals and clients with role-based access
- Services table for professional service offerings with pricing and scheduling details
- Work schedules defining professional availability with day-specific configurations
- Break times for managing breaks within work schedules
- Appointments linking clients, professionals, and services with status tracking

The schema includes proper foreign key relationships, enums for type validation, and timestamps for audit trails.

### Authentication & Authorization
The system implements session-based authentication using express-session with configurable session stores. User roles are enforced at both the API level and frontend routing level, with professionals having access to management features while clients have restricted access to booking-related functionality.

Protected routes are implemented using a custom ProtectedRoute component that handles authentication state and redirects, while API endpoints verify authentication and user types before processing requests.

### Component Architecture
The frontend follows a component-based architecture with clear separation of concerns:

- Layout components handle navigation and responsive design
- Feature-specific components (agenda, expediente, servicos) encapsulate business logic
- UI components provide reusable interface elements
- Custom hooks manage shared logic and external integrations

The mobile-first responsive design ensures optimal user experience across devices, with dedicated mobile navigation components and adaptive layouts.

## External Dependencies

### Core Framework Dependencies
- **React 18** - Frontend UI framework with modern hooks and concurrent features
- **Express.js** - Backend web framework for API development
- **TypeScript** - Type safety across the entire application stack
- **Vite** - Frontend build tool and development server

### Database & ORM
- **Drizzle ORM** - Type-safe database toolkit with PostgreSQL support
- **@neondatabase/serverless** - Serverless PostgreSQL driver for database connectivity

### UI & Styling
- **Tailwind CSS** - Utility-first CSS framework for responsive design
- **Radix UI** - Unstyled, accessible UI primitives for complex components
- **shadcn/ui** - Pre-built component library based on Radix UI
- **Lucide React** - Modern icon library for consistent iconography

### Form Handling & Validation
- **React Hook Form** - Performant forms library with minimal re-renders
- **Zod** - TypeScript-first schema validation library
- **@hookform/resolvers** - Integration between React Hook Form and Zod

### State Management & Data Fetching
- **TanStack Query** - Powerful data synchronization for server state
- **Wouter** - Minimalist client-side routing solution

### Authentication & Session Management
- **Passport.js** - Authentication middleware with local strategy
- **express-session** - Session middleware for Express.js
- **connect-pg-simple** - PostgreSQL session store for production deployments

### Development & Build Tools
- **Vite** - Fast build tool with hot module replacement
- **PostCSS** - CSS processing with Tailwind CSS integration
- **@replit/vite-plugin-runtime-error-modal** - Development error handling
- **tsx** - TypeScript execution for development server

### Payment Processing
- **Stripe** - Payment processing infrastructure for subscription management
- **@stripe/stripe-js** - Stripe JavaScript SDK
- **@stripe/react-stripe-js** - React components for Stripe integration

### Database Integration
- **@supabase/supabase-js** - Supabase client library for database integration

### Utility Libraries
- **date-fns** - Modern JavaScript date utility library with Portuguese locale support
- **clsx** & **tailwind-merge** - Utility functions for conditional CSS class management
- **nanoid** - Secure URL-friendly unique string ID generator

## Recent Changes

### Code Documentation and Supabase Integration (January 2025)

**Agenda Components Documentation**
- Added comprehensive TypeScript comments to `AgendaSection` component explaining:
  - Component purpose and responsibilities 
  - State management (selectedDate, modal visibility, filters)
  - Query hooks for appointments, stats, and services
  - Event handlers and their data flow
  - Calendar rendering logic with visual state indicators
  - Appointment listing with status-based styling

- Added detailed comments to `AppointmentModal` component explaining:
  - Wizard-based flow with 3 steps (client data, service selection, time selection)
  - Form validation using Zod schemas
  - State management for current step and selections
  - Mutation logic for creating appointments
  - Time slot generation and conflict handling
  - JSX structure for each wizard step

**Supabase Integration Setup**
- Created `client/src/lib/supabase.ts` with:
  - Configured Supabase client using environment variables
  - Detailed documentation for setup requirements
  - Helper function for configuration validation
  - Examples of common usage patterns
  - Proper error handling and debugging guidance

**Dependencies Added**
- Installed `@supabase/supabase-js` for database integration
- Prepared for transition from in-memory storage to Supabase

**Next Steps**
- Configure Supabase environment variables in Replit Secrets
- Migrate data queries from current API to Supabase queries
- Implement real-time subscriptions for live appointment updates