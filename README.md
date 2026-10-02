# IHMS


**Infinitas Health Management System**

IHMS (Infinitas Health Management System) is a stock and distribution management application developed specifically for Infinitas Health and is suitable to use within the South African medical industry. The application is developed as part of a group project for final-year BCAD students. The system provides both web and mobile device users with an Interface that is supporteed by Firebase services.

## Project Structure

The repository includes a workspace-based project that contains:

* Mobile_UI - React Native mobile application built using Expo.
* Web_UI - React web application built with Vite.
* packages - There are shared project packages and functionality.
* Docs - This includes project documentation and guides.

## Key Technologies

### Mobile Application

The mobile application is developed using:
* React Native
* Expo SDK 57
* Firebase
* Firebase Authentication
* Firebase Data Connect
* React Navigation
* React Native Paper
* Expo Camera
* AsyncStorage
* React Native Vector Icons

### Web Application

The web application is developed using:
* React
* Vite
* Firebase
* Firebase Data Connect
* Material UI (MUI)
* Radix UI
* Tailwind CSS
* Axois
* Vitest


## Prerequisites

Before getting started, install the following:

* Visual Studio Code
* Node.js (Latest LTS recommended)
* npm
* Expo SDK **57**
* **Expo Go** (Android/iOS) for testing on a physical device

## Firebase

The project uses:

* **Firebase Authentication** (Email/Password)
* **Firebase SQL Connect** (PostgreSQL)
* Firebase configuration is located within the relevant application     source files and generated Data Connect configuration.

## Installation

Clone the repository and navigate to the project directory:

git clone **<[repository url](https://github.com/EMGPPT/insy7315-2026-poe-task-2-group-6.git)>**
cd <folder>

Install the project dependencies:

npm install

The repository uses npm workspaces for the mobile application, web application and shared packages.

## Running the Mobile Application

Navigate to the mobile application:

cd Mobile_UI

Start the Expo development server:

npm start

The app can be opened using Expo Go on a compatible physical device.

The following scripts are also available:

npm run android
npm run ios
npm run web

## Running the Web Application

From the repository root, the web app can be started using:

npm run dev

Alternatively, navigate to the Web_UI directory and run:

npm run dev

The production build can be generated using:

npm run build

## Testing

The project uses Vitest for automated testing.

From the repository root:

npm test

Web-specific tests can be run using:
npm run test:web

Barcode/package tests can ber un using:

npm test: barcode

The web application also provides a watch mode for tests:

cd Web_UI
npm run test:watch

## References

* 1.) React Navigation. (2026a). Drawer Navigation. 
    Available at: <https://reactnavigation.org/docs/drawer-navigator/> 
    Accessed 13 June 2026.

* 2.) Expo. (2026). Expo Vector Icons. 
    Available at: <https://docs.expo.dev/guides/icons/>
    Accessed 13 June 2026.

* 3.) Firebase. (2026a). Add Firebase to your Java Script project. 
    Available at: <https://firebase.google.com/docs/web/setup>
    Accessed 13 June 2026.

* 4.) Firebase. (2026b). JavaScript API reference - @firebase/auth.
    Available at: <https://firebase.google.com/docs/reference/js/auth>
    Accessed 13 June 2026.

*

