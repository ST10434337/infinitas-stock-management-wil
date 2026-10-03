import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getDataConnect } from "firebase/data-connect";
import { connectorConfig } from "@dataconnect/generated";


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

export const dataConnect = getDataConnect(app, connectorConfig);