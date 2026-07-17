# IHMS


**Infinitas Health Management System**

## Prerequisites

Before getting started, install the following:

* Visual Studio Code
* Node.js (Latest LTS)
* Expo SDK **54**
* **Expo Go** (Android/iOS) for testing on a physical device

## Firebase

The project uses:

* **Firebase Authentication** (Email/Password)
* **Firebase SQL Connect** (PostgreSQL)

### Current Status

* ✅ Firebase project created
* ✅ Firebase Authentication configured
* ✅ Firebase SQL Connect configured
* ✅ Initial database schema created

### Connecting Your Application

1. Install the Firebase SDK.

```bash
npm install firebase
```

2. Register your application in **Firebase Console → Project Settings → Your Apps**.

3. Copy the generated Firebase configuration into your application.

4. Initialize Firebase.

```ts
import { initializeApp } from "firebase/app";

const app = initializeApp(firebaseConfig);
```

5. Configure the SQL Connect SDK.

```bash
firebase init dataconnect
```

Generate the client SDK after defining or updating the GraphQL schema and operations.
