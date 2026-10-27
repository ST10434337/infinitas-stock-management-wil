# Create an administrator

Creates an active administrator in the live Firebase project configured in `.firebaserc` and `dataconnect/dataconnect.yaml`. No existing application administrator is needed.

## Setup

Use Node.js 22.16+ or 24+. Firebase Authentication, the Data Connect schema, and authorized Google Application Default Credentials must already be configured. A Firebase CLI login alone does not configure these credentials. See [Firebase's setup guide](https://firebase.google.com/docs/admin/setup) if needed.

From the repository root:

```powershell
npm install
if (-not (Test-Path scripts/admin-setup/.env)) { Copy-Item scripts/admin-setup/.env.example scripts/admin-setup/.env }
```

Edit `scripts/admin-setup/.env` with the name, surname, email and password. Username is optional. Use a password of at least six characters; keep passwords containing spaces or `#` in quotes. The `.env` is ignored by Git.

## Create the admin

```powershell
npm run setup:admin
```

After success, sign in to either app with the configured email and password.

If the email or username already exists, nothing is changed. Update the details in `.env` to create a different administrator. If profile creation fails, the script attempts to remove the new Auth account and reports the result.

This command is live-only. Use the separate local seed scripts for emulation; clear any Firebase emulator host variables from your shell before running it.

## Tests

```powershell
npm run test:scripts
```

The admin setup tests use mocks and create no Firebase accounts.
