# Firebase emulator testing and live deployment

Use the Firebase Authentication and Data Connect emulators to test locally before changing the live `infinitas-health` backend. This guide uses Windows PowerShell. Run Firebase and seed commands from the repository root, where `emulators.json`, `firebase.json` and `scripts/` are located.

The backend connection setup follows Firebase emulator guidance (Firebase, n.d.)a (Firebase, n.d.)e.

The Firebase emulators run backend services on your PC. They are separate from an Android device emulator: you can use this local backend with a physical phone running Expo Go or with an Android virtual device.

## Quick start

After installing dependencies and checking your Firebase account/project as described below, use three terminals.

**Terminal 1: start the backend from the repository root.**

```powershell
npx -y firebase-tools@15.31.0 emulators:start --config emulators.json --only auth,dataconnect --project infinitas-health
```

Wait for **All emulators ready** and leave this terminal running.

**Terminal 2: seed the local backend from the repository root.**

```powershell
node scripts/seed-capture-emulator.cjs
```

**Terminal 3: start the mobile app.** Replace the sample address with your PC's Wi-Fi IPv4 address, without `http://` or a port.

```powershell
cd Mobile_UI
$env:EXPO_PUBLIC_FIREBASE_EMULATOR_HOST = "192.168.1.20"
npx expo start --go --clear --port 8082
```

Open this Metro session in Expo Go and sign in with `emu@test.com` / `dev123`. Check for the application's emulator warning before testing. Follow [Switch back to live Firebase](#switch-back-to-live-firebase) when finished; stopping the backend alone does not change the app's connection settings.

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
| `Mobile_UI/src/firebase/firebase.ts` | Mobile Auth and Data Connect emulator opt-in |
| `scripts/seed-capture-emulator.cjs` | Local-only test account and reference-data seeding |

Use `--config emulators.json` consistently for this testing workflow. With that configuration, the local database is in memory: test data is lost when the backend stops. It does not use the `dataDir` setting in `firebase.json`.

Both services are reachable from the local network. Use a trusted network and do not expose them to the internet. The emulator can also expose a PostgreSQL listener, normally on `5432`; read its startup output for actual ports. The Emulator UI is disabled here, so do not expect a dashboard on port `4000`.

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

## Seed a test account and reference data

With both emulators ready, open another terminal at the repository root:

```powershell
node scripts/seed-capture-emulator.cjs
```

The existing script retains its Capture-specific name, but provides a baseline for general authenticated mobile testing:

| Seeded item | Value |
| --- | --- |
| Email | `emu@test.com` |
| Password | `dev123` |
| Profile | Active `ADMIN` |
| Manufacturer | `Emulator Test Manufacturer` |
| Supplier | `Emulator Test Supplier` |
| Warehouse | `Emulator Test Warehouse` |

The script creates the local Auth account and matching Data Connect profile, then verifies access through the generated SDK. It creates no products, batches or stock. Add further test records through the app or a separate local seed routine as needed.

The script is restricted to loopback endpoints on `127.0.0.1:9099` and `127.0.0.1:9399`; it has no live-backend fallback. Running it again reuses the account and reference records. Rerun it after each emulator restart because test data is temporary. The test account is not a live Firebase account.

## Connect the mobile app

### Choose the backend host address

| Where the app runs | Host value |
| --- | --- |
| Physical phone | PC's Wi-Fi IPv4 address, for example `192.168.1.20` |
| Standard Android Studio emulator on this PC | `10.0.2.2` |
| Client running directly on this PC | `127.0.0.1` |

For a phone, run `ipconfig` and use the active Wi-Fi adapter's IPv4 address. Do not use `localhost`, `0.0.0.0`, or a WSL/virtual-network adapter address. Recheck it after changing networks.

### Start Expo with the host setting

From the repository root, open a separate terminal:

```powershell
cd Mobile_UI
$env:EXPO_PUBLIC_FIREBASE_EMULATOR_HOST = "192.168.1.20"
npx expo start --go --clear --port 8082
```

An equivalent command from the repository root is `npx expo start .\Mobile_UI --go --clear --port 8082`. The Expo project directory must be `Mobile_UI`, not the repository root. Scan the QR code from the newly started terminal to open the correct session.

You may add `--offline` to skip Expo's online CLI checks when needed. The phone still needs network access to Metro and the Firebase emulators. This option does not select the Firebase backend.

Expo reads `EXPO_PUBLIC_` settings from environment files (Expo, n.d.). Alternatively set the host in the ignored `Mobile_UI/.env.local`:

```dotenv
EXPO_PUBLIC_FIREBASE_EMULATOR_HOST=192.168.1.20
```

Use one approach consistently. The PowerShell setting applies to that terminal and child processes; a file setting remains between terminal sessions. Restart Metro with `--clear` after changing either. Keep emulator host settings out of committed environment files.

### Verify the connection and sign in

When the app initialises with the setting, it logs:

```text
Using the Firebase emulators at 192.168.1.20, not the live infinitas-health project
```

Check the app's development logs, sign out of any previous session, then sign in with `emu@test.com` / `dev123`. The seeded reference records should be available. Successful access to this emulator-only account and data is a practical connection check. After restarting the backend, seed again and sign in again if the existing session no longer works.

The mobile switch connects **both Auth and Data Connect** locally. Without the host setting, mobile uses its live configuration. **The web app currently has no equivalent switch** in `Web_UI/src/firebase/firebase.ts`: running `npm run dev` still uses live Firebase. Connect web Auth and Data Connect explicitly to their emulators before treating web testing as local.

### Example: test a Capture workflow

1. Clear the Capture form and confirm, then scan both barcodes from one item.
2. Check GTIN, batch/lot, expiry and serial. Select the seeded reference records and enter the remaining required details.
3. Save the product and verify inventory. Start a fresh form and rescan to check duplicate handling.

Scan history is recorded as readings arrive, independently of Save Product. Product, batch and inventory are created only by a successful save. Stop/Start Scanning and leaving/returning to the page retain the current form/session; **Clear Form** starts a fresh attempt without deleting recorded history.

## Change queries, mutations or the schema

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

Run checks relevant to your change before handing it over. Existing root commands include `npm run test:mobile -- --runInBand`, `npm run test:barcode` and `npm run test:web`.

## Switch back to live Firebase

1. While the emulator is still running, sign out of the local test account in the app.
2. Stop Metro with **Ctrl+C** in its terminal.
3. In that same terminal, remove the process environment setting:

   ```powershell
   Remove-Item Env:EXPO_PUBLIC_FIREBASE_EMULATOR_HOST -ErrorAction SilentlyContinue
   ```

4. Remove or comment out `EXPO_PUBLIC_FIREBASE_EMULATOR_HOST` in `Mobile_UI/.env.local` and any other `.env` file that sets it. Removing only the PowerShell variable is insufficient if Expo reloads it from a file. If you previously set a Windows user/system environment variable, remove that too and open a new terminal.
5. Restart Expo from `Mobile_UI`:

   ```powershell
   npx expo start --go --clear --port 8082
   ```

6. Close and reopen the app using this Metro session so Firebase initialises again. Confirm the emulator warning is absent and sign in with a real, authorized application account. Sign out again first if needed. Do not use the local test credentials against live Firebase.
7. Stop the backend with **Ctrl+C** in its terminal when no local tests need it. This discards temporary backend data. Reconnecting to live does not copy test accounts or records into production.

Live Firebase requires internet access and the required operations deployed. Changing `firebase use`, stopping the emulators, or pressing Reload without restarting Metro does not reliably remove a setting already bundled into the app.

## Common errors and solutions

### Port 9099 or 9399 is already in use

An earlier emulator session may still be running. Check its original terminal first. If healthy, reuse it rather than starting a second copy. Otherwise stop it with Ctrl+C.

If the terminal is gone, identify listeners:

```powershell
Get-NetTCPConnection -State Listen -LocalPort 9099,9399,5432,4400,4500 -ErrorAction SilentlyContinue |
  Select-Object LocalAddress, LocalPort, OwningProcess
```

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

**If deliberately changing ports:** update `emulators.json`, connection ports in `Mobile_UI/src/firebase/firebase.ts`, and the seed script's URLs **and** allowed-port guard together. Changing only the JSON leaves the app/seed on the old ports. Prefer freeing the existing ports for the current setup.

### Metro port 8082 is in use, or the phone loads an old app

Stop the old Metro terminal, or identify and stop its process using the procedure above with `-LocalPort 8082`. Alternatively choose another Expo port consistently. Start `Mobile_UI` with `--clear` and scan its new QR code. Close old Expo Go sessions if necessary.

### `Unable to resolve "../../App"` from `expo/AppEntry.js`

Expo was likely started using the repository root as the mobile project. Stop it, then use `cd Mobile_UI` followed by `npx expo start --go --clear --port 8082`, or explicitly pass `.\Mobile_UI` from the root. The mobile entry point is `Mobile_UI/index.js`.

### Login fails or seeded options are missing

Confirm both services are ready, rerun `node scripts/seed-capture-emulator.cjs`, and check verification succeeded. Confirm the phone uses the correct PC IP and Metro includes the host setting. Sign out and sign back in. The local account is recreated after a backend restart; live and local credentials belong to different Auth environments.

### Seed script reports connection refused, timeout or missing SDK exports

Start Auth on `9099` and Data Connect on `9399` before seeding. Run the script on the same PC as the backend, from the repository root. For missing generated functions or changed arguments, regenerate the SDK and confirm the emulator loaded matching connector definitions. The loopback restriction is intentional; do not point the script at live Firebase.

### Phone cannot connect, or requests stay loading

Check the Wi-Fi IPv4 address, common network, private-network firewall permissions and running terminals. A phone's `localhost` refers to the phone. A standard Android virtual device uses `10.0.2.2` for the PC. VPNs and guest Wi-Fi client isolation can prevent access even on the same named network.

### `404: operation "FindCaptureDuplicates" not found` (or another operation)

The client calls an operation absent from the backend it reached. Locally, verify the host setting, local `.gql` operation, regenerated SDK and current emulator session. In live mode, confirm matching backend changes have been merged and deployed; generating the SDK alone cannot fix a missing live operation.

### CLI account is unrecognized, project missing, or permission denied

Use `firebase login:list`, reauthenticate or select the correct account, then run `firebase projects:list` and `firebase use`. Check the explicit `--project` too. An app `ADMIN` role and the emulator test login do not grant Firebase/Google Cloud deployment permissions.

### No barcode logs appear in React Native DevTools

Check whether the runtime reports that it cannot connect through the debugger protocol. That console may not receive logs. Use available Expo/app logs and recorded barcode history instead. Parsing is independent of the database: a parse error is not fixed by restarting or deploying Data Connect. Preserve camera `data` and `raw`; the latter may retain a GS1 separator shown as `\u001d` in JSON.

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

Wait for deployment success, then smoke-test updated operations using a live application account after following the switch-back steps. Deploying Data Connect does not publish the web/mobile frontend, upload emulator data, create the seeded test user in production, or replace client builds containing an older SDK. Release any required frontend changes through the team's normal process.

## Related documentation

- [Repository overview](../README.md)
- [Firebase CLI reference](https://firebase.google.com/docs/cli)

## References

- Expo, n.d. *Environment variables in Expo*. [online] Available at: <https://docs.expo.dev/guides/environment-variables/> [Accessed 25 October 2026].

- Firebase, n.d.a. *Connect your app to the Authentication Emulator*. [online] Available at: <https://firebase.google.com/docs/emulator-suite/connect_auth> [Accessed 25 October 2026].

- Firebase, n.d.b. *Deploy and manage SQL Connect schemas and connectors*. [online] Available at: <https://firebase.google.com/docs/sql-connect/manage-schemas-and-connectors> [Accessed 25 October 2026].

- Firebase, n.d.c. *Firebase CLI command reference for SQL Connect*. [online] Available at: <https://firebase.google.com/docs/sql-connect/cli-reference> [Accessed 25 October 2026].

- Firebase, n.d.d. *Firebase CLI reference*. [online] Available at: <https://firebase.google.com/docs/cli> [Accessed 25 October 2026].

- Firebase, n.d.e. *Use the SQL Connect emulator for CI/CD*. [online] Available at: <https://firebase.google.com/docs/sql-connect/data-connect-emulator-suite> [Accessed 25 October 2026].
