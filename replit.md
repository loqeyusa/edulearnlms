# EduLearn Frontend

## Overview
Modern learning management platform frontend built with Next.js 16, TypeScript, Tailwind CSS, and shadcn/ui components.

## Tech Stack
- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui (with class-variance-authority)
- **Icons**: Lucide React
- **Linting**: ESLint with Next.js config
- **Formatting**: Prettier

## Project Structure
```
src/
├── app/              # Next.js App Router pages
│   ├── globals.css   # Global styles with Tailwind and CSS variables
│   ├── layout.tsx    # Root layout
│   └── page.tsx      # Home page
├── components/
│   └── ui/           # Reusable UI components (shadcn/ui style)
│       └── button.tsx
└── lib/
    └── utils.ts      # Utility functions (cn helper)
```

## Scripts
- `npm run dev` - Start development server on port 5000
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run format` - Format code with Prettier

## Styling
Using Tailwind CSS with shadcn/ui theming:
- CSS variables for colors defined in `globals.css`
- Dark mode support via `.dark` class
- Responsive design with mobile-first approach

## Recent Changes
- **Jan 2026**: Initial project setup with Next.js, TypeScript, Tailwind CSS, shadcn/ui

## User Preferences
- Mobile responsiveness is a priority
- Backend API endpoints are ready (will be integrated later)
- Role-based UI enforcement required
- No hardcoded role assumptions
- Server-safe patterns (Next.js App Router)
