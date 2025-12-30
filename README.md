# P2P Chat - Scam Simulation Screen

A React Native/Expo application that simulates a crypto P2P chat screen showing a scammer-vendor interaction. Built for ad video purposes.

## Features

- **Animated Typing Indicators**: Realistic typing animation when scammer is responding
- **Countdown Timer**: Payment timer that counts down from 12:24
- **Interactive Chat**: Users can type messages, scammer responds automatically
- **Mixed Conversation Flow**: Combination of timed and user-triggered scammer responses
- **Nigerian English Style**: Authentic Nigerian Pidgin English messages
- **Dark Theme UI**: Professional dark theme matching crypto trading apps

## Setup

1. Install dependencies:
```bash
npm install
```

2. Start the Expo development server:
```bash
npm start
```

3. Run on your preferred platform:
- Press `i` for iOS simulator
- Press `a` for Android emulator
- Scan QR code with Expo Go app on your device

## Project Structure

```
p2p-chat/
├── App.tsx                 # Root component
├── src/
│   └── screens/
│       └── ScamChatScreen.tsx  # Main chat screen
├── package.json
├── app.json
└── tsconfig.json
```

## Conversation Flow

1. Initial user message appears on mount
2. Scammer responds automatically after 2 seconds (timed)
3. User can type and send messages
4. Scammer responds to user messages with appropriate delays (user-triggered)
5. Additional scammer messages appear based on conversation state

## Technologies

- React Native
- Expo
- TypeScript
- @expo/vector-icons

