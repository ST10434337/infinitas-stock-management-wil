import { initializeApp } from "firebase/app";
import { connectAuthEmulator, getAuth } from "firebase/auth";
import { connectDataConnectEmulator, getDataConnect } from "firebase/data-connect";
import { connectorConfig, dataConnectSettings } from "@dataconnect/generated";

const firebaseConfig = {

  apiKey: "AIzaSyAOv40Td_x5zDvM9XmTNIYrIrCenNISQtM",

  authDomain: "infinitas-health.firebaseapp.com",
  projectId: "infinitas-health",
  storageBucket: "infinitas-health.firebasestorage.app",
  messagingSenderId: "151356711959",
  appId: "1:151356711959:web:aea761a5be35ae49262852",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);

// The generated cache settings keep a separate Data Connect cache per signed-in user, so one account's results are never served to the next
// That cache hashes its key with Web Crypto, which browsers only offer on https or localhost, so elsewhere the plain cache is kept
export const dataConnect = getDataConnect(
  connectorConfig,
  globalThis.crypto?.subtle ? dataConnectSettings : undefined
);

// Vite exposes VITE_ environment variables to client code (Vite, n.d.)
// Off by default: the host setting connects Auth and Data Connect locally (Firebase, n.d.)a (Firebase, n.d.)b
// Setup and switching back to live Firebase: Docs/FIREBASE-EMULATOR-GUIDE.md
const emulatorHost = import.meta.env.VITE_FIREBASE_EMULATOR_HOST;
if (emulatorHost) {
  connectAuthEmulator(auth, `http://${emulatorHost}:9099`, { disableWarnings: true });
  connectDataConnectEmulator(dataConnect, emulatorHost, 9399);
  console.warn(`Using the Firebase emulators at ${emulatorHost}, not the live infinitas-health project`);
}

// Firebase, n.d.a. Connect your app to the Authentication Emulator. [online] Available at: <https://firebase.google.com/docs/emulator-suite/connect_auth> [Accessed 25 October 2026].
// Firebase, n.d.b. Use the SQL Connect emulator for CI/CD. [online] Available at: <https://firebase.google.com/docs/sql-connect/data-connect-emulator-suite> [Accessed 25 October 2026].
// Vite, n.d. Env variables and modes. [online] Available at: <https://vite.dev/guide/env-and-mode> [Accessed 25 October 2026].
