# Fleet Management Console

A modern, Samsara-inspired fleet management platform built with React, TypeScript, Firebase, and Leaflet. Features real-time vehicle tracking, telemetry simulation, and comprehensive fleet operations management.

![Fleet Management Console](https://img.shields.io/badge/Status-Production-success)
![TypeScript](https://img.shields.io/badge/TypeScript-5.6-blue)
![React](https://img.shields.io/badge/React-19.0-61dafb)
![Firebase](https://img.shields.io/badge/Firebase-11.1-orange)

## 🚀 Live Demo

**Production URL**: [https://fleetmanagement02-8ae35.web.app](https://fleetmanagement02-8ae35.web.app)

## ✨ Features

### Core Functionality
- 🗺️ **Live Map Tracking** - Real-time vehicle positions with Leaflet maps
- 🚍 **100 Vehicle Fleet** - Realistic simulation of 100 buses in Manaus, Brazil
- 📊 **Fleet Activity Dashboard** - KPIs, alerts, and activity monitoring
- 🏢 **Company Profile Management** - Customizable company info and logo
- 🔐 **Google Authentication** - Secure sign-in with Firebase Auth

### Advanced Features
- 🎯 **Realistic Telemetry Simulation**
  - Random starting positions for each vehicle
  - Dynamic update intervals (1.5-3 seconds per vehicle)
  - Occasional pauses (simulating traffic lights/stops)
  - Dynamic status changes (On Route, Delayed, Idle)
  - Variable speeds based on status (0-65 kph)
  
- 🗺️ **Smart Map Features**
  - Marker clustering for performance
  - Street-following routes using OSRM API
  - Vehicle detail panels with real-time data
  - Status-based color coding
  - Smooth interpolated movement

- 🎨 **Modern UI/UX**
  - Samsara-inspired design
  - Apple-style design tokens
  - Glassmorphic floating panels
  - Responsive layout
  - Dark theme

## 🛠️ Tech Stack

### Frontend
- **React 19** - UI framework
- **TypeScript 5.6** - Type safety
- **Vite 7** - Build tool
- **Leaflet** - Interactive maps
- **Supercluster** - Marker clustering

### Backend
- **Firebase Firestore** - Real-time database
- **Firebase Auth** - Authentication
- **Firebase Hosting** - Static hosting
- **Firebase Functions** - Serverless backend

### Development
- **ESLint** - Code linting
- **Vitest** - Unit testing
- **JSDOM** - DOM testing

## 📦 Installation

### Prerequisites
- Node.js 20+
- npm or yarn
- Firebase CLI (`npm install -g firebase-tools`)
- Firebase project with Firestore and Authentication enabled

### Setup

1. **Clone the repository**
```bash
git clone <your-repo-url>
cd FleetManagement02
```

2. **Install dependencies**
```bash
npm install
```

3. **Configure Firebase**

Create a `.env` file in the root directory:
```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
VITE_FIREBASE_MEASUREMENT_ID=your_measurement_id
```

4. **Set up service account** (for scripts)

Download your Firebase Admin SDK service account JSON from Firebase Console and save it to:
```
Google Application Credential/fleetmanagement02-8ae35-firebase-adminsdk-fbsvc-ed39b4a3fa.json
```

Set the environment variable:
```bash
export GOOGLE_APPLICATION_CREDENTIALS="/path/to/serviceAccount.json"
```

5. **Initialize Firebase**
```bash
firebase login
firebase init
```

## 🚀 Development

### Start dev server
```bash
npm run dev
```

### Build for production
```bash
npm run build
```

### Run tests
```bash
npm run test
```

### Lint code
```bash
npm run lint
```

### Type check
```bash
npm run typecheck
```

## 📊 Data Management

### Seed Firestore with initial data
```bash
npm run seed:data
```

### Generate realistic routes (100 vehicles)
```bash
npx tsx scripts/generateRealisticRoutes.ts
```

### Run telemetry simulation
```bash
npm run simulate:telemetry -- ./data/telemetryRoutes.json
```

The simulator will:
- Start each vehicle at a random position
- Update positions every 1.5-3 seconds (varies per vehicle)
- Occasionally pause vehicles (5% chance)
- Randomly change status between On Route/Delayed (3% chance)
- Adjust speed based on status (0-65 kph)

## 🚢 Deployment

### Deploy to Firebase Hosting
```bash
npm run build
firebase deploy --only hosting
```

### Deploy Firestore rules
```bash
firebase deploy --only firestore:rules
```

### Deploy Cloud Functions
```bash
cd functions
npm run build
firebase deploy --only functions
```

## 📁 Project Structure

```
FleetManagement02/
├── src/
│   ├── components/          # React components
│   │   ├── auth/           # Authentication components
│   │   ├── dashboard/      # Dashboard components
│   │   ├── layout/         # Layout components
│   │   └── settings/       # Settings components
│   ├── lib/
│   │   ├── auth/           # Auth context and providers
│   │   ├── data/           # Data hooks and types
│   │   ├── firebase/       # Firebase configuration
│   │   └── ui/             # UI theme and tokens
│   ├── App.tsx             # Main application component
│   └── main.tsx            # Application entry point
├── scripts/
│   ├── generateRealisticRoutes.ts  # Generate OSRM routes
│   ├── seed.ts                     # Seed Firestore data
│   └── simulateTelemetry.ts        # Real-time telemetry simulator
├── data/
│   ├── dashboardSeed.json          # Initial dashboard data
│   └── telemetryRoutes.json        # Vehicle routes (100 vehicles)
├── functions/                       # Firebase Cloud Functions
├── firestore.rules                  # Firestore security rules
├── firebase.json                    # Firebase configuration
└── package.json

```

## 🔐 Security

- **Authentication**: Google Sign-In required for all access
- **Firestore Rules**: Authenticated users can read/write company profile
- **Service Account**: Never commit service account JSON to Git
- **Environment Variables**: Stored in `.env` (gitignored)

## 🗺️ Map Data

- **Location**: Manaus, Brazil (urban core)
- **Routes**: 20 realistic bus routes using OSRM API
- **Vehicles**: 100 buses distributed across routes
- **Waypoints**: 11,060 interpolated positions for smooth movement
- **Update Frequency**: 1.5-3 seconds per vehicle (randomized)

## 📈 Performance

- **Code Splitting**: Vendor, Firebase, and Leaflet chunks
- **Marker Clustering**: Handles 100+ markers efficiently
- **Debounced Updates**: 100ms debounce on position updates
- **Optimized Bundle**: ~750KB total (gzipped: ~230KB)

## 🧪 Testing

Run unit tests:
```bash
npm run test
```

Current test coverage:
- Status color mapping
- Data utilities
- Component rendering (planned)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'feat: add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is private and proprietary.

## 🙏 Acknowledgments

- Design inspired by [Samsara](https://www.samsara.com/)
- Map tiles from [OpenStreetMap](https://www.openstreetmap.org/)
- Routing powered by [OSRM](http://project-osrm.org/)
- Icons and UI patterns from Apple Human Interface Guidelines

## 📞 Support

For issues or questions, please open an issue in the repository.

---

**Built with ❤️ using React, TypeScript, and Firebase**

