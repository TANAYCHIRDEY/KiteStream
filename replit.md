# Overview

TradingPro is a modern, full-stack trading dashboard application built for Zerodha Kite Connect integration. The platform provides comprehensive trading functionality including real-time market data visualization, algorithmic strategy management, order execution, position tracking, performance analytics, and system monitoring. The application features a professional dark theme with a black background optimized for trading environments.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React with TypeScript for type safety and modern development
- **Routing**: Wouter for lightweight client-side routing with protected routes
- **State Management**: TanStack Query for server state management and caching
- **UI Components**: Shadcn/ui component library built on Radix UI primitives
- **Styling**: TailwindCSS with custom CSS variables for theming and responsive design
- **Build Tool**: Vite for fast development and optimized production builds

## Backend Architecture
- **Runtime**: Node.js with Express.js framework for RESTful API endpoints
- **Language**: TypeScript with ES modules for consistency across frontend and backend
- **Session Management**: Express sessions with PostgreSQL storage for user authentication
- **Real-time Communication**: WebSocket integration for live market data and system updates
- **API Structure**: RESTful endpoints organized by feature (auth, strategies, orders, positions, analytics)

## Authentication System
- **Provider**: Replit OAuth integration for secure user authentication
- **Session Storage**: PostgreSQL-backed sessions with configurable TTL
- **Authorization**: Middleware-based route protection with user context injection
- **User Management**: Comprehensive user profile system with settings persistence

## Data Storage Solutions
- **Primary Database**: PostgreSQL with Neon serverless configuration
- **ORM**: Drizzle ORM for type-safe database operations and migrations
- **Schema Design**: Normalized schema supporting users, strategies, orders, positions, analytics, logs, and user settings
- **Connection Pooling**: Neon serverless connection pooling for scalable database access

## Real-time Features
- **Market Data**: TradingView chart widget integration for professional charting
- **WebSocket Communication**: Bidirectional real-time updates for trading data and system events
- **Live Updates**: Auto-refreshing components for positions, orders, and market data
- **System Monitoring**: Real-time log streaming and system status updates

## Component Architecture
- **Layout System**: Responsive layout with fixed sidebar navigation and header
- **Page Structure**: Modular page components for Dashboard, Strategies, Orders, Positions, Analytics, Logs, and Settings
- **Shared Components**: Reusable UI components including data tables, charts, forms, and modals
- **Theme System**: Dark theme implementation with CSS custom properties

## Trading Features
- **Strategy Management**: Create, configure, and monitor algorithmic trading strategies
- **Order Management**: Place, track, and manage trading orders with filtering and search
- **Position Tracking**: Real-time position monitoring with P&L calculations
- **Risk Management**: Comprehensive risk controls and position limits
- **Analytics Dashboard**: Performance metrics, charts, and trading statistics

# External Dependencies

## Database Services
- **Neon PostgreSQL**: Serverless PostgreSQL database with connection pooling
- **Drizzle Kit**: Database migration and schema management tools

## Authentication Services
- **Replit OAuth**: Integrated authentication provider for user management
- **Express Session**: Session management with PostgreSQL storage backend

## UI and Styling
- **Radix UI**: Accessible component primitives for complex UI components
- **TailwindCSS**: Utility-first CSS framework for responsive design
- **Lucide React**: Modern icon library for consistent iconography

## Development Tools
- **Vite**: Build tool with HMR and optimized production builds
- **TypeScript**: Static type checking and improved developer experience
- **ESBuild**: Fast JavaScript bundler for server-side builds

## Trading and Market Data
- **TradingView**: Professional charting widgets for market visualization
- **WebSocket API**: Real-time data streaming for live market updates

## Data Management
- **TanStack Query**: Server state management with caching and synchronization
- **TanStack Table**: Powerful data table components with sorting and filtering
- **React Hook Form**: Form management with validation and error handling

## Monitoring and Logging
- **WebSocket Logging**: Real-time log streaming and system monitoring
- **Query Invalidation**: Automatic data refresh on mutations and updates