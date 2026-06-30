# IHMS
Invinitas Health Management System

Download VS Code (for Development)
Use SDK 54 
For Testing on a Android Phone: Google Play Store => Expo Go

Firebase Setup

The project uses Firebase Authentication (Email/Password) for user authentication and Firebase SQL Connect (PostgreSQL) as the database backend.

Current Status
✅ Firebase project created
✅ Firebase Authentication configured (Email/Password)
✅ Firebase SQL Connect configured
✅ Initial database schema created
Connecting Your Application
Install the Firebase SDK.
npm install firebase
Register your application in the Firebase Console (Project Settings → Your Apps) and copy the Firebase configuration.
Initialize Firebase in your application.
import { initializeApp } from "firebase/app";

const app = initializeApp(firebaseConfig);
Configure the generated SQL Connect SDK after running firebase init dataconnect and generating the client for your application.
