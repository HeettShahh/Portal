📦 Portal - On-Demand Package Delivery Platform

Portal is a sophisticated, full-stack logistics application that connects users needing to send packages with local drivers. Think of it as "Uber for Logistics." It features distinct interfaces for Users and Drivers, real-time geolocation tracking, instant matchmaking, and comprehensive scheduling tools.

Built with React (Vite), TypeScript, Firebase, and a custom Node.js/Socket.io real-time server.

📑 Table of Contents
Features

Tech Stack

System Architecture

Project Structure

Getting Started

How It Works (The Logic)

Environment Variables

🚀 Features
👤 For Users (Senders)

Smart Package Request: detailed flow to specify package size, insurance, and transport type (Bike, Car, Van).

Visual Package Builder: Interactive UI to input package details.

Real-Time Tracking: Live GPS tracking of the driver from pickup to drop-off using Google Maps integration.

Scheduling: Book deliveries for immediate pickup or schedule them for a future date/time.

Wallet & Payments: Integrated wallet system for managing delivery credits and payment methods.

Safety & Insurance: Options to insure valuable packages during transit.

🚛 For Drivers (Couriers)

Job Radar: Real-time visibility of available delivery requests in the area.

Earnings Dashboard: Detailed breakdown of daily/weekly earnings and stats.

Shift Scheduling: Ability to schedule working hours in advance.

Proof of Delivery: Photo capture functionality to confirm package drop-off.

Vehicle Management: Manage vehicle details and documentation.

🌍 Shared Features

Secure Authentication: Email/Password, Google, and Apple Sign-in via Firebase Auth.

In-App Communication: Real-time Chat and Audio Calls between driver and user (useMessaging.ts, AudioCallModal).

Notifications: Push notifications for order status updates.

Dark Mode: Fully responsive UI with theme switching.

🛠 Tech Stack
Frontend

Framework: React 18 (Vite)

Language: TypeScript

Styling: Tailwind CSS, shadcn/ui (Radix UI)

State Management: React Hooks & Context API

Animations: Framer Motion

Maps: Google Maps API (presumed based on GoogleAddressInput)

Backend & Services

Database: Firebase Firestore (NoSQL)

Authentication: Firebase Auth

Serverless: Firebase Cloud Functions (/functions)

Real-Time Server: Node.js + Express + Socket.io (/server) for low-latency driver matching and live tracking.

Storage: Firebase Cloud Storage (for profile pics and proof of delivery).

🏗 System Architecture
The project uses a Hybrid Architecture:

The Client (React): Handles the UI for both Drivers and Users. It communicates directly with Firebase for static data (User profiles, Order history).

The Matchmaker (Node.js/Socket.io): A dedicated server located in the server/ folder. This handles the "hot" data:

Driver location streams.

Broadcasting new job offers to available drivers.

Handshaking the connection between a User and a Driver.

The Cloud (Firebase Functions): Handles background triggers (e.g., sending an email receipt when an order is completed, sanitizing database entries).

📂 Project Structure
The project follows a Feature-Based Architecture, keeping logic (hooks), view (pages), and UI (components) grouped by domain (user, driver, auth).

Plaintext
src/
├── components/                  # Shared UI components (Buttons, Inputs, Layouts)
├── features/                    # CORE BUSINESS LOGIC
│   ├── auth/                    # Login/Signup logic
│   ├── driver/                  # Driver-specific components, hooks, and pages
│   │   ├── components/          # e.g., JobOfferModal, PhotoCapture
│   │   ├── hooks/               # e.g., useDriverStats, useDriverSchedule
│   │   └── pages/               # e.g., DriverEarningsPage, DriverJobsPage
│   ├── user/                    # User-specific components, hooks, and pages
│   │   ├── components/          # e.g., TrackingMap, PackageRequestForm
│   │   └── pages/               # e.g., MyDeliveries, WalletPage
│   └── shared/                  # Logic used by both (Messaging, Notifications)
├── hooks/                       # Global app hooks (useAuth, useMapTheme)
├── pages/                       # Public pages (Landing, About, Safety)
└── styles/                      # Global Tailwind styles
Auxiliary Folders:

server/: The Node.js WebSocket server for real-time matching.

functions/: Firebase Cloud Functions backend code.

🏁 Getting Started
Prerequisites

Node.js (v18+)

npm or yarn

A Firebase Project

Google Maps API Key

Installation

Clone the repository:

Bash
git clone https://github.com/your-username/portal-delivery.git
cd portal-delivery
Install Frontend Dependencies:

Bash
npm install
Install Real-time Server Dependencies:

Bash
cd server
npm install
cd ..
Install Cloud Functions Dependencies:

Bash
cd functions
npm install
cd ..
Running the App

You need to run the Frontend and the Real-time Server simultaneously.

Terminal 1 (Frontend):

Bash
npm run dev
Terminal 2 (Real-time Server):

Bash
cd server
npm run dev  # or node index.ts
⚙️ How It Works (The Logic)
1. The Request Flow

User: Enters pickup/drop-off, package details, and insurance.

Frontend: Calculates price (usePricingEngine) and distance.

Action: User clicks "Request Delivery."

Server: A socket event create_order is emitted to the Node server.

2. The Matching Flow

Server: Receives the order. Filters connected sockets to find users with role: driver who are online and within radius.

Driver UI: Drivers receive a new_job_offer event via Socket.io. The JobOfferModal pops up.

Acceptance: The first driver to click "Accept" triggers an accept_order event.

Locking: The server assigns the driver ID to the order in Firestore and notifies the User.

3. The Delivery Flow

Tracking: The driver's phone streams GPS coordinates to the server (useGeoLocation).

Live Map: The user's TrackingMap listens to these coordinates and updates the marker in real-time.

Completion: Driver takes a photo (PhotoCapture). Image uploads to Firebase Storage. Order status updates to delivered.

🔐 Environment Variables
Create a .env file in the root directory:

Code snippet
# Firebase Configuration
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id

# Maps
VITE_GOOGLE_MAPS_API_KEY=your_google_maps_key

# Backend
VITE_SOCKET_SERVER_URL=http://localhost:3000
🤝 Contributing
Fork the Project

Create your Feature Branch (git checkout -b feature/AmazingFeature)

Commit your Changes (git commit -m 'Add some AmazingFeature')

Push to the Branch (git push origin feature/AmazingFeature)

Open a Pull Request

📄 License
Distributed under the MIT License. See LICENSE for more information.