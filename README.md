  # Portal — Package Delivery App

## Overview

Portal is a full-stack logistics marketplace for on-demand package delivery. It connects senders and local drivers through a two-sided platform with real-time matching, live tracking, driver earnings tools, and secure package handoff.

This repository includes:
- A React + TypeScript frontend built with Vite and Tailwind CSS
- A Node.js + Express + Socket.io real-time server for job matching and live order updates
- Firebase backend integration with Firestore, Auth, Cloud Functions, Storage, and push notifications
- A flexible feature-driven UI for both users and drivers
- Administration-ready data architecture for orders, users, delivery status, chat, and notifications

## Key Features

### User / Sender Experience
- Package request flow with pickup/drop-off and package details
- Price estimation and transport mode selection (bike, car, van, etc.)
- Live delivery tracking and order status updates
- Delivery history, saved addresses, wallet and payment methods
- Communication with drivers through in-app chat and notifications

### Driver / Courier Experience
- Real-time job radar with available requests
- Job acceptance flow and delivery progress tracking
- Driver dashboard with earnings, schedules, and stats
- Proof of delivery capture and status updates
- Vehicle profile and driver application management

### Shared Application Features
- Secure authentication using Firebase Auth
- Role-based experience and mode switching between user and driver
- Responsive UI powered by Tailwind CSS and shadcn/ui components
- Real-time events with Socket.io and Firestore updates
- Notifications via Firebase Cloud Messaging and Firestore notification history

## Technology Stack

### Frontend
- React 18 + TypeScript
- Vite for fast build and development
- Tailwind CSS for styling
- shadcn/ui + Radix UI for accessible component primitives
- Firebase SDK for auth, Firestore, storage, and realtime updates
- React Router DOM for app navigation
- Framer Motion for animation and polished UX
- Recharts for driver analytics and reporting
- Mapbox / Google Maps utilities for geolocation and routing
- Zustand and React hooks for state and side effect management

### Backend / Services
- Firebase Firestore as the primary NoSQL database
- Firebase Auth for user login and account security
- Firebase Cloud Functions for email, notification, and business logic
- Node.js + Express + Socket.io for low-latency driver matching
- Firebase Admin SDK for server-side Firestore operations
- Nodemailer for password reset and transactional email workflows

### Tooling
- TypeScript for static typing
- ESLint for code quality
- Vite plugin SSL and node polyfills for secure local dev
- npm for dependency and script management

## Repository Structure

Root folders:
- `/src` — React application source code
- `/server` — real-time Socket.io matchmaker and order sync server
- `/functions` — Firebase Cloud Functions for email and notification triggers
- `/firebase-importer` — CSV importer for seeding restaurant and menu data
- `/public` — static assets and service worker config

Important files:
- `vite.config.mts` — Vite configuration, proxy for Socket.io, build target, aliasing
- `package.json` — frontend dependencies and npm scripts
- `server/index.ts` — real-time order lifecycle, driver status updates, job acceptance, chat orchestration
- `functions/index.js` — Firebase Cloud Functions for password reset, notifications, and Firestore triggers
- `README_Project.md` — architecture and feature plan
- `README_FireStore.md` — Firestore schema and security guidance

## Frontend Architecture

The frontend follows a feature-based layout with the following high-level areas:
- `src/features/auth` — authentication flows and modal components
- `src/features/driver` — driver onboarding, job management, earnings, messaging
- `src/features/user` — package request forms, tracking, delivery management
- `src/features/shared` — common utilities, notifications, analytics, and shared pages
- `src/components/ui` — reusable UI primitives and custom shadcn components
- `src/hooks` — app-wide hooks such as authentication and theme handling
- `src/pages` — public marketing and information pages

The main entrypoint is `src/App.tsx`, which sets up:
- Firebase auth listener and account type routing
- feature-driven React Router paths for driver and user experiences
- shared providers such as theme, wallet, and notifications
- app-wide UI wrappers including `Cursor`, `Footer`, `Toaster`, and `ThemeProvider`

## Backend and Real-Time Flow

### Real-Time Server (`/server/index.ts`)

Portal uses a dedicated Socket.io server to handle:
- broadcasting new delivery jobs to connected drivers
- accepting and locking jobs in real time
- tracking delivery status changes and emitting updates
- emitting chat and conversation refresh events
- syncing active orders between driver and user clients

The Socket.io server also integrates with Firestore to persist accepted jobs and conversations so the UI can recover after restarts.

### Firebase Cloud Functions (`/functions/index.js`)

The functions package includes:
- `sendQuirkyReset` — custom password reset email generation via Firebase Auth and Nodemailer
- `onPackageStatusChange` — Firestore trigger to push notifications when delivery status changes
- `onNewMessage` — Firestore trigger to notify the chat recipient when a new message arrives

This backend layer enables push notification delivery, messaging alerts, and secure transaction workflows.

## Data and Firestore Schema

The project is designed as a two-sided marketplace with the following core collections:
- `users` — user and driver profile data, roles, device tokens, saved addresses
- `packageRequests` / `deliveries` — order data, pickup/dropoff info, status, price, driver assignment
- `driverApplications` — driver onboarding docs, license proof, approval state
- `transactions` — wallet and payment ledger records
- `chats` — per-order messaging history and participants
- `notifications` — notification history for audit and UI display

`README_FireStore.md` contains a full schema blueprint and security rules recommendations for Firestore.

## Development Setup

### Prerequisites
- Node.js 18+ or newer
- npm
- Firebase project and Firebase CLI if deploying functions
- Google Maps / Mapbox API key for map flows
- Firebase project credentials for local development

### Local Install

```bash
cd /Users/heetshah/Projects/Package Delivery App
npm install
cd server && npm install
cd ../functions && npm install
```

### Run the Frontend

```bash
cd /Users/heetshah/Projects/Package Delivery App
npm run dev
```

### Run the Real-Time Server

```bash
cd /Users/heetshah/Projects/Package Delivery App/server
npm run dev
```

### Run Firebase Functions Locally

```bash
cd /Users/heetshah/Projects/Package Delivery App/functions
npm run serve
```

### Deploy Functions

```bash
cd /Users/heetshah/Projects/Package Delivery App/functions
npm run deploy
```

## Environment Variables

Create a `.env` file in the root with your Firebase and maps configuration:

```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
VITE_GOOGLE_MAPS_API_KEY=your_google_maps_key
VITE_SOCKET_SERVER_URL=http://localhost:3001
```

Additional local server config is available in `vite.config.mts`, which proxies `/socket.io` requests to the Socket.io backend.

## What This Project Demonstrates

### Full-Stack Development
- Building a modern SPA using React, TypeScript, and Tailwind CSS
- Managing feature-driven architecture for two user audiences
- Integrating frontend and backend through Firebase SDK and web sockets
- Implementing production-ready build config and dev tooling

### Real-Time Delivery Systems
- Socket.io event design for job offers, acceptance, and status sync
- Delivery lifecycle orchestration with user/driver state management
- Live updates for tracking and chat within a synchronized platform

### Cloud & Backend Services
- Firestore data modeling for orders, users, messaging, and notifications
- Cloud Functions for server-side event handling and email workflows
- Firebase Authentication and role-based access management
- Admin SDK integration for server-side order persistence and conversation orchestration

### UX, Accessibility, and UI Engineering
- Responsive, component-based UI using shadcn/ui + Radix primitives
- Accessible dialog, form, and layout patterns
- Polished UI state with animated transitions and notifications

## Resume-Ready Skills

This project highlights experience with:
- React, TypeScript, Vite, Tailwind CSS
- Firebase Auth, Firestore, Cloud Functions, Storage, FCM
- Node.js, Express, Socket.io, and real-time system design
- REST/real-time integration, event-driven workflows, backend orchestration
- UI/UX development, responsive design, and component-driven architecture
- Data modeling for NoSQL, driver matching, delivery tracking, and chat
- Dev tooling: ESLint, TypeScript, npm, Vite, and local environment setup

## Future Improvements

Potential next steps to make Portal more complete:
- Add Stripe or payment gateway integration for secure checkout
- Implement full driver identity verification and onboarding workflow
- Add route optimization and ETA calculation via Maps APIs
- Support scheduled deliveries, recurring pickups, and bulk orders
- Build analytics dashboards for revenue, demand, and driver performance
- Add admin role and dashboard for order management and fraud detection
- Improve notification reliability with retry logic and user preferences
- Add unit and integration tests for frontend flows and backend events

## Notes

- `firebase-messaging-sw.js` is included for push notification service worker support
- `firebase-importer/` contains tooling for importing seed data from CSV files
- The project is arranged to support two roles in one codebase while keeping shared logic reusable and modular

---

**Project Status:** working prototype for on-demand package delivery with user and driver portals, real-time matching, and Firebase-backed cloud services.

**Use this repository as:**
- a portfolio project showing full-stack logistics app development
- a basis for production hardening and payment integration
- both a technical reference and a resume talking point for modern web, realtime, and cloud architectures
  