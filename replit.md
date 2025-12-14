# Overview

This is an AI-powered educational chat application called "জুয়েলস কেয়ার" (Jewels Care) - a patient and dedicated Bengali language tutor. The application provides an interactive learning experience with conversation modes, topic deepening, teaching assistance, and assessment capabilities. It's built as a full-stack web application with a React frontend and Express backend, designed to help users learn through natural conversation in Bengali.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite for fast development and optimized builds
- **UI Framework**: shadcn/ui components built on Radix UI primitives
- **Styling**: Tailwind CSS with custom design tokens and Bengali font support
- **State Management**: TanStack Query for server state management
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation

## Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **API Design**: RESTful endpoints for conversation and message handling
- **Storage Strategy**: Pluggable storage interface with in-memory implementation
- **Development Setup**: Hot module replacement with Vite middleware integration

## Data Layer
- **ORM**: Drizzle ORM with PostgreSQL dialect
- **Schema Management**: Centralized schema definitions in shared module
- **Validation**: Zod schemas for runtime type safety
- **Database**: Configured for Neon Database (PostgreSQL-compatible)

## AI Integration
- **Provider**: OpenAI GPT-4o for natural language processing
- **Capabilities**: 
  - Multilingual conversation (responds in Bengali regardless of input language)
  - Educational content generation with age-appropriate explanations
  - Dynamic assessment creation with multiple choice and short answer questions
  - Conversation mode switching (general, topic-deepening, teaching, assessment)

## Conversation System
- **Session Management**: UUID-based session tracking for persistent conversations
- **Message Types**: Support for text messages and interactive assessments
- **Mode Switching**: Intelligent conversation flow based on learning context
- **Assessment Flow**: Automated quiz generation, answer submission, and feedback provision

## UI/UX Design
- **Design System**: Custom color palette with primary teal/turquoise branding
- **Typography**: Multi-font support with Bengali (Noto Sans Bengali) and Latin (Inter) typefaces
- **Responsive Design**: Mobile-first approach with adaptive layouts
- **Accessibility**: ARIA labels, keyboard navigation, and screen reader support
- **Chat Interface**: WhatsApp-style message bubbles with typing indicators and timestamps

# External Dependencies

## Core Framework Dependencies
- **React Ecosystem**: React 18, React DOM, React Hook Form
- **TypeScript**: Full type safety across frontend and backend
- **Vite**: Development server and build tool with plugins for React and error handling

## UI Component Libraries
- **Radix UI**: Comprehensive set of accessible UI primitives
- **Tailwind CSS**: Utility-first styling framework
- **Lucide React**: Icon library for consistent iconography
- **shadcn/ui**: Pre-built component library built on Radix primitives

## Backend Dependencies
- **Express.js**: Web application framework
- **Drizzle ORM**: Type-safe database operations
- **Zod**: Schema validation and type inference
- **OpenAI SDK**: AI integration for natural language processing

## Database Integration
- **Neon Database**: PostgreSQL-compatible serverless database
- **Connection Pool**: @neondatabase/serverless for optimized connections
- **Schema Migration**: Drizzle Kit for database schema management

## Development Tools
- **TypeScript Compiler**: Type checking and compilation
- **ESBuild**: Fast JavaScript bundler for production builds
- **Date-fns**: Date formatting with Bengali locale support
- **TanStack Query**: Server state management and caching

## Deployment Configuration
- **Replit Integration**: Development environment optimization
- **Environment Variables**: Database URL and API key configuration
- **Session Storage**: PostgreSQL-based session management with connect-pg-simple