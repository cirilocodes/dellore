# Dellore - Luxury Fashion E-commerce Platform

## Overview

This is a full-stack luxury fashion e-commerce application called "Dellore" built with a modern React frontend and Express.js backend. The platform features a sophisticated design system focusing on elegance and craftsmanship, targeting discerning customers looking for premium fashion items. The application includes product browsing, collections management, user authentication via Replit Auth, and admin functionality for managing featured products and inventory.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **React 18** with TypeScript for the user interface
- **Vite** as the build tool and development server
- **Wouter** for client-side routing (lightweight React router)
- **TanStack React Query** for server state management and data fetching
- **Tailwind CSS** with custom CSS variables for theming
- **shadcn/ui** component library with Radix UI primitives for accessible components
- **Dark/Light theme support** with theme persistence

### Backend Architecture
- **Express.js** server with TypeScript
- **RESTful API** design with proper error handling and logging middleware
- **Session-based authentication** using Replit's OpenID Connect integration
- **Modular route organization** with separate controllers for different features
- **Request/response logging** with performance monitoring

### Database Design
- **PostgreSQL** database with Drizzle ORM for type-safe database operations
- **Neon Database** as the serverless PostgreSQL provider
- **Schema-driven development** with Drizzle migrations
- **Relational data model** supporting:
  - Users (with role-based access)
  - Products with variants (colors, sizes, prices)
  - Collections and featured products
  - Shopping carts and wishlists
  - Order management
  - Product reviews and ratings

### Authentication & Authorization
- **Replit Auth integration** using OpenID Connect
- **Session management** with PostgreSQL session store
- **Role-based access control** (user/admin roles)
- **Protected routes** for authenticated and admin-only content

### UI/UX Design System
- **Luxury fashion aesthetic** with elegant typography (Cormorant Garamond + Inter)
- **Responsive design** with mobile-first approach
- **Component-driven architecture** using shadcn/ui
- **Consistent theming** with CSS custom properties
- **Accessibility-first** components using Radix UI primitives

### State Management
- **Server state**: TanStack React Query for API data fetching and caching
- **Client state**: React hooks for local component state
- **Theme state**: Context API for dark/light mode persistence
- **Authentication state**: Custom hook wrapping React Query for user session

### Development Workflow
- **TypeScript** throughout the entire stack for type safety
- **ESM modules** for modern JavaScript support
- **Path aliases** for clean import statements
- **Hot reload** in development with Vite HMR
- **Build optimization** with separate client/server builds

## External Dependencies

### Database & ORM
- **Neon Database** - Serverless PostgreSQL hosting
- **Drizzle ORM** - Type-safe database operations and migrations
- **connect-pg-simple** - PostgreSQL session store for Express sessions

### Authentication
- **Replit Auth** - OpenID Connect authentication provider
- **Passport.js** - Authentication middleware with OpenID Connect strategy
- **express-session** - Session management middleware

### Frontend UI Libraries
- **Radix UI** - Comprehensive set of accessible, unstyled UI components
- **Tailwind CSS** - Utility-first CSS framework
- **Lucide React** - Icon library
- **class-variance-authority** - Component variant management
- **React Hook Form** with Zod validation for form handling

### Development Tools
- **Vite** - Fast build tool and development server
- **TypeScript** - Static type checking
- **PostCSS** with Autoprefixer for CSS processing
- **ESBuild** - Fast JavaScript bundler for production builds

### Email Services
- **SendGrid** - Email delivery service for transactional emails

### Utilities
- **date-fns** - Date manipulation library
- **nanoid** - Unique ID generation
- **clsx** and **tailwind-merge** - Conditional CSS class management
- **memoizee** - Function memoization for performance optimization