# ⚡ Daily Command — Mobile App (React Native / Expo)

iOS & Android habit tracking app — same system as the web version, built with Expo.

---

## 📱 Screens

| Screen | Description |
|---|---|
| **Login** | Enter your name — persisted across sessions |
| **Schedule** | 32 half-hour blocks (5am–9pm), with task, category, done toggle |
| **Goals** | Add/edit goals with progress, milestones, habit science, quotes |
| **Overview** | Stats, weekly chart, category progress, daily inspiration |

---

## 🚀 Quick Start

### 1. Install Node.js
Download from https://nodejs.org (LTS version)

### 2. Install Expo CLI
```bash
npm install -g expo-cli
```

### 3. Install dependencies
```bash
cd daily-command-mobile
npm install
```

### 4. Start the app
```bash
npx expo start
```

### 5. Run on your phone
- Install **Expo Go** from the App Store (iOS) or Play Store (Android)
- Scan the QR code shown in your terminal

---

## 📁 Project Structure

```
daily-command-mobile/
├── App.js                        # Root — navigation + global state
├── app.json                      # Expo configuration
├── package.json                  # Dependencies
├── babel.config.js               # Babel config
└── src/
    ├── screens/
    │   ├── LoginScreen.js        # Name entry screen
    │   ├── ScheduleScreen.js     # Daily time blocks
    │   ├── GoalsScreen.js        # Goal management
    │   └── OverviewScreen.js     # Dashboard & stats
    ├── data/
    │   ├── constants.js          # Theme, categories, time slots
    │   ├── quotes.js             # Motivational quotes by category
    │   └── science.js            # Habit science tips by category
    └── utils/
        └── storage.js            # AsyncStorage helpers
```

---

## 🛠 Tech Stack

- **Expo** ~52 — zero-config React Native toolchain
- **React Navigation** — bottom tab navigation
- **AsyncStorage** — offline data persistence
- **Expo Notifications** — local reminders
- **@expo/vector-icons** — Ionicons

---

## 📦 Build for Production

```bash
# Install EAS CLI
npm install -g eas-cli

# Log in to Expo account
eas login

# Configure build
eas build:configure

# Build for both platforms
eas build --platform all
```

---

## 📄 Licence
MIT
