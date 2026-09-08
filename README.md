# LocalPro - Mobile-First Localized Service Booking Application

A complete, production-grade **Localized Service Booking Application** built with a **Mobile-First React Frontend** and **Java 17 / Spring Boot 3 Backend** with MySQL/H2 database support.

---

## 📱 Mobile-First Architecture Highlights

* **Designed for Mobile Breakpoints First (320px - 430px)**:
  - Fixed mobile bottom navigation bar (`Home`, `Search`, `Bookings`, `Alerts`, `Profile`).
  - Horizontal scrolling category cards (`Electrician`, `Plumbing`, `AC Repair`, `Cleaning`, etc.).
  - Slide-up Bottom Sheets for city selection, filters, review forms, and support tickets.
  - Touch-friendly 48px+ tap targets, no tiny links, responsive skeleton shimmer loaders.
  - Sticky bottom action CTAs (`Book Now`, `Select Slot`).
  - Animated 6-step booking flow (`Service -> Date -> Time -> Address -> Pay -> Confetti Confirmation`).
  - Live Booking Timeline tracker (`Requested -> Accepted -> In Progress -> Completed`).
* **Desktop & Tablet Adaptation**: Expands smoothly into collapsible sidebar layouts with multi-column grids.

---

## 🛠️ Technology Stack

* **Backend**: Java 17, Spring Boot 3.3.x, Spring Data JPA, Spring Security, JWT (io.jsonwebtoken 0.12.x), Lombok, Jakarta Validation, Springdoc OpenAPI (Swagger UI).
* **Database**: MySQL 8.4 (with embedded H2 fallback for zero-friction local development & automated tests).
* **Frontend**: React 18, Vite, React Router 6, Axios, Lucide React icons, Canvas Confetti.
* **Location Discovery**: Haversine distance engine calculates exact distance (`2.4 km away`) with radius filters and sorting.

---

## 🚀 Quick Start Guide

### 1. Run Backend (Spring Boot)
```bash
cd backend
mvn spring-boot:run
```
* Backend starts at `http://localhost:8080`
* Swagger UI Docs: `http://localhost:8080/swagger-ui.html`
* Auto-seeds verified providers in Hyderabad, categories, services, and demo accounts!

### 2. Run Frontend (React + Vite)
```bash
cd frontend
npm install
npm run dev
```
* Frontend starts at `http://localhost:5173`

### 3. Run with Docker Compose
```bash
docker-compose up --build
```

---

## 🔑 Pre-Seeded Demo Credentials

| Role | Email | Password | Features |
| :--- | :--- | :--- | :--- |
| **Customer** | `balaji@customer.com` | `Customer@123` | Search, nearby GPS discovery, 6-step booking wizard, timeline tracker, reviews, complaints |
| **Provider (Electrician)** | `electrician@provider.com` | `Provider@123` | Accept/reject booking requests, manage services catalogue, update schedule, reply to reviews |
| **Provider (Plumber)** | `plumber@provider.com` | `Provider@123` | Plumbing offerings, earnings breakdown, booking management |
| **Provider (Cleaning)** | `cleaning@provider.com` | `Provider@123` | Deep cleaning services, schedule manager |
| **Provider (AC Repair)** | `acrepair@provider.com` | `Provider@123` | AC service requests, status updater |
| **Admin** | `admin@servicebooking.com` | `Admin@123` | Analytics dashboard, provider verification approval, user status toggle, complaints resolver |

*(You can also use the 1-click demo login buttons directly on the Sign-In page!)*

---

---

# 🌐 Localised — Complete Connected Workflow & Architecture

The application functions as one connected, reactive ecosystem where **Location controls Discovery → Discovery controls Booking → Booking controls Payment & Tracking → Completion controls Reviews & Earnings → All activity feeds Admin Analytics**.

```text
                    ┌──────────────────────┐
                    │      LOCALiSED       │
                    │ Local Service Market │
                    └──────────┬───────────┘
                               │
              ┌────────────────┼────────────────┐
              │                │                │
          CUSTOMER          PROVIDER          ADMIN
              │                │                │
              └────────────────┼────────────────┘
                               │
                    ┌──────────▼──────────┐
                    │   LOCATION ENGINE   │
                    └──────────┬──────────┘
                               │
                    ┌──────────▼──────────┐
                    │ SERVICE DISCOVERY    │
                    └──────────┬──────────┘
                               │
                    ┌──────────▼──────────┐
                    │ BOOKING ENGINE      │
                    └──────────┬──────────┘
                               │
             ┌─────────────────┼─────────────────┐
             │                 │                 │
          OFFERS            PAYMENT          COMMUNICATION
             │                 │                 │
             └─────────────────┼─────────────────┘
                               │
                    ┌──────────▼──────────┐
                    │ SERVICE TRACKING    │
                    └──────────┬──────────┘
                               │
                    ┌──────────▼──────────┐
                    │ COMPLETION + REVIEW │
                    └─────────────────────┘
```

---

## 📋 Comprehensive Module Workflows

### 1. Customer Registration & Onboarding
* **Flow**: Open App → Register/Login → Enter Name + Mobile + Email + Password → Validation → Create User (Role: `CUSTOMER`) → Profile Created → Location Permission → Active Home.

### 2. Location & Geo-Engine
* **Flow**: Home → Select Location → GPS Coordinates / Search / Area Pick → Reverse Geocoding (`Moosapet / Gachibowli, Hyderabad`) → Set as Active Service Location.
* **Impact**: All provider discovery and distance calculations dynamically recalculate relative to this active coordinate via Haversine formula.

### 3. Service Discovery & Multi-Factor Filtering
* **Backend Query**: `latitude`, `longitude`, `categoryId`, `query` → Distance Filter (`<= serviceRadiusKm`) → Provider Verification Status (`VERIFIED`) → Slot Availability Check → Sorted Nearby Provider List.

### 4. Provider Ranking Algorithms
* Providers sorted by: **Recommended**, **Nearest Distance (km)**, **Top Rated (★)**, **Lowest Price**, and **Earliest Slot**.

### 5. Provider Profile & Service Catalogue
* Rich Profile view: Business Name, Rating & Reviews, Real-Time Distance, Experience, Full Service Menu with Duration & Pricing, Availability Schedule, and One-Tap Booking CTA.

### 6. Provider Registration & Verification Pipeline
* Provider Signup → Business Info & Category Assignment → Price/Duration Setup → Working Hours & Radius → Admin Verification Panel (`VERIFIED` / `REJECTED`) → Active on Marketplace.

### 7. Provider Service & Catalogue Management
* Add/Edit Service → Base Price, Duration (mins), Description, Availability Toggle → Instant marketplace sync.

### 8. Dynamic Availability & Slot Engine
* Provider Working Hours (e.g., 08:00–19:00) minus Existing Bookings & Buffer Intervals → Real-Time Available Time Slots generated for customer selection.

### 9. 6-Step Booking Wizard
* Select Service → Pick Date Card → Select Slot → Confirm Address & Notes → Apply Coupon (e.g. `FIRST150`) → Choose Payment Method (`UPI_DEMO`, `MOCK_CARD`, `CASH_ON_SERVICE`) → Confetti Confirmation.

### 10. Double-Booking Prevention & Concurrency
* Slot availability verified inside `@Transactional` service layer before committing booking. Prevents race conditions and double-allocations.

### 11 & 12. Offers & Coupon Validation Engine
* Validates coupon code (`FIRST150`, `CLEAN20`, `AC100`) against minimum booking, service category, expiry dates, and usage limits → Calculates instant discount.

### 13 & 14. Checkout & Payment Simulation
* Calculates `Base Price - Discount + Taxes (₹36) + Convenience Fee (₹20) = Total Payable`.
* Supports instant Mock UPI, Mock Card, and Pay-after-Service with audit logs.

### 15. Real-Time Booking Status Lifecycle
* Status Progression: `CONFIRMED` → `ACCEPTED` → `PROVIDER_ASSIGNED` → `IN_PROGRESS` (On The Way) → `STARTED` → `COMPLETED` (or `CANCELLED` / `REJECTED`).

### 16, 17 & 20. Live Tracking & Movement Simulation
* Interactive SVG map displaying Provider GPS marker moving along route towards Customer pin.
* Displays dynamic ETA (`15-20 min`), distance remaining, and 6-step progress indicator.

### 18 & 19. In-App Communication (Call & Messaging)
* Dedicated `/messages` module linked to active bookings:
  - 1-on-1 chat threads with service providers.
  - Quick replies ("On my way! 🚗", "Work completed ✅").
  - Simulated real-time provider replies and delivery receipts.
  - Direct Phone & Video call action triggers.

### 21 & 22. Service Completion & Financial Settlement
* Provider marks service complete → Booking state set to `COMPLETED` → Platform Fee deducted → Provider Wallet/Earnings updated → Review prompt triggered.

### 23. Star Rating & Customer Review Loop
* 1 to 5 Star rating + Feedback commentary → Updates provider aggregate rating and recalculates rank.

### 24 & 25. Cancellation & Policy Handling
* Customer/Provider cancels booking with reason → Real-time status update and notification dispatch.

### 26. Real-Time Notification Center
* Event-driven alerts for Booking Confirmation, Provider Acceptance, Status Changes, Offers, and Ticket resolutions.

### 27 & 28. Favorites & Saved Addresses
* Bookmark trusted providers and save multiple addresses (`Home`, `Work`, `Other`) for 1-click checkout.

### 29. Live Debounced Search
* Instant keyword search across service names, categories, and provider business names with location filtering.

### 30, 31 & 32. Admin Operations & Financial Analytics
* **Today's Revenue** metric card, Platform KPI summaries.
* **Quick Actions**: Create Offers, Manage Cities, Provider Coverage Maps, Verify Providers.
* **Customer Support & Complaints Resolver**: Review tickets, update status to `RESOLVED`, and dispatch resolution notes.

---

## 🏛️ Architecture & File Mapping

```text
Spring Boot (Port 8081)                 React 18 + Vite (Port 5173)
├── Security & JWT                     ├── / (Landing Page - Hero, Mockups, Demos)
├── User & Auth Service                ├── /login & /register (Multi-Role Auth)
├── Location & Haversine Engine        ├── /home (Customer Discovery & Categories)
├── Provider & Service Catalogue       ├── /search (Debounced Query & Radius Sort)
├── Availability & Slot Generation     ├── /providers/:id (Profile & Reviews)
├── Booking & Transaction Engine       ├── /book/:pId/service/:sId (6-Step Wizard)
├── Payment & Coupon Verification      ├── /bookings (History & Live SVG Tracker)
├── Messaging & Support Tickets        ├── /messages (1-on-1 In-App Provider Chat)
└── Admin Analytics & Reporting        ├── /provider/dashboard (Job & Earning Hub)
                                       └── /admin/dashboard (Revenue & Approvals)
```

---

## 🧪 Automated Testing

```bash
# Backend unit & integration tests
cd backend
mvn test

# Frontend production build verification
cd frontend
npm run build
```
