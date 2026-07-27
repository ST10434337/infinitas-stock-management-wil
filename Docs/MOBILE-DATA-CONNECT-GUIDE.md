# Mobile Development Guide
## Migrating Screens from Mock Data to Firebase SQL Connect

This guide explains the standard process for replacing hardcoded/mock data with live Firebase SQL Connect data.

The project uses **Firebase SQL Connect** for the database layer. Database tables are defined in the GraphQL schema, queries and mutations are written as `.gql` files, and the Firebase CLI generates strongly typed JavaScript and React SDKs that are consumed directly by the mobile application. :contentReference[oaicite:0]{index=0}

---

# Development Workflow

```text
Cloud SQL
      ▲
      │
schema.gql
      │
GraphQL Query / Mutation
      │
firebase dataconnect:compile
      │
firebase deploy --only dataconnect
      │
firebase dataconnect:sdk:generate
      │
Generated React Hooks
      │
React Native Screen
```

---

# Project Structure

```
dataconnect/
│
├── schema/
│   └── schema.gql
│
├── example/
│   ├── Inventory_read.gql
│   ├── Product_read.gql
│   ├── Order_read.gql
│   └── ...
│
Mobile_UI/
│
├── src/
│   ├── firebase/
│   ├── dataconnect-generated/
│   ├── screens/
│   └── components/
```

---

# Step 1 - Update the Schema

If new tables or columns are required, edit:

```
dataconnect/schema/schema.gql
```

Example:

```graphql
type Product @table(key: ["id"]) {
    id: UUID!
    name: String!
    sku: String!
}
```

---

# Step 2 - Create the Query or Mutation

Inside

```
dataconnect/example/
```

create a `.gql` file.

Example:

```graphql
query ListProducts
@auth(level: USER) {
    products {
        id
        name
        sku
    }
}
```

### During Development

If authentication has not yet been implemented:

```graphql
@auth(
    level: PUBLIC,
    insecureReason: "Temporary UI development"
)
```

> **Important**
>
> Before release, all operations should be switched back to:
>
> ```graphql
> @auth(level: USER)
> ```

---

# Step 3 - Compile

```bash
firebase dataconnect:compile
```

---

# Step 4 - Deploy

```bash
firebase deploy --only dataconnect
```

---

# Step 5 - Generate SDK

```bash
firebase dataconnect:sdk:generate
```

This generates:

- JavaScript SDK
- TypeScript Types
- React Hooks

inside

```
Mobile_UI/src/dataconnect-generated
```

Do **not** modify anything inside this folder manually. It is regenerated whenever queries or schema change. :contentReference[oaicite:1]{index=1}

---

# Step 6 - Import the Generated Hook

Example:

```javascript
import { useListProducts } from "@dataconnect/generated/react";
```

Never create manual fetch requests.

Always use the generated SDK.

---

# Step 7 - Load the Data

```javascript
const {
    data,
    isPending,
    error
} = useListProducts();
```

---

# Step 8 - Keep the Existing UI

The UI should **not** know about the database structure.

Instead, map SQL Connect data into the structure the screen already expects.

Example:

```javascript
const products =
    data?.products.map(product => ({
        productName: product.name,
        manufacturer: product.manufacturer.name,
        sku: product.sku
    })) ?? [];
```

This keeps UI changes minimal.

---

# Step 9 - Loading State

```javascript
if (isPending) {
    return <LoadingScreen />;
}
```

---

# Step 10 - Error State

```javascript
if (error) {
    return <ErrorScreen />;
}
```

---

# Step 11 - Remove Mock Data

Delete:

```javascript
const mockProducts = [
    ...
];
```

Replace it with the mapped SQL Connect data.

---

# Step 12 - Test

Verify:

- Loading
- Errors
- Empty database
- Existing records
- Navigation
- Refresh

---

# Development Rules

## ✅ Do

- Use generated React hooks.
- Keep GraphQL queries small.
- Request only required fields.
- Keep mapping between database and UI.
- Regenerate SDK after every schema/query change.
- Test with empty and populated databases.

---

## ❌ Don't

- Edit `dataconnect-generated`.
- Write manual fetch requests.
- Query unnecessary fields.
- Couple UI directly to database models.
- Skip loading/error states.

---

# CLI Commands

Compile

```bash
firebase dataconnect:compile
```

Deploy

```bash
firebase deploy --only dataconnect
```

Generate SDK

```bash
firebase dataconnect:sdk:generate
```

Generate continuously

```bash
firebase dataconnect:sdk:generate --watch
```

---

# Screen Migration Checklist

## Schema

- [ ] Schema updated
- [ ] Relationships verified
- [ ] Defaults configured

## GraphQL

- [ ] Query created
- [ ] Query named correctly
- [ ] Authorization added
- [ ] Only required fields requested

## Deployment

- [ ] `firebase dataconnect:compile`
- [ ] `firebase deploy --only dataconnect`
- [ ] `firebase dataconnect:sdk:generate`

## Mobile

- [ ] Imported generated hook
- [ ] No manual fetch requests
- [ ] Loading state implemented
- [ ] Error state implemented
- [ ] Mapping layer added
- [ ] Mock data removed
- [ ] UI unchanged

## Testing

- [ ] Empty database tested
- [ ] Existing data tested
- [ ] Navigation works
- [ ] No console errors
- [ ] Live data displayed

---

# Team Standards

- Never modify generated SDK files.
- Always regenerate the SDK after changing the schema or any GraphQL operation.
- Keep GraphQL operations focused on a single screen or feature.
- Prefer extending existing queries over creating duplicate operations.
- Use Firebase Authentication (`@auth(level: USER)`) for production-facing operations.
- Keep all UI logic independent of the underlying database structure by using a mapping layer.
