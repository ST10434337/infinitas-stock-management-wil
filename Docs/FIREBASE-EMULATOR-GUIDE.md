# Firebase emulator testing and live deployment

Use the Firebase Authentication and Data Connect emulators to test locally before changing the live `infinitas-health` backend. This guide uses Windows PowerShell. Run Firebase and seed commands from the repository root, where `emulators.json`, `firebase.json` and `scripts/` are located.

The backend connection setup follows Firebase emulator guidance (Firebase, n.d.)a (Firebase, n.d.)e.

The Firebase emulators run backend services on your PC. They are separate from an Android device emulator: you can use this local backend with a physical phone running Expo Go or with an Android virtual device.

## Contents

- [Start here: setup once, then use two terminals](#start-here-setup-once-then-use-two-terminals)
- [Prerequisites and configuration](#prerequisites-and-configuration)
- [Start Auth and Data Connect](#start-auth-and-data-connect)
- [Seed the Demo accounts and reference data](#seed-the-demo-accounts-and-reference-data)
- [Choose the backend host address](#choose-the-backend-host-address)
- [Start web and mobile together](#start-web-and-mobile-together)
- [Check that both apps share the backend](#check-that-both-apps-share-the-backend)
- [Change queries, mutations or the schema](#change-queries-mutations-or-the-schema)
- [Switch back to live Firebase](#switch-back-to-live-firebase)
- [Common errors and solutions](#common-errors-and-solutions)
- [After merging into main: apply backend changes to live Firebase](#after-merging-into-main-apply-backend-changes-to-live-firebase)
- [Related documentation](#related-documentation)
- [References](#references)

## Start here: setup once, then use two terminals

### 1. One-time setup on each PC 

Install a supported Node.js version and Expo Go if needed. Open PowerShell in the project folder:

```powershell
cd C:\Users\Chris\Desktop\insy7315-2026-poe-task-2-group-6
npm install
```


**Create the local settings file once. Copy and paste this command into PowerShell:**

```powershell
if (-not (Test-Path scripts/emulator/.env.demo)) { Copy-Item scripts/emulator/.env.demo.example scripts/emulator/.env.demo }
```

This means: **if the local file is missing, copy the example to create it**. It will not overwrite an existing file. Alternatively, use File Explorer to copy `.env.demo.example` inside `scripts/emulator` and rename the copy to `.env.demo`. Use either method.

Then, open  `scripts/emulator/.env.demo`.

In the terminal run
```
ipconfig
```
Looking for your IPv4 Address under your wifi LAN.

In `scripts/emulator/.env.demo` **replace every password placeholder** with a local test password of at least six characters. Set these two connection values, then save:

```dotenv
DEMO_WEB_HOST=127.0.0.1
DEMO_MOBILE_HOST=192.168.1.20 // Replace this
```

**Replace `192.168.1.20` with your PC's active Wi-Fi IPv4 address from `ipconfig`.** This is the physical-phone setup. For an Android Studio virtual phone use `10.0.2.2` instead. See [Choose your testing device and host](#choose-the-backend-host-address) for examples. **Do not add `http://` or a port**.

If this checkout already has a populated `scripts/emulator/.env.demo`, keep it and its passwords; check only the host addresses. Remove old emulator-host settings from app environment files if you previously used the manual setup; see [Switch back to live Firebase](#switch-back-to-live-firebase). Open fresh terminals to avoid old `$env:...` overrides.

### 2. Every fresh backend start: two terminals

Open both terminals at the repository root. Copy and paste the commands in order.

**Terminal 1 — start Firebase:**

```powershell
npx -y firebase-tools@15.31.0 emulators:start --config emulators.json --only auth,dataconnect --project infinitas-health
```

Wait for **All emulators ready**, then leave it running.

**Terminal 2 — seed the full Demo setup:**

```powershell
npm run seed:emu-demo
```

Wait for success: the base administrator and five configured accounts are verified. If seeding fails, fix its error first. Then start **web and mobile together** in this same terminal:

```powershell
npm run emu:start
```

Open the printed web `http://localhost:...` address on the PC. On the phone, open Expo Go and scan the QR code printed in this terminal. Leave Terminal 2 running; Ctrl+C stops both apps. Phone and PC must share a reachable Wi-Fi network.

**`emu:start` starts the two apps; it does not start Firebase or seed accounts.** Firebase remains in Terminal 1. For a minimal account setup, use `npm run seed:emu-simple` instead of the full Demo seed.

Sign in with a [Demo account](#demo-accounts). The original administrator is `emu@test.com` / `dev123`; `admin@ihms.test` uses its configured password. The launcher prints both apps' Firebase addresses. [Check shared inventory once](#check-that-both-apps-share-the-backend) after initial setup or changing the connection.

### 3. What needs repeating?

| Action | When |
| --- | --- |
| Install dependencies and prepare `scripts/emulator/.env.demo` | Once per PC/checkout; update when dependencies or settings change. |
| Start Terminal 1 | Whenever Firebase is stopped. |
| Run `npm run seed:emu-demo` | After every Firebase emulator restart; local backend data is temporary. |
| Run `npm run emu:start` | Whenever the app servers stop. Restarting the apps does not need another seed if Firebase stayed running. |
| Update `DEMO_MOBILE_HOST` | When the PC's Wi-Fi IPv4 address changes or you switch between a physical and virtual phone. Restart mobile afterward. |
| Generate Data Connect SDKs | After relevant operation/schema changes; see [backend development](#change-queries-mutations-or-the-schema). |
| Check Firebase account/project, inspect live SQL diff and deploy | During the [manual live release](#after-merging-into-main-apply-backend-changes-to-live-firebase), not normal local startup. |

**Fresh test:** sign out of both apps while Firebase is running, stop both terminals with Ctrl+C, then repeat the two-terminal startup above. Reload both apps and sign in again. Accounts/reference data are recreated; products, scan history and sales documents start empty. Rerunning a seed alone does **not** clear them.

**Finished testing:** stop each server with Ctrl+C. To test live afterward, follow [Switch back to live Firebase](#switch-back-to-live-firebase).

## Prerequisites and configuration

- Install a supported Node.js LTS release and npm; Node.js 22 LTS is suitable for the pinned Firebase CLI. Check with `node --version` and `npm --version`.
- Run `npm install` from the repository root if dependencies are not installed.
- For a physical phone, install a compatible Expo Go version and connect the PC and phone to the same trusted Wi-Fi network.
- Allow Node.js and the Data Connect emulator through Windows Firewall on the private network when prompted. The first emulator start may need internet access to download binaries.
- Have a Google account with access to the Firebase project for live project checks and deployment. This is separate from the application's test login.

The commands use Firebase CLI **15.31.0**. The `npx -y firebase-tools@15.31.0 ...` form runs that version without a global install. In shorter `firebase ...` examples below, use a compatible installed CLI, or replace `firebase` with `npx -y firebase-tools@15.31.0`. Check an installed version with `firebase --version`.

| Configuration | Current value or purpose |
| --- | --- |
| Firebase project | `infinitas-health` (`.firebaserc` default) |
| Data Connect service | `infinitas-health-service` |
| Region / connector | `europe-west1` / `example` |
| `emulators.json` | Local test configuration; Auth on `9099`, Data Connect on `9399`, listening on `0.0.0.0`; Emulator UI disabled |
| `firebase.json` | Default configuration for live Firebase commands; also has a different emulator persistence setting |
| `dataconnect/schema/` | Database schema source |
| `dataconnect/example/` | Queries, mutations and connector SDK settings |
| `Mobile_UI/src/firebase/firebase.ts` | Mobile Auth and Data Connect emulator opt-in (`EXPO_PUBLIC_FIREBASE_EMULATOR_HOST`) |
| `Web_UI/src/firebase/firebase.ts` | Web Auth and Data Connect emulator opt-in (`VITE_FIREBASE_EMULATOR_HOST`) |
| `scripts/emulator/seed-emulator.cjs` | Base administrator and reference-data seed; `npm run seed:emu-simple`. |
| `scripts/emulator/seed-demo.cjs` | Five configurable Demo accounts, hospitals and stocked products, following the base seed. |
| `scripts/emulator/.env.demo.example` / `.env.demo` | Central tracked template / ignored private account and host settings. |
| `npm run seed:emu-demo` | Runs the base seed, then the Demo accounts, hospitals and products with stock. |
| `npm run emu:start` | Starts web and mobile together using the central Demo host settings. |
| `emulators.json` at the root | Remains beside Firebase configuration so its `dataconnect` source path stays correct. |

The central folder contains both seed scripts, app launchers and the one private settings file:

```text
scripts/emulator/
  .env.demo.example       # tracked template
  .env.demo               # your private settings, ignored by Git
  seed-emulator.cjs       # base administrator and reference records
  seed-demo.cjs           # role accounts, fixtures and order-form verification
  seed-data.cjs           # configurable hospitals, products, batches and stock
  seed-data.test.cjs
  client.cjs              # shared loopback-only emulator client
  start-apps.cjs          # combined web/mobile entry point
  start-app.cjs           # shared CLI launcher
  config.cjs              # settings reader and host validation
  config.test.cjs
```

### Check the Firebase CLI account and project

Before inspecting live resources or deploying, run:

```powershell
firebase login:list
firebase use
firebase projects:list
```

Confirm the active Google account is the expected team account, it can see `infinitas-health`, and the active project is correct. Select the project explicitly if needed:

```powershell
firebase use infinitas-health
```

If there is no login, run `firebase login`. For expired credentials, run `firebase login --reauth`. If the desired account is not listed, run `firebase login:add`, then select it:

```powershell
firebase login:use your-google-account@example.com
firebase login:list
firebase projects:list
```

Use your real authorized Google account, not `emu@test.com`. A recognized CLI login does not automatically grant project permissions; if the project is inaccessible, ask the project administrator (**Regardt**) to check your emails access rights. [Firebase CLI account and project reference](https://firebase.google.com/docs/cli) (Firebase, n.d.)d.

`firebase use` selects the CLI project. It does not switch a running mobile app between local and live backends; that is controlled by the mobile environment setting below.

## Start Auth and Data Connect

From the repository root:

```powershell
npx -y firebase-tools@15.31.0 emulators:start --config emulators.json --only auth,dataconnect --project infinitas-health
```

Wait for **All emulators ready**. Confirm Auth is on `9099` and Data Connect on `9399`; the current app and seed script expect those ports. Leave this terminal running while testing. Stop the backend normally with **Ctrl+C** in this terminal and wait for shutdown to finish.

The explicit project ID matches the app configuration. Starting emulators does not deploy changes or redirect an app automatically. Each client must connect explicitly.

Startup may regenerate client SDKs and files under `dataconnect/.dataconnect/schema/`. Review changes with `git status --short` and `git diff`; preserve intentional generated changes rather than discarding the entire folder without checking.

## Seed the Demo accounts and reference data

Seeding means **creating the initial local test accounts and reference records**. It does not start Firebase or the apps, and it does not clear existing test products.

### Choose the seed command

| Command, run from the repository root | What it creates or reuses |
| --- | --- |
| `npm run seed:emu-simple` | Only the original `emu@test.com` administrator and the manufacturer, supplier and warehouse reference records. No settings file is required. |
| `npm run seed:emu-demo` | Runs `seed:emu-simple`, adds the five configured Demo accounts, then creates configured hospitals and products with batches, stock and intake history. This is the normal presentation/rehearsal command. |

You do not need to run both commands separately for the Demo. Start Auth on `9099` and Data Connect on `9399` first.

### Demo accounts

| Role | Default email | Password |
| --- | --- | --- |
| `ADMIN` | `emu@test.com` | `dev123`, fixed in `scripts/emulator/seed-emulator.cjs`. |
| `ADMIN` | `admin@ihms.test` | `DEMO_ADMIN_PASSWORD` in the central settings file. |
| `MANAGER` | `manager@ihms.test` | `DEMO_MANAGER_PASSWORD` in the central settings file. |
| `SALES_REP` | `sales.rep@ihms.test` | `DEMO_SALES_REP_PASSWORD` in the central settings file. |
| `INVENTORY_CLERK` | `inventory.clerk@ihms.test` | `DEMO_INVENTORY_CLERK_PASSWORD` in the central settings file. |
| `SUPPLIER_COORDINATOR` | `supplier.coordinator@ihms.test` | `DEMO_SUPPLIER_COORDINATOR_PASSWORD` in the central settings file. |



### Rerunning and safety

- Rerunning reuses accounts and reference records; it does not delete products, scans or sales documents. It restores configured profile names, roles and active status.
- Rerun after every Firebase restart: `emulators.json` uses temporary data.
- If a configured password changes while Firebase is running, the seed reports a different-password error. Restore the earlier password or restart Firebase and seed again.
- Both seed scripts contact only `127.0.0.1:9099` and `127.0.0.1:9399`; there is no live fallback. Seeding does not weaken application authorisation or allow public Admin/Manager registration.

## Choose the backend host address

**Choose your testing device.** This setting answers: **how does that device reach Firebase running on the PC?** Save the address in `scripts/emulator/.env.demo`, not in the apps' folders.

| Where you test | Central setting | Value |
| --- | --- | --- |
| Web browser on the Firebase PC | `DEMO_WEB_HOST` | `127.0.0.1` |
| Physical phone using Expo Go | `DEMO_MOBILE_HOST` | PC's active Wi-Fi IPv4 address from `ipconfig`. |
| Android Studio virtual phone on that PC | `DEMO_MOBILE_HOST` | `10.0.2.2` |
| Web browser on another PC | `DEMO_WEB_HOST` | Firebase PC's reachable local IPv4 address; also expose the web dev server as needed. |

For your physical phone, run `ipconfig`, find the active Wi-Fi adapter and copy its IPv4 address. Do not choose a WSL/Hyper-V adapter. Replace the example address in the central file and stop and rerun `npm run emu:start` so both apps pick up the current settings.

`127.0.0.1` means **this device**. It works for the PC browser, but on a physical phone it points to the phone itself. `0.0.0.0` is a server listening address, not the address to put in the settings. The helpers accept private/loopback IPv4 addresses with no protocol or port.

Different host values can reach the **same** Firebase process. You need to select these addresses once, then recheck if your network or test device changes.

## Start web and mobile together

From the repository root, with Firebase already running and accounts seeded:

```powershell
npm run emu:start
```

The launcher reads the single central settings file, validates **both** app configurations, and starts Vite inside `Web_UI` and Expo inside `Mobile_UI`. Web uses `DEMO_WEB_HOST`; mobile uses `DEMO_MOBILE_HOST`. Both Auth and Data Connect connect to those local addresses.

Both servers share this terminal's output. Expo owns the keyboard controls, and Vite does not clear the screen over the QR code. Open the printed web URL and scan the Metro QR code in Expo Go. Ctrl+C stops both apps; if either server exits or cannot start, the launcher stops the other too.

To validate both settings and installed CLIs without starting servers:

```powershell
npm run emu:start -- --check
```

To skip Expo's online CLI checks while starting both apps:

```powershell
npm run emu:start -- --offline
```

Offline mode still needs the phone to reach Metro and Firebase over the local network. It does not select a different Firebase backend.

Check both apps' emulator log messages, sign out of earlier sessions and use a Demo account. A full phone reload may be needed after the backend restarts.


## Check that both apps share the backend

**This is a one-time shared-data check after setup, or after changing connections.** You do not need to repeat it before every ordinary test.

1. On mobile, sign in as the Inventory Clerk. Use Add Inventory Item or Capture to save one new test product with a distinctive name and unused SKU/GTIN, selecting the seeded manufacturer, supplier and warehouse.
2. On web, sign in with a permitted Demo account, open Inventory and refresh the data.
3. Confirm that the same product appears with matching SKU, batch and quantity.

If it appears in both apps, you have verified shared Data Connect data. A successful Demo login alone mainly verifies Authentication, so it does not replace this inventory check. Use one product/card at a time when scanning.

If the record is missing, check each startup terminal's Firebase address, refresh the query, confirm the role has access and inspect errors. A missing record alone does not prove the connection is wrong. Rerunning the seed preserves this test record; restarting Firebase discards it.


## Making changes to queries, mutations or the schema TAKE NOTE

Edit source `.gql` files, then generate the SDK after adding, renaming or removing an operation, changing variables/returned fields, or changing schema types used by clients:

```powershell
firebase dataconnect:sdk:generate --project infinitas-health
```

For continuous generation during development:

```powershell
firebase dataconnect:sdk:generate --watch --project infinitas-health
```

`dataconnect/example/connector.yaml` configures generation for both `Mobile_UI/src/dataconnect-generated` and `Web_UI/src/dataconnect-generated`, including React helpers. Review generated changes; do not manually patch generated functions or types. Restart the app if its bundler retains old exports.

Starting the emulator also generates SDKs, but explicitly regenerate after edits rather than relying on an earlier startup. Confirm the emulator has loaded changed operations; if it still serves an old definition, restart it and rerun the seed script. A frontend-only styling change does not require SDK generation.

**SDK generation updates local client code. It does not deploy operations or migrate the live database.** Deploying backend operations also does not update an already built client SDK. [Data Connect CLI reference](https://firebase.google.com/docs/data-connect/cli-reference) (Firebase, n.d.)c.

Run checks relevant to your change before handing it over. `npm test` runs every suite; the root commands `npm run test:web`, `npm run test:mobile -- --runInBand`, `npm run test:packages` and `npm run test:scripts` each run one. For changes to the central Demo tooling, run `npm run test:scripts`.

## Switch back to live Firebase

The central Demo file is loaded only by the Demo helpers; ordinary app commands do not read it. You can keep `scripts/emulator/.env.demo` for your next test session.

1. While local Firebase is available, sign out of the Demo accounts on web and mobile.
2. Stop `emu:start` with Ctrl+C in Terminal 2; it stops both web and mobile.
3. If you used the old manual setup, remove or comment out only `VITE_FIREBASE_EMULATOR_HOST` and `EXPO_PUBLIC_FIREBASE_EMULATOR_HOST` from any root/app `.env*` files that contain them, preserving other settings. Do not remove `DEMO_WEB_HOST` or `DEMO_MOBILE_HOST` from the central Demo file.
4. Open fresh terminals. If you previously set Windows user/system emulator-host variables, remove those too. For a setting made with `$env:...`, either close that terminal or remove it in the terminal you will reuse:

   ```powershell
   Remove-Item Env:VITE_FIREBASE_EMULATOR_HOST -ErrorAction SilentlyContinue
   Remove-Item Env:EXPO_PUBLIC_FIREBASE_EMULATOR_HOST -ErrorAction SilentlyContinue
   ```

5. Start web from the repository root:

   ```powershell
   npm run dev
   ```

6. Start mobile in another terminal from the repository root:

   ```powershell
   cd Mobile_UI
   npx expo start --go --clear --port 8082
   ```

7. Reload web and reopen mobile through this new Metro session. Confirm the emulator warning is absent, then sign in with real authorised live application accounts.
8. Stop Firebase with Ctrl+C in Terminal 1 when local tests no longer need it. Its temporary accounts and records are discarded.

Normal app commands connect to live Firebase unless an emulator host variable is still set from earlier. A running app keeps its backend until you restart it, even if you run firebase use or stop the emulators. The Demo helpers set the emulator host only for the app they launch, so nothing stays set in your PowerShell window afterwards.

Live testing needs internet access and the matching operations deployed. No Demo accounts, barcode history or rehearsal products are copied into live Firebase.

## Common errors and solutions

### Port 9099 or 9399 is already in use

An earlier emulator session may still be running. Check its original terminal first. If healthy, reuse it rather than starting a second copy. Otherwise stop it with Ctrl+C.

If the terminal is gone, identify listeners:

```powershell
Get-NetTCPConnection -State Listen -LocalPort 9099,9399,5432,4400,4500 -ErrorAction SilentlyContinue |
  Select-Object LocalAddress, LocalPort, OwningProcess
```

If the networking cmdlet is unavailable or returns a permissions/CIM error, use:

```powershell
netstat -ano | Select-String ':(9099|9399|5432|4400|4500)\s'
```

Look for `LISTENING`; the last column is the process ID.

Inspect a reported process ID before stopping it. Replace `12345` below with the actual ID; do not reuse an ID from an earlier session:

```powershell
Get-CimInstance Win32_Process -Filter "ProcessId = 12345" |
  Select-Object ProcessId, ParentProcessId, Name, CommandLine
```

Once you have confirmed it belongs to the stale emulator:

```powershell
Stop-Process -Id 12345
```

Check ports again and stop any remaining confirmed emulator child processes individually. Do not kill every Node.js process: Metro and other applications may also use Node. A PostgreSQL service on `5432` may belong to another application.

The Data Connect PostgreSQL listener, hub (`4400`) and logging listener (`4500`) may select alternative ports automatically. Read startup output; these warnings do not alone mean startup failed. Auth failing to bind `9099` does prevent the requested suite from starting.

**If deliberately changing ports:** update `emulators.json`, connection ports in `Mobile_UI/src/firebase/firebase.ts` and `Web_UI/src/firebase/firebase.ts`, and both seed scripts' URLs **and** allowed-port guards together. Changing only the JSON leaves the app/seed on the old ports. Prefer freeing the existing ports for the current setup.

### Metro port 8082 is in use, or the phone loads an old app

Stop the old Metro terminal, or identify and stop its process using the procedure above with `-LocalPort 8082`. Run `npm run emu:start` from the root and scan the new QR code. Close old Expo Go sessions if necessary.

### `Unable to resolve "../../App"` from `expo/AppEntry.js`

Expo was likely started with the repository root as its mobile project. Stop it. For local Demo testing run `npm run emu:start` from the root; the helper selects `Mobile_UI` automatically. For live testing follow the ordinary command in the switch-back section. The mobile entry point is `Mobile_UI/index.js`.

### Login fails or seeded options are missing

Confirm both services are ready, rerun `npm run seed:emu-demo`, and check the verification output. Start both apps with `npm run emu:start`. Check `DEMO_MOBILE_HOST` in `scripts/emulator/.env.demo` against the PC's Wi-Fi IPv4 address. Sign out and back in. Local accounts must be recreated after a Firebase restart; local and live credentials belong to different environments.

The web app shows **Invalid email or password.** for any sign-in failure it does not recognise, including a browser that blocks site data for the page. If a demo account still fails after reseeding, check the browser's developer console for the actual error.

### `npm run seed:emu-demo` reports a problem with `.env.demo`

- **Missing .env.demo:** copy `scripts/emulator/.env.demo.example` to `scripts/emulator/.env.demo`, then fill in the passwords and host addresses. Use the one-time setup command above.
- **settings are missing:** your `.env.demo` predates that account block. Copy the named block (such as `DEMO_ADMIN_*`) from `scripts/emulator/.env.demo.example` and set its password.
- **PASSWORD must be replaced:** a value still starts with `replace-with` or is shorter than 6 characters.
- **already exists with a different password:** the password changed after the account was created in this emulator session. Restore the earlier password, or restart the emulators and seed again.

### Seed script reports connection refused, timeout or missing SDK exports

Start Auth on `9099` and Data Connect on `9399` before seeding. Run the script on the same PC as the backend, from the repository root. For missing generated functions or changed arguments, regenerate the SDK and confirm the emulator loaded matching connector definitions. The loopback restriction is intentional; do not point the script at live Firebase.

### Phone cannot connect, or requests stay loading

Check the Wi-Fi IPv4 address, common network, private-network firewall permissions and running terminals. A phone's `localhost` refers to the phone. A standard Android virtual device uses `10.0.2.2` for the PC. VPNs and guest Wi-Fi client isolation can prevent access even on the same named network.

### `404: operation "FindCaptureDuplicates" not found` (or another operation)

The client calls an operation absent from the backend it reached. Locally, verify the host setting, local `.gql` operation, regenerated SDK and current emulator session. In live mode, confirm matching backend changes have been merged and deployed; generating the SDK alone cannot fix a missing live operation.

### CLI account is unrecognized, project missing, or permission denied

Use `firebase login:list`, reauthenticate or select the correct account, then run `firebase projects:list` and `firebase use`. Check the explicit `--project` too. An app `ADMIN` role and the emulator test login do not grant Firebase/Google Cloud deployment permissions.

### Files changed just from starting the emulator

Generation can update SDK/schema files. Inspect `git status --short` and `git diff`, keep generated files consistent with intentional `.gql` changes, and review unrelated differences before publishing. Temporary test data is not a live database migration.

## After merging into main: apply backend changes to live Firebase

**Merging into `main` does not by itself deploy Data Connect.** The team member responsible for deployment must use the reviewed, merged checkout and run these live steps manually. Do not deploy an experimental checkout just to remove an error on a test phone.

From the repository root, confirm the Google account, project and local source:

```powershell
git status --short
git branch --show-current
firebase login:list
firebase projects:list
firebase use
```

Confirm the checkout contains the intended changes merged into `main`, with no unrelated local backend edits. Use `firebase use infinitas-health` if needed. Regenerate client code and inspect proposed live database schema changes:

```powershell
firebase dataconnect:sdk:generate --project infinitas-health
firebase dataconnect:sql:diff --project infinitas-health
```

`firebase dataconnect:sql:diff` contacts the selected live Cloud SQL backend and displays proposed SQL changes; it does not apply those SQL statements. It compares schemas, not local test records. Review removals, new required fields, unique constraints and other changes affecting existing data. A query/mutation-only update can need deployment even when the SQL diff is empty.

When reviewed changes are ready, the deployment owner runs:

```powershell
firebase deploy --only dataconnect --project infinitas-health
```

This deploys the Data Connect schema and connector operations. The CLI checks database compatibility and prompts for required migration steps. Review prompts before accepting; do not add `--force` to bypass unexplained warnings. An approved schema change can affect live data. [Firebase schema and connector deployment guidance](https://firebase.google.com/docs/data-connect/manage-schemas-and-connectors) (Firebase, n.d.)b.

## Related documentation

- [Repository overview](../README.md)
- [Demo settings template](../scripts/emulator/.env.demo.example)
- [Firebase CLI reference](https://firebase.google.com/docs/cli)

## References

- Expo, n.d. *Environment variables in Expo*. [online] Available at: <https://docs.expo.dev/guides/environment-variables/> [Accessed 26 October 2026].

- Firebase, n.d.a. *Connect your app to the Authentication Emulator*. [online] Available at: <https://firebase.google.com/docs/emulator-suite/connect_auth> [Accessed 25 October 2026].

- Firebase, n.d.b. *Deploy and manage SQL Connect schemas and connectors*. [online] Available at: <https://firebase.google.com/docs/sql-connect/manage-schemas-and-connectors> [Accessed 25 October 2026].

- Firebase, n.d.c. *Firebase CLI command reference for SQL Connect*. [online] Available at: <https://firebase.google.com/docs/sql-connect/cli-reference> [Accessed 25 October 2026].

- Firebase, n.d.d. *Firebase CLI reference*. [online] Available at: <https://firebase.google.com/docs/cli> [Accessed 25 October 2026].

- Firebase, n.d.e. *Use the SQL Connect emulator for CI/CD*. [online] Available at: <https://firebase.google.com/docs/sql-connect/data-connect-emulator-suite> [Accessed 25 October 2026].

- Vite, n.d. *Env variables and modes*. [online] Available at: <https://vite.dev/guide/env-and-mode> [Accessed 26 October 2026].
