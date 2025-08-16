# KisanShop - Agricultural Shop Management System

## Overview

KisanShop is a comprehensive shop management system designed for small agricultural input retailers in Pakistan. The application provides inventory management, point-of-sale operations, customer credit tracking, supplier management, and reporting capabilities specifically tailored for agricultural businesses selling fertilizers, pesticides, and seeds.

The system is built as a full-stack web application with PWA capabilities, enabling both desktop and mobile usage for different user roles including shop owners, cashiers, storekeepers, and field salesmen.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety and modern development practices
- **Routing**: Wouter for lightweight client-side routing
- **UI Components**: Shadcn/ui component library built on Radix UI primitives for accessibility and consistency
- **Styling**: Tailwind CSS with custom design tokens and CSS variables for theming
- **State Management**: TanStack Query (React Query) for server state management and caching
- **Forms**: React Hook Form with Zod validation for robust form handling
- **Build Tool**: Vite for fast development and optimized production builds

### Backend Architecture
- **Runtime**: Node.js with Express.js framework for REST API endpoints
- **Language**: TypeScript for type safety across the entire stack
- **Architecture Pattern**: RESTful API design with modular route handlers
- **Data Validation**: Zod schemas shared between frontend and backend for consistent validation
- **Session Management**: Express sessions with PostgreSQL session store for user authentication

### Data Storage Solutions
- **Database**: PostgreSQL as the primary database for transactional data
- **Database Client**: Neon serverless PostgreSQL for cloud-hosted database
- **ORM**: Drizzle ORM for type-safe database operations and migrations
- **Schema Management**: Shared TypeScript schema definitions using Drizzle and Zod

### Authentication and Authorization
- **Session-based Authentication**: Traditional session cookies for user authentication
- **Role-based Access**: Multi-role system supporting admin, cashier, and storekeeper roles
- **Session Storage**: PostgreSQL-backed session storage using connect-pg-simple

### Data Models
- **Users**: Role-based user management (admin, cashier, storekeeper)
- **Products**: SKU-based inventory with categories (fertilizer, pesticide, seed)
- **Customers**: Farmer profiles with credit limit and balance tracking
- **Suppliers**: Vendor management with payment terms
- **Sales**: Transaction records with invoice generation
- **Purchases**: Supplier purchase tracking and inventory updates

### Business Logic Features
- **Inventory Management**: Stock tracking with minimum stock alerts and FIFO/FEFO options
- **Point of Sale**: Real-time cart management with multiple payment methods
- **Credit Management**: Customer credit limits, aging reports, and payment tracking
- **Invoice Generation**: Thermal printer support with Urdu/English templates
- **Reporting**: Sales analytics, inventory reports, and regulatory compliance

## External Dependencies

### Database Services
- **Neon Database**: Serverless PostgreSQL hosting for production data storage
- **connect-pg-simple**: PostgreSQL session store for Express sessions

### UI and Component Libraries
- **Radix UI**: Accessible component primitives for complex UI components
- **Lucide React**: Icon library for consistent iconography
- **Recharts**: Chart library for data visualization and reporting
- **Embla Carousel**: Carousel component for product displays

### Development and Build Tools
- **Replit Integration**: Development environment with hot reload and error overlay
- **ESBuild**: Fast bundling for server-side code
- **PostCSS**: CSS processing with Tailwind CSS integration

### Form and Data Management
- **React Hook Form**: Form state management and validation
- **Zod**: Runtime type validation and schema definition
- **TanStack Query**: Server state management, caching, and synchronization

### Date and Utility Libraries
- **date-fns**: Date manipulation and formatting for Pakistani locale
- **clsx & tailwind-merge**: Conditional CSS class management
- **class-variance-authority**: Component variant management for design system