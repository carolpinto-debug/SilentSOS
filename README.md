# SilentSOS
### Tap instead of talk, in an emergency.

A safety-focused full-stack application designed to make emergency assistance, personal medical information, and bystander guidance more accessible when time and communication matter.

SilentSOS brings emergency alerts, location context, emergency contacts, first-aid guidance, and preparedness tools together in one application.

**Emergency Alerts · Medical Context · Bystander Guidance · Emergency Readiness**

---

## Overview

SilentSOS is a full-stack emergency assistance application built around a simple idea: accessing essential help and communicating important information should be as straightforward as possible during an emergency.

Users can trigger a Medical or Safety alert, access their medical profile, manage emergency contacts, view condition-specific first-aid guidance, find nearby emergency facilities, and use additional emergency-readiness tools.

The project combines a React frontend with a Node.js backend, integrating authentication, location-aware features, database-backed workflows, and emergency information retrieval.

> **Project status:** Development project. SilentSOS is not a certified emergency response system and should not be relied upon as a replacement for official emergency services.

---

## Features

### Emergency Alerts
- Medical and Safety alert workflows
- Emergency contact management
- Location sharing and location updates during active alerts
- Active alert management and cancellation
- Searchable alert history

### Personal Medical Profile
- Blood group and medical conditions
- Allergies and medications
- Personal medical information for emergency reference
- Preferred language settings

### First-Aid & Bystander Guidance
- Condition-specific first-aid instructions
- Symptom-based condition search
- Medical information designed for bystander access
- Nearby hospital and police directory
- Hospital ranking based on distance and specialty relevance

### Emergency Readiness
- Personal emergency plans
- Journey planning with estimated arrival time
- Manual safe-arrival check-ins
- Trusted-contact association
- Custom distress phrases and emergency messages

### Resilience & Accessibility
- Cached emergency guidance for offline access
- Offline keyword-based first-aid search
- Location-aware functionality
- English, Kannada, and Hindi language settings
- Keyboard focus support
- Reduced-motion support

---

## Application Flow

1. **Authentication** — Create an account or sign in.
2. **Emergency activation** — Initiate an SOS alert and confirm the action.
3. **Alert classification** — Choose between Medical and Safety assistance.
4. **Emergency information** — Access medical details, contacts, and relevant guidance.
5. **Location context** — Retrieve location information and nearby emergency facilities.
6. **Bystander assistance** — Display first-aid instructions and essential medical information.
7. **Alert management** — Monitor and cancel an active alert when appropriate.

---

## System Architecture

```mermaid
flowchart TD
    A[User] --> B[React Web Application]

    B --> C[Authentication & User Interface]
    B --> D[Emergency Alert Workflows]
    B --> E[Medical Profile & Contacts]
    B --> F[First-Aid & Symptom Search]
    B --> G[Emergency Readiness]
    B --> H[Offline Guidance Cache]

    C --> I[Express REST API]
    D --> I
    E --> I
    F --> I
    G --> I

    I --> J[JWT Authentication]
    I --> K[Application Logic]
    K --> L[SQLite Database]
    K --> M[Emergency Reference Data]
    K --> N[TF-IDF Symptom Retrieval]

    K --> O[Geolocation Services]
    K --> P[Optional SMS Integration]
```

### Architecture Overview

- **Frontend:** React application for user interaction, authentication, alert workflows, and emergency information.
- **Backend:** Express API for authentication, application logic, alert management, medical profiles, contacts, and emergency features.
- **Database:** SQLite for persistent application data.
- **Authentication:** JWT-based authentication with bcrypt password hashing.
- **Symptom retrieval:** Lightweight TF-IDF and cosine similarity-based text matching with synonym expansion.
- **Location:** Browser geolocation for location-aware emergency functionality.
- **Notifications:** Optional Twilio integration for SMS notifications.
- **Offline support:** Cached emergency information and a locally available English first-aid reference.

---

## Technology Stack

| Area | Technologies |
|---|---|
| Frontend | React 19, Vite, React Router |
| UI & Styling | Tailwind CSS |
| Backend | Node.js, Express |
| Database | SQLite, better-sqlite3 |
| Authentication | JWT, bcrypt |
| Search & Retrieval | TF-IDF, cosine similarity, synonym expansion |
| Location | Browser Geolocation API |
| Notifications | Twilio SMS integration (optional) |
| Offline Support | Cached client-side guidance, local JSON reference |
| Development | npm, Git |

---

## Project Structure

```text
SilentSOS/
│
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── utils/
│   │   ├── data/
│   │   ├── db/
│   │   ├── index.js
│   │   ├── schema.js
│   │   └── seed.js
│   └── .env.example
│
├── client/
│   ├── public/
│   │   └── emergency-guidance.en.json
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   └── utils/
│   └── .env.example
│
├── package.json
└── README.md
```

---

## Getting Started

### Prerequisites

- Node.js
- npm
- A modern web browser

### 1. Clone the repository

```bash
git clone https://github.com/carolpinto-debug/SilentSOS.git
cd SilentSOS
```

### 2. Install dependencies

```bash
npm run install:all
```

### 3. Configure environment variables

Create environment files using the provided examples.

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

Configure the required environment variables in the server configuration.

Twilio credentials are optional. Without valid Twilio configuration, SMS notifications are simulated rather than delivered.

### 4. Start the application

```bash
npm run dev
```

The application runs locally at:

- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:5000

The database is initialized and seeded automatically during startup.

### 5. Location permissions

Allow browser location access to use location-aware features. If location access is unavailable, the application uses its configured fallback location for certain features.

---

## Core Modules

| Module | Responsibility |
|---|---|
| Authentication | Registration, login, session identity and protected access |
| Medical Profile | Personal medical information for emergency reference |
| Emergency Contacts | Contact creation, management and alert-related communication |
| Alert Management | Alert creation, status, location updates and cancellation |
| Bystander Mode | Medical context and first-aid information |
| Symptom Search | Text-based condition retrieval |
| Emergency Directory | Nearby hospitals and police facilities |
| Emergency Plans | Personal emergency preparation and step-based plans |
| Journey Check-ins | Journey tracking and manual safe-arrival confirmation |
| Distress Phrases | User-configured phrases and associated emergency messages |
| Alert History | Retrieval of previous alerts |
| Offline Guidance | Cached emergency reference and offline search |

---

## API Overview

The backend exposes REST endpoints grouped around the application's core functionality.

| Endpoint Group | Functionality |
|---|---|
| Authentication | Registration, login and current-user information |
| Profile | Retrieve and update medical profile |
| Contacts | Retrieve, add and remove emergency contacts |
| Alerts | Create alerts, retrieve active alerts, update location, cancel alerts and access history |
| Directory | Nearby emergency facilities and ranked hospital results |
| First Aid | Condition information, symptom search and guidance retrieval |
| Emergency Plans | User-specific emergency plans |
| Journeys | Journey creation, safe-arrival check-ins and cancellation |
| Distress Phrases | Custom emergency phrases and message configuration |

---

## Symptom Search

SilentSOS uses a lightweight text retrieval approach to match symptom descriptions with relevant emergency-reference conditions.

The search implementation combines:

- TF-IDF text weighting
- Cosine similarity
- Synonym expansion
- Relevance-based retrieval
- Match-quality labels

Search results include match-quality indicators such as strong match, possible match, and low confidence.

These scores represent text-matching relevance and **are not clinical probabilities, diagnostic confidence, or medical assessments**.

---

## Offline Considerations

SilentSOS includes limited offline support for emergency-reference information.

- Cached medical and emergency information
- Offline first-aid reference data
- Keyword-based offline lookup
- Access to previously loaded emergency information

Offline functionality is limited to content available locally on the device. Features that depend on the backend, live location, SMS delivery, or external connectivity may not work offline.

---

## Notifications

Emergency contact notifications can be configured through Twilio integration.

- With Twilio configured, the application can attempt SMS delivery.
- Without Twilio credentials, notification behavior is simulated and recorded within the application.

Simulated notifications should not be interpreted as messages delivered to real emergency contacts.

---

## Safety & Limitations

SilentSOS is a student-developed software project. Several features require additional engineering and validation before real-world emergency use.

- **Not a verified emergency dispatch service:** It does not directly guarantee emergency-service response.
- **SMS delivery:** Delivery depends on external provider configuration, network availability, and provider response.
- **Location accuracy:** Browser geolocation availability and accuracy depend on the device, permissions, and environment.
- **Emergency directory:** Facility data is informational and may be incomplete, outdated, or inaccurate.
- **Symptom retrieval:** Search is based on text similarity and heuristic matching, not clinical diagnosis.
- **First-aid information:** Guidance is limited to the available reference content and requires qualified medical review.
- **Journey monitoring:** Safe-arrival confirmation is manual. Automatic background escalation and scheduled missed-check-in alerts are not implemented.
- **Distress phrases:** User-configured phrases are not continuously monitored or automatically detected.
- **Offline support:** Only selected locally cached content is available offline.
- **Language support:** Language settings do not guarantee complete translation or medically validated guidance across all languages.
- **Browser lifecycle:** Background timers and location updates may be interrupted when a browser tab or device is suspended.

The application is intended for development, demonstration, and further engineering—not as a replacement for verified emergency services, medical professionals, or validated safety systems.

---

## Future Improvements

- Reliable SMS delivery tracking and notification status
- Automated journey escalation and missed check-in handling
- Verified and regularly updated emergency facility data
- Expanded multilingual emergency guidance
- Improved offline coverage
- More robust testing across devices and network conditions
- Security, privacy, and production-readiness evaluation
- Accessibility testing for emergency workflows

---

## License

This repository is available for educational and development purposes. Refer to the repository license for permitted use.

---

**Built as an exploration of emergency-focused software design, location-aware applications, information retrieval, and human-centered technology.**
