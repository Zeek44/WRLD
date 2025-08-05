# Zeek - NUST AI Chatbot Platform

## Overview

Zeek is an AI-powered chatbot platform designed specifically for the Namibian University of Science and Technology (NUST). The application provides intelligent assistance to students, applicants, and visitors by answering questions about admissions, academics, campus life, and other university-related topics. Built as a full-stack web application with a modern React frontend and Express.js backend, Zeek integrates with OpenAI's GPT models to deliver accurate, context-aware responses based on official NUST information.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The client-side is built using React 18 with TypeScript, leveraging Vite as the build tool for fast development and optimized production builds. The UI framework is based on shadcn/ui components with Radix UI primitives, providing a consistent and accessible design system. The application uses Wouter for lightweight client-side routing and TanStack Query for efficient data fetching and state management.

Key architectural decisions:
- **Component Library**: shadcn/ui with Radix UI for consistent, accessible components
- **Styling**: Tailwind CSS with CSS variables for theming and responsive design
- **State Management**: TanStack Query for server state, React hooks for local state
- **Routing**: Wouter for minimal bundle size and simple routing needs
- **Forms**: React Hook Form with Zod validation for type-safe form handling

### Backend Architecture
The server-side is built with Express.js and TypeScript, following a modular route-based architecture. The application supports both development and production environments with different static file serving strategies. Session management is handled through in-memory storage with plans for database persistence.

Key architectural decisions:
- **Runtime**: Node.js with ES modules for modern JavaScript features
- **Framework**: Express.js for its simplicity and extensive middleware ecosystem
- **Database ORM**: Drizzle ORM configured for PostgreSQL with type-safe queries
- **File Uploads**: Multer middleware for handling payment proof uploads
- **Development**: Hot module replacement via Vite integration

### Authentication and Authorization
The system implements a role-based access control system with two primary roles: regular users and administrators. Authentication is session-based using HTTP-only cookies for security. User registration requires username, email, password, and full name, with additional fields for premium status tracking.

Key features:
- **Session Management**: Server-side session storage with automatic cleanup
- **Role-Based Access**: Separate dashboards and permissions for users and administrators
- **Premium Tier**: Support for premium user status with enhanced features

### Chat System Integration
The application integrates with OpenAI's API to provide intelligent responses to user queries. The chat interface supports real-time messaging with typing indicators and message history. The system is designed to work with retrieval-augmented generation (RAG) for university-specific information.

Key components:
- **OpenAI Integration**: Direct API calls to GPT models with configurable temperature
- **Message Persistence**: Chat history storage linked to user sessions
- **Real-time UI**: Optimistic updates and loading states for smooth user experience

### Payment and Contact Systems
The platform uses a manual payment system with bank transfers instead of automated payment processors. Users make payments to Bank Windhoek and upload proof for admin verification. The system includes a comprehensive contact form and admin management interface.

Key features:
- **Manual Payment Flow**: Bank transfer to Bank Windhoek account (8040340404) with proof of payment upload
- **File Upload Security**: Secure handling of payment proof documents (PDF, JPG, PNG up to 10MB)
- **Brevo Email Integration**: Automatic notifications to admins for payment proofs and contact messages
- **Admin Verification**: Complete admin panel for approving/rejecting payment proofs and managing users
- **Rate Limiting**: Free users limited to 5 questions per day, premium users unlimited

## External Dependencies

### Core Framework Dependencies
- **React 18**: Frontend framework with hooks and concurrent features
- **Express.js**: Backend web framework for Node.js
- **TypeScript**: Type safety across the entire application stack
- **Vite**: Build tool and development server with hot module replacement

### UI and Styling
- **Radix UI**: Accessible component primitives for complex UI elements
- **Tailwind CSS**: Utility-first CSS framework for responsive design
- **Lucide React**: Icon library with consistent design language
- **shadcn/ui**: Pre-built component library built on Radix UI

### Database and ORM
- **Drizzle ORM**: Type-safe SQL toolkit with PostgreSQL support
- **@neondatabase/serverless**: Serverless PostgreSQL driver for cloud deployment
- **PostgreSQL**: Primary database for data persistence (configured but may use alternatives)

### External API Services
- **OpenAI API**: GPT model integration for intelligent chat responses using GPT-4o-mini
- **Brevo API**: Primary email service for contact form notifications and payment proof alerts
- **Manual Payment System**: Bank transfer system with FNB Namibia for premium subscriptions

### Development Tools
- **TanStack Query**: Data fetching and caching library for React
- **React Hook Form**: Form handling with validation and type safety
- **Zod**: Schema validation library for runtime type checking
- **Wouter**: Lightweight routing library for React applications

### File Handling and Storage
- **Multer**: Middleware for handling multipart/form-data and file uploads
- **File System**: Local file storage for uploaded documents and assets

### Build and Deployment
- **esbuild**: Fast JavaScript bundler for production builds
- **PostCSS**: CSS processing with Tailwind CSS and Autoprefixer
- **tsx**: TypeScript execution environment for development