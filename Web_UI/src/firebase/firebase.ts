import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getDataConnect } from "firebase/data-connect";
import { connectorConfig } from "../dataconnect-generated";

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

export const dataConnect = getDataConnect(
  connectorConfig
);;