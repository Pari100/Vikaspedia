# SyncSpeak - Text-to-Speech with Synchronized Highlighting

## Overview

SyncSpeak is a frontend-focused React application that synchronizes Text-to-Speech (TTS) audio playback with real-time text highlighting. As text is read aloud using the browser's Web Speech API, the corresponding words are visually highlighted in the UI. The application is designed to improve content comprehension for users with low literacy or visual impairments, with support for multiple Indian languages.

**Core Purpose:** Provide an accessible TTS experience where spoken words are synchronized with visual highlighting, supporting variable speech rates and multiple languages without requiring any backend TTS services.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework:** React 18 with TypeScript
- **Build Tool:** Vite with custom configuration for development and production
- **Routing:** Wouter for lightweight client-side routing
- **State Management:** React Query for server state, React useState/useRef for local state
- **UI Libraries:** 
  - Material UI (MUI) for layout, controls, and theming
  - Shadcn/ui components built on Radix UI primitives
  - Tailwind CSS for utility styling

### Design Decisions

1. **Browser-native TTS:** Uses the Web Speech API (`speechSynthesis`) exclusively - no third-party TTS SDKs. This keeps the solution frontend-only and avoids external dependencies.

2. **Dual UI System:** Combines MUI for the main application interface with Shadcn/ui components for additional flexibility. MUI provides the controls (buttons, selects, sliders) while Shadcn components are available for extended functionality.

3. **Character-based Highlighting:** The TTS synchronization tracks character indices from the `onboundary` speech event to determine which word is currently being spoken, enabling precise word-level highlighting.

4. **Indian Language Priority:** Voice selection prioritizes Indian language voices (Hindi, Gujarati, Marathi, Tamil, Telugu) to serve rural knowledge dissemination use cases.

### Backend Architecture
The backend is minimal - this is primarily a frontend-only application. The Express server exists mainly to:
- Serve the built static files in production
- Provide Vite dev server integration in development
- Expose a simple health check endpoint (`/api/health`)

### Key Components
- `client/src/pages/Home.tsx` - Main page with TTS logic and state management
- `client/src/components/Controls.tsx` - Play/Pause/Stop controls, voice selection, speed adjustment
- `client/src/components/TextDisplay.tsx` - Text rendering with word highlighting
- `client/src/components/Header.tsx` - Application header

### File Structure
```
client/src/
├── pages/           # Page components
├── components/      # Feature components + ui/ for Shadcn
├── hooks/           # Custom React hooks
├── lib/             # Utilities and query client
└── theme.ts         # MUI theme configuration

server/
├── index.ts         # Express server entry
├── routes.ts        # API routes (minimal)
├── static.ts        # Static file serving
└── vite.ts          # Vite dev middleware

shared/
├── schema.ts        # Drizzle schema (minimal, for compatibility)
└── routes.ts        # API route definitions
```

## External Dependencies

### Core Libraries
- **@mui/material & @mui/icons-material:** Primary UI component library
- **@emotion/react & @emotion/styled:** CSS-in-JS for MUI styling
- **@tanstack/react-query:** Async state management
- **Radix UI primitives:** Foundation for Shadcn components

### Build & Development
- **Vite:** Build tool with HMR support
- **TypeScript:** Type safety across the codebase
- **Tailwind CSS:** Utility-first styling
- **PostCSS & Autoprefixer:** CSS processing

### Database (Minimal Usage)
- **Drizzle ORM with PostgreSQL:** Schema is defined but minimally used since this is frontend-focused. The database structure exists primarily for template compatibility.
- **DATABASE_URL:** Required environment variable for database connection

### Browser APIs
- **Web Speech API (speechSynthesis):** Native browser TTS - no external service required
- This is the core technology enabling the frontend-only TTS implementation