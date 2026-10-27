import { initializeApp } from "firebase/app";
import { connectAuthEmulator, getAuth } from "firebase/auth";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { connectDataConnectEmulator, getDataConnect } from "firebase/data-connect";
import { connectorConfig, dataConnectSettings } from "@dataconnect/generated";


// Creates a Firebase application instance  that uses the project configuration.
// The exported instance can be used by login, logout and authentication.
// (Firebase, 2026a)

const firebaseConfig = {

  apiKey: "AIzaSyAOv40Td_x5zDvM9XmTNIYrIrCenNISQtM",

  authDomain: "infinitas-health.firebaseapp.com",

  projectId: "infinitas-health",

  storageBucket: "infinitas-health.firebasestorage.app",

  messagingSenderId: "151356711959",

  appId: "1:151356711959:web:aea761a5be35ae49262852"

};


export const app = initializeApp(firebaseConfig);

// (Firebase, 2026b)
// Firebase Authentication is implemented using Firebase Authentication JavaScript SDK.

export const auth = getAuth(app);

// The generated cache settings keep a separate Data Connect cache per signed-in user, so one account's results are never served to the next
// That cache hashes its key with Web Crypto, which phones (Hermes) and plain-http browsers lack, so there the plain cache is kept
export const dataConnect = globalThis.crypto?.subtle
  ? getDataConnect(app, connectorConfig, dataConnectSettings)
  : getDataConnect(app, connectorConfig);

// Expo exposes EXPO_PUBLIC_ environment variables to client code (Expo, n.d.).
// Off by default: the host setting connects Auth and Data Connect locally (Firebase, n.d.)a (Firebase, n.d.)b.
// Setup and switching back to live Firebase: Docs/FIREBASE-EMULATOR-GUIDE.md
const emulatorHost = process.env.EXPO_PUBLIC_FIREBASE_EMULATOR_HOST;
if (emulatorHost) {
  connectAuthEmulator(auth, `http://${emulatorHost}:9099`, { disableWarnings: true });
  connectDataConnectEmulator(dataConnect, emulatorHost, 9399);
  console.warn(`Using the Firebase emulators at ${emulatorHost}, not the live infinitas-health project`);
}

// Expo, n.d. Environment variables in Expo. [online] Available at: <https://docs.expo.dev/guides/environment-variables/> [Accessed 25 October 2026].
// Firebase, 2026a. Add Firebase to your Java Script project. [online] Available at: <https://firebase.google.com/docs/web/setup> [Accessed 13 June 2026].
// Firebase, 2026b. JavaScript API reference - @firebase/auth. [online] Available at: <https://firebase.google.com/docs/reference/js/auth> [Accessed 13 June 2026].
// Firebase, n.d.a. Connect your app to the Authentication Emulator. [online] Available at: <https://firebase.google.com/docs/emulator-suite/connect_auth> [Accessed 25 October 2026].
// Firebase, n.d.b. Use the SQL Connect emulator for CI/CD. [online] Available at: <https://firebase.google.com/docs/sql-connect/data-connect-emulator-suite> [Accessed 25 October 2026].
