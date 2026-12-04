# IHMS: Infinitas Health Management System

[![Tests](https://github.com/ST10434337/infinitas-stock-management-wil/actions/workflows/tests.yml/badge.svg)](https://github.com/ST10434337/infinitas-stock-management-wil/actions/workflows/tests.yml)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)
![React Native](https://img.shields.io/badge/React_Native-Expo_SDK_57-000020?logo=expo&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-Auth_%2B_Data_Connect-FFCA28?logo=firebase&logoColor=black)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Data_Connect-4169E1?logo=postgresql&logoColor=white)

A multi-user stock and distribution management system (web and mobile) built for **Infinitas Health**, a South African medical equipment distributor. We built it as our final-year **Work Integrated Learning (WIL)** team project for the BCAD degree in 2026, working from the client's requirements through to delivery.

> [!NOTE]
> **About this repository.** This is my portfolio copy of our team's repository. The original lives in a private course organisation. The full commit history of all five team members is kept here, so every commit is still credited to the person who wrote it. See [The team](#the-team) and [My contribution](#my-contribution).

| | |
| --- | --- |
| **Demo video** | <https://youtu.be/PVkMg6SPCVM> |
| **Deployed web app** | <https://infinitas-health.web.app> (needs an account issued by an administrator; to try it yourself, [run it locally](#run-it-locally)) |
| **Android build** | [Installable APK on Expo](https://expo.dev/accounts/st10434247/projects/IHMS-JS/builds/9ba75d80-aa67-4db0-9fa5-d34ea1e7dfe1) (connects to the live backend, so it also needs an account) |
| **Documentation** | [Final report](Docs/Task3_FinalReport_IHMS_FiveAmigos_Final.pdf) · [User guide](Docs/Infinitas%20Health%20Inventory%20Management%20System%20-%20User%20Guide.pdf) · [ERD](Docs/IHMS%20UPDATED%20ERD.png) |

## What it does

- **Inventory across warehouse locations**, tracked by product, batch, serial number and expiry date, with traceability back to the manufacturer and supplier.
- **Barcode capture on mobile.** Inventory clerks scan GS1 labels with the phone camera to receive stock. The GTIN, batch, expiry and serial number are read from the label and fill in the receiving form.
- **Sales workflow**: hospital orders that deduct stock, quotations and invoices, with **PDF download** for quotations and invoices.
- **Reporting**: inventory valuation (expired or unusable stock excluded), low-stock and expiring-stock indicators on the dashboard, and multi-currency exchange rates.
- **Role-based access control** for five roles (Administrator, Manager, Sales Representative, Inventory Clerk, Supplier Coordinator), enforced in the database layer and in both apps.

## The team

| Name | GitHub |
| --- | --- |
| Luan Da Silva | [ST10444978](https://github.com/ST10444978) |
| Cameron Griffin | [ST10443441](https://github.com/ST10443441) |
| **Christopher Janse van Rensburg** (me) | [ST10434337](https://github.com/ST10434337) |
| Regardt Malan | [ST10434247](https://github.com/ST10434247) |
| Bertha Wolvaardt | [st10397382](https://github.com/st10397382) |

## My contribution

My role was testing, CI/CD and bug fixing, which included building core features that were missing.

- **Testing:** set up Vitest (web) and Jest (mobile), and wrote 54 of the 58 test files ([`Web_UI/test/`](Web_UI/test), [`Mobile_UI/test/`](Mobile_UI/test)).
- **CI/CD:** GitHub Actions workflow that runs the web, mobile and package tests on every push ([`tests.yml`](.github/workflows/tests.yml)).
- **Role-based access:** server-side role checks on database operations, plus matching route guards in both apps ([`dataconnect/example/`](dataconnect/example), [`access.ts`](Web_UI/src/app/access.ts), [`access.js`](Mobile_UI/src/access.js)).
- **Transactional writes:** stock receiving and order creation save in a single transaction ([`inventory_mutations.gql`](dataconnect/example/mutations/inventory_mutations.gql), [`order_mutations.gql`](dataconnect/example/mutations/order_mutations.gql)).
- **Mobile barcode capture:** scans GS1 labels to log incoming stock ([`captureService.js`](Mobile_UI/src/services/captureService.js)).
- **PDF generation:** quotation and invoice PDFs ([`Web_UI/src/quotations/`](Web_UI/src/quotations), [`Web_UI/src/invoices/`](Web_UI/src/invoices)).
- **Emulator setup:** local Firebase backend with seeded test accounts and data ([`scripts/emulator/`](scripts/emulator)).

## Tech stack

| Layer | Technologies |
| --- | --- |
| Web | React 18, Vite, TypeScript, Tailwind CSS, Radix UI / shadcn, MUI, React Router, `@react-pdf/renderer`, `html5-qrcode` |
| Mobile | React Native, Expo SDK 57, Expo Camera, React Navigation, React Native Paper |
| Backend | Firebase Authentication, Firebase Data Connect (GraphQL over PostgreSQL), Firebase Hosting |
| Shared | `@ihms/barcode`: GS1 barcode parsing and GTIN validation (TypeScript) |
| Testing and CI | Vitest, Jest (`jest-expo`), Testing Library, Node test runner, GitHub Actions |

## Project structure

```text
Web_UI/           React + Vite web app
Mobile_UI/        React Native (Expo) mobile app
packages/barcode/ Shared GS1 barcode parsing library
dataconnect/      Database schema (schema/) and GraphQL queries and mutations (example/)
scripts/          Emulator seeding and launch scripts, admin setup
Docs/             Report, user guide, ERD and guides
```

It is an npm workspace, so a single `npm install` at the root installs everything.

## Run it locally

You need **Node.js 22 LTS or newer**. The commands below are for PowerShell. On macOS or Linux, use the alternatives noted.

### 1. Install and run the tests

```powershell
git clone https://github.com/ST10434337/infinitas-stock-management-wil.git
cd infinitas-stock-management-wil
npm ci
npm test
```

`npm test` runs about 1,070 tests across the web, shared-package, mobile and script suites. You can also run them separately with `npm run test:web`, `npm run test:packages`, `npm run test:mobile` and `npm run test:scripts`.

### 2. Run the app against a local backend (no Firebase account needed)

The apps can connect to the **Firebase Emulator Suite** instead of the live project. Everything runs on your machine with seeded test data. The first start downloads the emulator binaries.

**a) Create the local demo settings file** (it is git-ignored). This command fills in a local-only password for the demo accounts:

```powershell
(Get-Content scripts/emulator/.env.demo.example) -replace 'replace-with-local-password','demo-pass-123' -replace 'replace-with-pc-ip','127.0.0.1' | Set-Content scripts/emulator/.env.demo
```

macOS or Linux: `sed -e 's/replace-with-local-password/demo-pass-123/' -e 's/replace-with-pc-ip/127.0.0.1/' scripts/emulator/.env.demo.example > scripts/emulator/.env.demo`

**b) Terminal 1: start the emulators** and leave them running:

```powershell
npx -y firebase-tools@15.31.0 emulators:start --config emulators.json --only auth,dataconnect --project infinitas-health
```

**c) Terminal 2: seed the data and start the web app:**

```powershell
npm run seed:emu-demo
$env:VITE_FIREBASE_EMULATOR_HOST="127.0.0.1"; npm run dev
```

macOS or Linux: `npm run seed:emu-demo && VITE_FIREBASE_EMULATOR_HOST=127.0.0.1 npm run dev`

Open the printed `http://localhost:...` address and sign in:

| Account | Password | Role |
| --- | --- | --- |
| `emu@test.com` | `dev123` | Administrator |
| `manager@ihms.test` | `demo-pass-123` | Manager |
| `sales.rep@ihms.test` | `demo-pass-123` | Sales Representative |
| `inventory.clerk@ihms.test` | `demo-pass-123` | Inventory Clerk |
| `supplier.coordinator@ihms.test` | `demo-pass-123` | Supplier Coordinator |

Sign in with different roles to see RBAC change the available pages. These accounts exist only in your local emulator. If you'd rather skip the settings file, `npm run seed:emu-simple` creates just the administrator and reference data, with no stock.

Emulator data is temporary, so re-run the seed after every emulator restart. The emulators use ports 9099, 9399 and 5432 (embedded PostgreSQL), so stop any local PostgreSQL server first.

**Mobile (optional).** Install Expo Go on a phone on the same Wi-Fi network. Set `DEMO_MOBILE_HOST` in `scripts/emulator/.env.demo` to your PC's Wi-Fi IPv4 address (use `10.0.2.2` for an Android emulator), then run `npm run emu:start` to start web and mobile together, and scan the QR code. The [emulator guide](Docs/FIREBASE-EMULATOR-GUIDE.md) covers the details and troubleshooting.

## Documentation

- [Firebase emulator testing and live deployment guide](Docs/FIREBASE-EMULATOR-GUIDE.md)
- [Mobile Data Connect guide](Docs/MOBILE-DATA-CONNECT-GUIDE.md)
- [Authentication](Docs/authentication.md)
- [Admin setup](scripts/admin-setup/README.md)

## References

<details>
<summary>Sources referenced in the code (Harvard style, as submitted)</summary>

1. React Navigation. (2026a). Drawer Navigation. Available at: <https://reactnavigation.org/docs/drawer-navigator/>. Accessed 13 June 2026.
2. Expo. (2026). Expo Vector Icons. Available at: <https://docs.expo.dev/guides/icons/>. Accessed 13 June 2026.
3. Firebase. (2026a). Add Firebase to your JavaScript project. Available at: <https://firebase.google.com/docs/web/setup>. Accessed 13 June 2026.
4. Firebase. (2026b). JavaScript API reference - @firebase/auth. Available at: <https://firebase.google.com/docs/reference/js/auth>. Accessed 13 June 2026.
5. React. (2026a). useEffect. Available at: <https://react.dev/reference/react/useEffect/>. Accessed 15 June 2026.
6. React Navigation. (2026b). Navigation Container. Available at: <https://reactnavigation.org/docs/navigation-container/>. Accessed 16 June 2026.
7. Firebase. (2026c). Manage Users in Firebase. Available at: <https://firebase.google.com/docs/auth/web/manage-users>. Accessed 5 July 2026.
8. React. (2026b). useState. Available at: <https://react.dev/reference/react/useState>. Accessed 16 June 2026.

Further references for individual files are in the code comments next to the code they apply to.

</details>
