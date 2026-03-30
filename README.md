# CampusBookSwap

CampusBookSwap is a full-stack university marketplace built to make buying, selling, and exchanging books safer and simpler inside a campus community.

The project combines a mobile client for students, a web-based admin dashboard for moderation, and an Express/PostgreSQL backend that handles identity, media, messaging, and business rules. The result is not just a listings app, but a complete platform with authentication, moderation workflows, user suspension controls, Cloudinary-backed media, and private or group communication.

## What The App Does

Students can:

- browse available books posted by other students
- upload their own books with images and metadata
- search by title, author, description, category, price, and publication year
- like books, comment on them, and manage a cart
- message other students privately
- join groups and chat inside group conversations
- manage profile details and preferences

Admins can:

- sign in through a protected admin panel
- review books, users, and groups
- suspend or reactivate users
- remove content and delete accounts
- monitor platform counts for books, users, and groups
- moderate the overall health of the platform from a dedicated dashboard

## Why This Project Stands Out

This repository demonstrates full-stack ownership across three surfaces:

- a mobile experience built with Expo and React Native
- a separate admin web application built with React and Vite
- a backend API built with Express and PostgreSQL/Supabase

It also goes beyond CRUD. The implementation includes Clerk-based authentication, role propagation into the database, encrypted messaging, media lifecycle management with Cloudinary, account suspension enforcement, admin-only route protection, and safer backend logging.

## What We Implemented

### Student-Facing Mobile App

- Clerk-powered sign in, sign up, OAuth continuation, and persisted mobile sessions
- browse, search, and inspect book listings
- create and manage book listings with image upload support
- cart management for saved books
- private chat between users
- group discovery, joining, and group messaging
- suspended-account UX that blocks protected activity while still informing the user clearly

### Admin Web Dashboard

- protected admin authentication flow using Clerk
- admin route guarding based on Clerk role metadata
- dashboards for platform counts and moderation flows
- book management with activation, deactivation, and deletion
- user management including suspension and deletion
- group visibility for membership and message moderation
- React Query-based data loading and cache refresh for operational dashboards

### Backend API

- Express API with modular routes and controllers
- PostgreSQL/Supabase-backed persistence layer
- Clerk authentication and local user synchronization through middleware and webhooks
- book CRUD with Cloudinary uploads and cleanup on delete
- private and group messaging endpoints
- encrypted stored message content
- admin authorization middleware and active-account enforcement
- centralized logger to reduce sensitive data exposure in logs

## Architecture Overview

The repository is organized as a monorepo with three primary applications:

```text
Graduation-Project/
├── Mobile-frontend/         # Expo / React Native student app
├── admin-web/               # React + Vite admin dashboard
├── campusbookswap-backend/  # Express + PostgreSQL backend API
└── README.md
```

High-level flow:

1. Users authenticate through Clerk on mobile and admin web.
2. The backend verifies Clerk sessions and hydrates the current user from PostgreSQL.
3. Clerk webhook events and request-time sync keep local user records aligned with Clerk identity data.
4. Media uploads are stored in Cloudinary, while relational platform data is stored in PostgreSQL.
5. Mobile and admin clients consume the same backend APIs, each with role-appropriate capabilities.

## Technical Highlights

### Clerk Authentication Migration

The platform no longer relies on local JWT authentication as its primary identity system. Authentication is handled through Clerk across both clients, and the backend maps Clerk users into the local `users` table using `clerk_user_id`. This gives the project:

- centralized identity management
- synchronized role handling between Clerk and PostgreSQL
- admin-role checks that work across the web client and backend API
- webhook-driven user creation and update flows with fallback synchronization logic

### Secure And Safer Backend Behavior

Recent backend cleanup focused on making the application safer to demo and easier to reason about:

- centralized logging through a shared logger utility
- removal of sensitive object dumps from request handling
- request logging reduced to a smaller Morgan footprint
- explicit suspended-account checks on protected routes
- error handling that avoids exposing unnecessary data in production-style flows

### Messaging And Collaboration

Messaging is more than a placeholder feature in this codebase:

- private messages and group messages are persisted in the backend
- message content is encrypted before storage
- timestamp normalization is handled carefully for cross-client consistency
- polling strategies were tuned to reduce noisy refresh behavior while keeping chats responsive
- Expo push-notification pathways are integrated where push tokens are available

### Media Lifecycle Management

Book and avatar uploads are handled through Cloudinary, including cleanup when records are deleted. That means the app manages the full media lifecycle rather than only uploading files and leaving orphaned assets behind.

### Admin Moderation Workflow

The project includes a genuine moderation surface rather than a static admin mockup. Admin users can review content, suspend accounts, delete data, and view aggregated counts across core entities, which demonstrates full-stack role separation and operational thinking.

## Tech Stack

### Frontend

- React 19
- Vite
- React Router
- React Query
- Tailwind CSS
- React Hot Toast
- Clerk React

### Mobile

- Expo
- React Native
- Expo Router
- React Query
- NativeWind
- Clerk Expo
- Expo Secure Store

### Backend

- Node.js
- Express
- PostgreSQL / Supabase
- Clerk Express
- Cloudinary
- Multer
- Morgan
- Helmet

## Engineering Decisions Worth Calling Out

- Authentication is separated from application data: Clerk owns identity, PostgreSQL owns platform-specific user state.
- Admin access is enforced both in the client and on the server.
- Logging was refactored to avoid leaking sensitive runtime data.
- Messaging was built with encrypted storage and normalized timestamps, not plain text-only prototypes.
- Polling intervals were tuned to reduce unnecessary traffic in both admin dashboards and chat surfaces.
- Cloudinary public IDs are stored and reused for cleanup, which prevents stale media accumulation.

## Repository Structure

### Mobile Frontend

Path: `Mobile-frontend`

Student-facing application built with Expo Router. It includes authentication, browse/search flows, book listing creation, cart management, settings, chat, and groups.

### Admin Web

Path: `admin-web`

Admin-facing React application for moderation, analytics, and operational oversight of users, books, and groups.

### Backend

Path: `campusbookswap-backend`

Express API that powers both clients, handles business rules, talks to PostgreSQL, integrates with Clerk and Cloudinary, and exposes the admin moderation endpoints.

## Running The Project Locally

### 1. Backend

```bash
cd campusbookswap-backend
npm install
npm run dev
```

Useful backend scripts:

- `npm run dev` - start the development server with Nodemon
- `npm start` - start the server with Node
- `npm run schema:apply` - apply the schema file
- `npm run migrate:books` - apply missing book schema updates
- `npm run migrate:drop-chatbot-logs` - remove legacy chatbot logs table if needed

### 2. Admin Web

```bash
cd admin-web
npm install
npm run dev
```

Available scripts:

- `npm run dev`
- `npm run build`
- `npm run lint`
- `npm run preview`

### 3. Mobile App

```bash
cd Mobile-frontend
npm install
npm run start
```

Available scripts:

- `npm run start`
- `npm run android`
- `npm run ios`
- `npm run web`
- `npm run lint`

## Environment Overview

To run the full system, the project expects configuration for:

- Clerk publishable and secret keys
- PostgreSQL or Supabase database connection
- Cloudinary credentials
- mobile and admin frontend API base URLs
- encryption key for message protection

The backend also includes schema and migration scripts for bootstrapping the database shape used by the app.

## Current Project Status

CampusBookSwap is a strong graduation-project-scale full-stack application and is suitable to present as a hosted demo or portfolio project.

It is important to describe it accurately:

- the application includes meaningful end-to-end functionality across mobile, web admin, and backend
- it demonstrates real engineering decisions, not only UI work
- it is demo-ready with moderation, auth, uploads, and messaging flows in place
- it is not yet a fully production-ready product because automated backend tests, CI pipelines, checkout completion, and deeper observability are still limited

That framing is a strength, not a weakness. It shows the project is ambitious, implemented, and honest about its current maturity.

## Future Improvements

- add automated backend tests and CI validation pipelines
- complete the checkout or transaction workflow
- move chat updates from polling to real-time sockets
- add deployment-grade monitoring and error tracking
- tighten production environment validation and health reporting

## Summary

CampusBookSwap is a multi-surface full-stack platform that solves a practical student problem with a mobile product, an admin operations dashboard, and a backend designed around authentication, moderation, messaging, and media management.

For a recruiter, the strongest signal here is breadth with depth: this project demonstrates product thinking, backend engineering, mobile implementation, admin tooling, security-conscious design, and iterative technical improvement in one cohesive system.
