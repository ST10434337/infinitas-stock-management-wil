# Authentication

## Overview

IHMS uses Firebase Authentication for both the Web UI and Mobile UI.

Authentication is email/password based. User sessions are protected and unauthenticated users are redirected to the login screen.

---

## Features

### Web

- Firebase Authentication
- Protected routes
- Login
- Logout
- Session persistence
- Authentication error handling

### Mobile

- Firebase Authentication
- Login
- Logout
- Authentication state listener
- User profile loading through Firebase Data Connect

---

## Authentication Flow

1. User enters email and password.
2. Firebase Authentication validates credentials.
3. The application listens for authentication state changes.
4. After successful authentication:
   - Web loads protected routes.
   - Mobile retrieves the authenticated user's profile from Firebase Data Connect.
5. The user can sign out from either application.

---

## Error Handling

The following authentication errors are handled:

| Error | Message |
|--------|---------|
| Invalid credentials | Invalid email or password |
| Too many requests | Please try again later |
| Network error | Check your internet connection |
| Missing IHMS profile | Contact an administrator |

---

## Development

### Firebase Authentication

Ensure the following services are configured:

- Firebase Authentication
- Email/Password provider
- Firebase Data Connect
- Firestore (if applicable)

### Test Account

Create users from the Firebase Console.

No hardcoded demo accounts are included in the application.

---

## Future Improvements

- Remember Me persistence for React Native
- Password reset
- Email verification
- Role-based route protection
- Multi-factor authentication