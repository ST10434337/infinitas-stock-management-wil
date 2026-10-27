# Generated TypeScript README
This README will guide you through the process of using the generated JavaScript SDK package for the connector `example`. It will also provide examples on how to use your generated SDK to call your Data Connect queries and mutations.

**If you're looking for the `React README`, you can find it at [`dataconnect-generated/react/README.md`](./react/README.md)**

***NOTE:** This README is generated alongside the generated SDK. If you make changes to this file, they will be overwritten when the SDK is regenerated.*

# Table of Contents
- [**Overview**](#generated-javascript-readme)
- [**Accessing the connector**](#accessing-the-connector)
  - [*Connecting to the local Emulator*](#connecting-to-the-local-emulator)
- [**Queries**](#queries)
  - [*ListHospitals*](#listhospitals)
  - [*ListInventoryLocations*](#listinventorylocations)
  - [*ListInventory*](#listinventory)
  - [*ListInvoices*](#listinvoices)
  - [*GetInvoiceFormData*](#getinvoiceformdata)
  - [*GetInvoiceByNumber*](#getinvoicebynumber)
  - [*GetInvoiceById*](#getinvoicebyid)
  - [*ListSalesReps*](#listsalesreps)
  - [*ListManufacturers*](#listmanufacturers)
  - [*GetOrderById*](#getorderbyid)
  - [*ListOrders*](#listorders)
  - [*GetOrderByOrderNumber*](#getorderbyordernumber)
  - [*GetOrderFormData*](#getorderformdata)
  - [*ListQuotes*](#listquotes)
  - [*GetQuoteFormData*](#getquoteformdata)
  - [*GetQuoteById*](#getquotebyid)
  - [*GetQuoteByNumber*](#getquotebynumber)
  - [*ListShipments*](#listshipments)
  - [*ListSuppliers*](#listsuppliers)
  - [*SearchProductTraceability*](#searchproducttraceability)
  - [*GetCurrentUser*](#getcurrentuser)
  - [*ListUsers*](#listusers)
  - [*GetProductByGtin*](#getproductbygtin)
  - [*GetProductBySku*](#getproductbysku)
  - [*GetProductByNappi*](#getproductbynappi)
  - [*ListProducts*](#listproducts)
  - [*GetProductByBarcode*](#getproductbybarcode)
  - [*FindCaptureDuplicates*](#findcaptureduplicates)
- [**Mutations**](#mutations)
  - [*CreateManufacturerRecord*](#createmanufacturerrecord)
  - [*DeleteManufacturerRecord*](#deletemanufacturerrecord)
  - [*CreateSupplierRecord*](#createsupplierrecord)
  - [*DeleteSupplierRecord*](#deletesupplierrecord)
  - [*CreateLocationRecord*](#createlocationrecord)
  - [*DeleteLocationRecord*](#deletelocationrecord)
  - [*CreateHospitalRecord*](#createhospitalrecord)
  - [*DeleteHospitalRecord*](#deletehospitalrecord)
  - [*DeleteUserRecord*](#deleteuserrecord)
  - [*UpdateUserStatus*](#updateuserstatus)
  - [*CreateUser*](#createuser)
  - [*UpdateUserRole*](#updateuserrole)
  - [*UpdateUser*](#updateuser)
  - [*CreateAuditLog*](#createauditlog)
  - [*CreateBarcodeScan*](#createbarcodescan)
  - [*RecordCaptureScan*](#recordcapturescan)
  - [*CreateManufacturer*](#createmanufacturer)
  - [*CreateProduct*](#createproduct)
  - [*CreateProductBatch*](#createproductbatch)
  - [*CreateFullInventoryRecord*](#createfullinventoryrecord)
  - [*CreateProductWithInventory*](#createproductwithinventory)
  - [*CreateCapturedInventoryReceipt*](#createcapturedinventoryreceipt)
  - [*CreateInventory*](#createinventory)
  - [*UpdateInventoryProduct*](#updateinventoryproduct)
  - [*UpdateInventoryItem*](#updateinventoryitem)
  - [*UpsertInvoice*](#upsertinvoice)
  - [*CreateInvoice*](#createinvoice)
  - [*CreateInvoiceItem*](#createinvoiceitem)
  - [*UpdateInvoice*](#updateinvoice)
  - [*DeleteDraftInvoice*](#deletedraftinvoice)
  - [*CreateOrder*](#createorder)
  - [*CreateOrderItem*](#createorderitem)
  - [*UpdateInventoryQuantity*](#updateinventoryquantity)
  - [*RecordStockMovement*](#recordstockmovement)
  - [*UpdateOrderStatus*](#updateorderstatus)
  - [*UpdateOrder*](#updateorder)
  - [*TakeStockForOrder*](#takestockfororder)
  - [*UpdateOrderDetails*](#updateorderdetails)
  - [*UpsertQuote*](#upsertquote)
  - [*CreateQuote*](#createquote)
  - [*CreateQuoteItem*](#createquoteitem)
  - [*UpdateQuote*](#updatequote)
  - [*DeleteDraftQuote*](#deletedraftquote)

# Accessing the connector
A connector is a collection of Queries and Mutations. One SDK is generated for each connector - this SDK is generated for the connector `example`. You can find more information about connectors in the [Data Connect documentation](https://firebase.google.com/docs/data-connect#how-does).

You can use this generated SDK by importing from the package `@dataconnect/generated` as shown below. Both CommonJS and ESM imports are supported.

You can also follow the instructions from the [Data Connect documentation](https://firebase.google.com/docs/data-connect/web-sdk#set-client).

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig } from '@dataconnect/generated';

const dataConnect = getDataConnect(connectorConfig);
```

## Connecting to the local Emulator
By default, the connector will connect to the production service.

To connect to the emulator, you can use the following code.
You can also follow the emulator instructions from the [Data Connect documentation](https://firebase.google.com/docs/data-connect/web-sdk#instrument-clients).

```typescript
import { connectDataConnectEmulator, getDataConnect } from 'firebase/data-connect';
import { connectorConfig } from '@dataconnect/generated';

const dataConnect = getDataConnect(connectorConfig);
connectDataConnectEmulator(dataConnect, 'localhost', 9399);
```

After it's initialized, you can call your Data Connect [queries](#queries) and [mutations](#mutations) from your generated SDK.

# Queries

There are two ways to execute a Data Connect Query using the generated Web SDK:
- Using a Query Reference function, which returns a `QueryRef`
  - The `QueryRef` can be used as an argument to `executeQuery()`, which will execute the Query and return a `QueryPromise`
- Using an action shortcut function, which returns a `QueryPromise`
  - Calling the action shortcut function will execute the Query and return a `QueryPromise`

The following is true for both the action shortcut function and the `QueryRef` function:
- The `QueryPromise` returned will resolve to the result of the Query once it has finished executing
- If the Query accepts arguments, both the action shortcut function and the `QueryRef` function accept a single argument: an object that contains all the required variables (and the optional variables) for the Query
- Both functions can be called with or without passing in a `DataConnect` instance as an argument. If no `DataConnect` argument is passed in, then the generated SDK will call `getDataConnect(connectorConfig)` behind the scenes for you.

Below are examples of how to use the `example` connector's generated functions to execute each query. You can also follow the examples from the [Data Connect documentation](https://firebase.google.com/docs/data-connect/web-sdk#using-queries).

## ListHospitals
You can execute the `ListHospitals` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
listHospitals(options?: ExecuteQueryOptions): QueryPromise<ListHospitalsData, undefined>;

interface ListHospitalsRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<ListHospitalsData, undefined>;
}
export const listHospitalsRef: ListHospitalsRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
listHospitals(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<ListHospitalsData, undefined>;

interface ListHospitalsRef {
  ...
  (dc: DataConnect): QueryRef<ListHospitalsData, undefined>;
}
export const listHospitalsRef: ListHospitalsRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the listHospitalsRef:
```typescript
const name = listHospitalsRef.operationName;
console.log(name);
```

### Variables
The `ListHospitals` query has no variables.
### Return Type
Recall that executing the `ListHospitals` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `ListHospitalsData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface ListHospitalsData {
  hospitals: ({
    id: UUIDString;
    customerCode: string;
    name: string;
    address?: string | null;
    phone?: string | null;
    email?: string | null;
  } & Hospital_Key)[];
}
```
### Using `ListHospitals`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, listHospitals } from '@dataconnect/generated';


// Call the `listHospitals()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await listHospitals();

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await listHospitals(dataConnect);

console.log(data.hospitals);

// Or, you can use the `Promise` API.
listHospitals().then((response) => {
  const data = response.data;
  console.log(data.hospitals);
});
```

### Using `ListHospitals`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, listHospitalsRef } from '@dataconnect/generated';


// Call the `listHospitalsRef()` function to get a reference to the query.
const ref = listHospitalsRef();

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = listHospitalsRef(dataConnect);

// Call `executeQuery()` on the reference to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeQuery(ref);

console.log(data.hospitals);

// Or, you can use the `Promise` API.
executeQuery(ref).then((response) => {
  const data = response.data;
  console.log(data.hospitals);
});
```

## ListInventoryLocations
You can execute the `ListInventoryLocations` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
listInventoryLocations(options?: ExecuteQueryOptions): QueryPromise<ListInventoryLocationsData, undefined>;

interface ListInventoryLocationsRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<ListInventoryLocationsData, undefined>;
}
export const listInventoryLocationsRef: ListInventoryLocationsRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
listInventoryLocations(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<ListInventoryLocationsData, undefined>;

interface ListInventoryLocationsRef {
  ...
  (dc: DataConnect): QueryRef<ListInventoryLocationsData, undefined>;
}
export const listInventoryLocationsRef: ListInventoryLocationsRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the listInventoryLocationsRef:
```typescript
const name = listInventoryLocationsRef.operationName;
console.log(name);
```

### Variables
The `ListInventoryLocations` query has no variables.
### Return Type
Recall that executing the `ListInventoryLocations` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `ListInventoryLocationsData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface ListInventoryLocationsData {
  inventoryLocations: ({
    id: UUIDString;
    name: string;
    description?: string | null;
  } & InventoryLocation_Key)[];
}
```
### Using `ListInventoryLocations`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, listInventoryLocations } from '@dataconnect/generated';


// Call the `listInventoryLocations()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await listInventoryLocations();

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await listInventoryLocations(dataConnect);

console.log(data.inventoryLocations);

// Or, you can use the `Promise` API.
listInventoryLocations().then((response) => {
  const data = response.data;
  console.log(data.inventoryLocations);
});
```

### Using `ListInventoryLocations`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, listInventoryLocationsRef } from '@dataconnect/generated';


// Call the `listInventoryLocationsRef()` function to get a reference to the query.
const ref = listInventoryLocationsRef();

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = listInventoryLocationsRef(dataConnect);

// Call `executeQuery()` on the reference to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeQuery(ref);

console.log(data.inventoryLocations);

// Or, you can use the `Promise` API.
executeQuery(ref).then((response) => {
  const data = response.data;
  console.log(data.inventoryLocations);
});
```

## ListInventory
You can execute the `ListInventory` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
listInventory(options?: ExecuteQueryOptions): QueryPromise<ListInventoryData, undefined>;

interface ListInventoryRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<ListInventoryData, undefined>;
}
export const listInventoryRef: ListInventoryRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
listInventory(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<ListInventoryData, undefined>;

interface ListInventoryRef {
  ...
  (dc: DataConnect): QueryRef<ListInventoryData, undefined>;
}
export const listInventoryRef: ListInventoryRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the listInventoryRef:
```typescript
const name = listInventoryRef.operationName;
console.log(name);
```

### Variables
The `ListInventory` query has no variables.
### Return Type
Recall that executing the `ListInventory` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `ListInventoryData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface ListInventoryData {
  inventories: ({
    batch: {
      id: UUIDString;
      product: {
        id: UUIDString;
        category?: string | null;
        manufacturer: {
          name: string;
          country?: string | null;
          email?: string | null;
          phone?: string | null;
          createdAt: TimestampString;
          updatedAt: TimestampString;
        };
        sku: string;
        nappiCode?: string | null;
        gtin?: string | null;
        name: string;
        description?: string | null;
        unit?: string | null;
        minimumStock?: number | null;
        active: boolean;
        createdAt: TimestampString;
        updatedAt: TimestampString;
      } & Product_Key;
      supplier: {
        manufacturer?: {
          name: string;
          country?: string | null;
          email?: string | null;
          phone?: string | null;
          createdAt: TimestampString;
          updatedAt: TimestampString;
        };
        name: string;
        currency?: string | null;
        email?: string | null;
        phone?: string | null;
        createdAt: TimestampString;
        updatedAt: TimestampString;
      };
      exchangeRate?: {
        currency: string;
        rate: number;
        effectiveDate: DateString;
      };
      batchNumber: string;
      status: BatchStatus;
      manufactureDate?: DateString | null;
      expiryDate?: DateString | null;
      quantityReceived: number;
      purchasePrice: number;
      courierCost?: number | null;
      bankFee?: number | null;
      landedCost?: number | null;
      receivedDate: DateString;
      createdAt: TimestampString;
      updatedAt: TimestampString;
    } & ProductBatch_Key;
    location: {
      id: UUIDString;
      name: string;
      description?: string | null;
    } & InventoryLocation_Key;
    quantity: number;
  })[];
}
```
### Using `ListInventory`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, listInventory } from '@dataconnect/generated';


// Call the `listInventory()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await listInventory();

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await listInventory(dataConnect);

console.log(data.inventories);

// Or, you can use the `Promise` API.
listInventory().then((response) => {
  const data = response.data;
  console.log(data.inventories);
});
```

### Using `ListInventory`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, listInventoryRef } from '@dataconnect/generated';


// Call the `listInventoryRef()` function to get a reference to the query.
const ref = listInventoryRef();

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = listInventoryRef(dataConnect);

// Call `executeQuery()` on the reference to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeQuery(ref);

console.log(data.inventories);

// Or, you can use the `Promise` API.
executeQuery(ref).then((response) => {
  const data = response.data;
  console.log(data.inventories);
});
```

## ListInvoices
You can execute the `ListInvoices` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
listInvoices(options?: ExecuteQueryOptions): QueryPromise<ListInvoicesData, undefined>;

interface ListInvoicesRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<ListInvoicesData, undefined>;
}
export const listInvoicesRef: ListInvoicesRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
listInvoices(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<ListInvoicesData, undefined>;

interface ListInvoicesRef {
  ...
  (dc: DataConnect): QueryRef<ListInvoicesData, undefined>;
}
export const listInvoicesRef: ListInvoicesRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the listInvoicesRef:
```typescript
const name = listInvoicesRef.operationName;
console.log(name);
```

### Variables
The `ListInvoices` query has no variables.
### Return Type
Recall that executing the `ListInvoices` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `ListInvoicesData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface ListInvoicesData {
  invoices: ({
    id: UUIDString;
    invoiceNumber: string;
    status: InvoiceStatus;
    subtotal: number;
    tax: number;
    total: number;
    createdAt: TimestampString;
    dueDate?: DateString | null;
    hospital: {
      id: UUIDString;
      name: string;
    } & Hospital_Key;
    order?: {
      id: UUIDString;
      orderNumber: string;
    } & Order_Key;
    createdBy: {
      id: string;
      firstName: string;
      lastName: string;
    } & User_Key;
    items: ({
      product: {
        id: UUIDString;
        name: string;
        sku: string;
      } & Product_Key;
      quantity: number;
      unitPrice: number;
    })[];
  } & Invoice_Key)[];
}
```
### Using `ListInvoices`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, listInvoices } from '@dataconnect/generated';


// Call the `listInvoices()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await listInvoices();

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await listInvoices(dataConnect);

console.log(data.invoices);

// Or, you can use the `Promise` API.
listInvoices().then((response) => {
  const data = response.data;
  console.log(data.invoices);
});
```

### Using `ListInvoices`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, listInvoicesRef } from '@dataconnect/generated';


// Call the `listInvoicesRef()` function to get a reference to the query.
const ref = listInvoicesRef();

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = listInvoicesRef(dataConnect);

// Call `executeQuery()` on the reference to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeQuery(ref);

console.log(data.invoices);

// Or, you can use the `Promise` API.
executeQuery(ref).then((response) => {
  const data = response.data;
  console.log(data.invoices);
});
```

## GetInvoiceFormData
You can execute the `GetInvoiceFormData` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
getInvoiceFormData(options?: ExecuteQueryOptions): QueryPromise<GetInvoiceFormDataData, undefined>;

interface GetInvoiceFormDataRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<GetInvoiceFormDataData, undefined>;
}
export const getInvoiceFormDataRef: GetInvoiceFormDataRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
getInvoiceFormData(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<GetInvoiceFormDataData, undefined>;

interface GetInvoiceFormDataRef {
  ...
  (dc: DataConnect): QueryRef<GetInvoiceFormDataData, undefined>;
}
export const getInvoiceFormDataRef: GetInvoiceFormDataRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the getInvoiceFormDataRef:
```typescript
const name = getInvoiceFormDataRef.operationName;
console.log(name);
```

### Variables
The `GetInvoiceFormData` query has no variables.
### Return Type
Recall that executing the `GetInvoiceFormData` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `GetInvoiceFormDataData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface GetInvoiceFormDataData {
  hospitals: ({
    id: UUIDString;
    name: string;
    customerCode: string;
  } & Hospital_Key)[];
  orders: ({
    id: UUIDString;
    orderNumber: string;
    status: OrderStatus;
    total: number;
    hospital: {
      id: UUIDString;
      name: string;
    } & Hospital_Key;
  } & Order_Key)[];
  products: ({
    id: UUIDString;
    name: string;
    sku: string;
    nappiCode?: string | null;
    unit?: string | null;
    landedCost?: number | null;
  } & Product_Key)[];
}
```
### Using `GetInvoiceFormData`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, getInvoiceFormData } from '@dataconnect/generated';


// Call the `getInvoiceFormData()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await getInvoiceFormData();

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await getInvoiceFormData(dataConnect);

console.log(data.hospitals);
console.log(data.orders);
console.log(data.products);

// Or, you can use the `Promise` API.
getInvoiceFormData().then((response) => {
  const data = response.data;
  console.log(data.hospitals);
  console.log(data.orders);
  console.log(data.products);
});
```

### Using `GetInvoiceFormData`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, getInvoiceFormDataRef } from '@dataconnect/generated';


// Call the `getInvoiceFormDataRef()` function to get a reference to the query.
const ref = getInvoiceFormDataRef();

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = getInvoiceFormDataRef(dataConnect);

// Call `executeQuery()` on the reference to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeQuery(ref);

console.log(data.hospitals);
console.log(data.orders);
console.log(data.products);

// Or, you can use the `Promise` API.
executeQuery(ref).then((response) => {
  const data = response.data;
  console.log(data.hospitals);
  console.log(data.orders);
  console.log(data.products);
});
```

## GetInvoiceByNumber
You can execute the `GetInvoiceByNumber` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
getInvoiceByNumber(vars: GetInvoiceByNumberVariables, options?: ExecuteQueryOptions): QueryPromise<GetInvoiceByNumberData, GetInvoiceByNumberVariables>;

interface GetInvoiceByNumberRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: GetInvoiceByNumberVariables): QueryRef<GetInvoiceByNumberData, GetInvoiceByNumberVariables>;
}
export const getInvoiceByNumberRef: GetInvoiceByNumberRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
getInvoiceByNumber(dc: DataConnect, vars: GetInvoiceByNumberVariables, options?: ExecuteQueryOptions): QueryPromise<GetInvoiceByNumberData, GetInvoiceByNumberVariables>;

interface GetInvoiceByNumberRef {
  ...
  (dc: DataConnect, vars: GetInvoiceByNumberVariables): QueryRef<GetInvoiceByNumberData, GetInvoiceByNumberVariables>;
}
export const getInvoiceByNumberRef: GetInvoiceByNumberRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the getInvoiceByNumberRef:
```typescript
const name = getInvoiceByNumberRef.operationName;
console.log(name);
```

### Variables
The `GetInvoiceByNumber` query requires an argument of type `GetInvoiceByNumberVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface GetInvoiceByNumberVariables {
  invoiceNumber: string;
}
```
### Return Type
Recall that executing the `GetInvoiceByNumber` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `GetInvoiceByNumberData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface GetInvoiceByNumberData {
  invoices: ({
    id: UUIDString;
    invoiceNumber: string;
  } & Invoice_Key)[];
}
```
### Using `GetInvoiceByNumber`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, getInvoiceByNumber, GetInvoiceByNumberVariables } from '@dataconnect/generated';

// The `GetInvoiceByNumber` query requires an argument of type `GetInvoiceByNumberVariables`:
const getInvoiceByNumberVars: GetInvoiceByNumberVariables = {
  invoiceNumber: ..., 
};

// Call the `getInvoiceByNumber()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await getInvoiceByNumber(getInvoiceByNumberVars);
// Variables can be defined inline as well.
const { data } = await getInvoiceByNumber({ invoiceNumber: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await getInvoiceByNumber(dataConnect, getInvoiceByNumberVars);

console.log(data.invoices);

// Or, you can use the `Promise` API.
getInvoiceByNumber(getInvoiceByNumberVars).then((response) => {
  const data = response.data;
  console.log(data.invoices);
});
```

### Using `GetInvoiceByNumber`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, getInvoiceByNumberRef, GetInvoiceByNumberVariables } from '@dataconnect/generated';

// The `GetInvoiceByNumber` query requires an argument of type `GetInvoiceByNumberVariables`:
const getInvoiceByNumberVars: GetInvoiceByNumberVariables = {
  invoiceNumber: ..., 
};

// Call the `getInvoiceByNumberRef()` function to get a reference to the query.
const ref = getInvoiceByNumberRef(getInvoiceByNumberVars);
// Variables can be defined inline as well.
const ref = getInvoiceByNumberRef({ invoiceNumber: ..., });

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = getInvoiceByNumberRef(dataConnect, getInvoiceByNumberVars);

// Call `executeQuery()` on the reference to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeQuery(ref);

console.log(data.invoices);

// Or, you can use the `Promise` API.
executeQuery(ref).then((response) => {
  const data = response.data;
  console.log(data.invoices);
});
```

## GetInvoiceById
You can execute the `GetInvoiceById` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
getInvoiceById(vars: GetInvoiceByIdVariables, options?: ExecuteQueryOptions): QueryPromise<GetInvoiceByIdData, GetInvoiceByIdVariables>;

interface GetInvoiceByIdRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: GetInvoiceByIdVariables): QueryRef<GetInvoiceByIdData, GetInvoiceByIdVariables>;
}
export const getInvoiceByIdRef: GetInvoiceByIdRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
getInvoiceById(dc: DataConnect, vars: GetInvoiceByIdVariables, options?: ExecuteQueryOptions): QueryPromise<GetInvoiceByIdData, GetInvoiceByIdVariables>;

interface GetInvoiceByIdRef {
  ...
  (dc: DataConnect, vars: GetInvoiceByIdVariables): QueryRef<GetInvoiceByIdData, GetInvoiceByIdVariables>;
}
export const getInvoiceByIdRef: GetInvoiceByIdRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the getInvoiceByIdRef:
```typescript
const name = getInvoiceByIdRef.operationName;
console.log(name);
```

### Variables
The `GetInvoiceById` query requires an argument of type `GetInvoiceByIdVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface GetInvoiceByIdVariables {
  id: UUIDString;
}
```
### Return Type
Recall that executing the `GetInvoiceById` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `GetInvoiceByIdData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface GetInvoiceByIdData {
  invoice?: {
    id: UUIDString;
    invoiceNumber: string;
    status: InvoiceStatus;
    subtotal: number;
    tax: number;
    total: number;
    createdAt: TimestampString;
    dueDate?: DateString | null;
    hospital: {
      id: UUIDString;
      name: string;
    } & Hospital_Key;
    order?: {
      id: UUIDString;
      orderNumber: string;
      items: ({
        quantity: number;
        batch: {
          id: UUIDString;
          serialNumber?: string | null;
          expiryDate?: DateString | null;
          product: {
            id: UUIDString;
          } & Product_Key;
        } & ProductBatch_Key;
      })[];
    } & Order_Key;
    createdBy: {
      id: string;
      firstName: string;
      lastName: string;
    } & User_Key;
    items: ({
      product: {
        id: UUIDString;
        name: string;
        sku: string;
        nappiCode?: string | null;
      } & Product_Key;
      quantity: number;
      unitPrice: number;
    })[];
  } & Invoice_Key;
}
```
### Using `GetInvoiceById`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, getInvoiceById, GetInvoiceByIdVariables } from '@dataconnect/generated';

// The `GetInvoiceById` query requires an argument of type `GetInvoiceByIdVariables`:
const getInvoiceByIdVars: GetInvoiceByIdVariables = {
  id: ..., 
};

// Call the `getInvoiceById()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await getInvoiceById(getInvoiceByIdVars);
// Variables can be defined inline as well.
const { data } = await getInvoiceById({ id: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await getInvoiceById(dataConnect, getInvoiceByIdVars);

console.log(data.invoice);

// Or, you can use the `Promise` API.
getInvoiceById(getInvoiceByIdVars).then((response) => {
  const data = response.data;
  console.log(data.invoice);
});
```

### Using `GetInvoiceById`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, getInvoiceByIdRef, GetInvoiceByIdVariables } from '@dataconnect/generated';

// The `GetInvoiceById` query requires an argument of type `GetInvoiceByIdVariables`:
const getInvoiceByIdVars: GetInvoiceByIdVariables = {
  id: ..., 
};

// Call the `getInvoiceByIdRef()` function to get a reference to the query.
const ref = getInvoiceByIdRef(getInvoiceByIdVars);
// Variables can be defined inline as well.
const ref = getInvoiceByIdRef({ id: ..., });

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = getInvoiceByIdRef(dataConnect, getInvoiceByIdVars);

// Call `executeQuery()` on the reference to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeQuery(ref);

console.log(data.invoice);

// Or, you can use the `Promise` API.
executeQuery(ref).then((response) => {
  const data = response.data;
  console.log(data.invoice);
});
```

## ListSalesReps
You can execute the `ListSalesReps` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
listSalesReps(options?: ExecuteQueryOptions): QueryPromise<ListSalesRepsData, undefined>;

interface ListSalesRepsRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<ListSalesRepsData, undefined>;
}
export const listSalesRepsRef: ListSalesRepsRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
listSalesReps(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<ListSalesRepsData, undefined>;

interface ListSalesRepsRef {
  ...
  (dc: DataConnect): QueryRef<ListSalesRepsData, undefined>;
}
export const listSalesRepsRef: ListSalesRepsRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the listSalesRepsRef:
```typescript
const name = listSalesRepsRef.operationName;
console.log(name);
```

### Variables
The `ListSalesReps` query has no variables.
### Return Type
Recall that executing the `ListSalesReps` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `ListSalesRepsData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface ListSalesRepsData {
  users: ({
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    username?: string | null;
    active: boolean;
  } & User_Key)[];
}
```
### Using `ListSalesReps`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, listSalesReps } from '@dataconnect/generated';


// Call the `listSalesReps()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await listSalesReps();

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await listSalesReps(dataConnect);

console.log(data.users);

// Or, you can use the `Promise` API.
listSalesReps().then((response) => {
  const data = response.data;
  console.log(data.users);
});
```

### Using `ListSalesReps`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, listSalesRepsRef } from '@dataconnect/generated';


// Call the `listSalesRepsRef()` function to get a reference to the query.
const ref = listSalesRepsRef();

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = listSalesRepsRef(dataConnect);

// Call `executeQuery()` on the reference to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeQuery(ref);

console.log(data.users);

// Or, you can use the `Promise` API.
executeQuery(ref).then((response) => {
  const data = response.data;
  console.log(data.users);
});
```

## ListManufacturers
You can execute the `ListManufacturers` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
listManufacturers(options?: ExecuteQueryOptions): QueryPromise<ListManufacturersData, undefined>;

interface ListManufacturersRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<ListManufacturersData, undefined>;
}
export const listManufacturersRef: ListManufacturersRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
listManufacturers(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<ListManufacturersData, undefined>;

interface ListManufacturersRef {
  ...
  (dc: DataConnect): QueryRef<ListManufacturersData, undefined>;
}
export const listManufacturersRef: ListManufacturersRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the listManufacturersRef:
```typescript
const name = listManufacturersRef.operationName;
console.log(name);
```

### Variables
The `ListManufacturers` query has no variables.
### Return Type
Recall that executing the `ListManufacturers` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `ListManufacturersData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface ListManufacturersData {
  manufacturers: ({
    id: UUIDString;
    name: string;
    country?: string | null;
  } & Manufacturer_Key)[];
}
```
### Using `ListManufacturers`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, listManufacturers } from '@dataconnect/generated';


// Call the `listManufacturers()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await listManufacturers();

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await listManufacturers(dataConnect);

console.log(data.manufacturers);

// Or, you can use the `Promise` API.
listManufacturers().then((response) => {
  const data = response.data;
  console.log(data.manufacturers);
});
```

### Using `ListManufacturers`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, listManufacturersRef } from '@dataconnect/generated';


// Call the `listManufacturersRef()` function to get a reference to the query.
const ref = listManufacturersRef();

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = listManufacturersRef(dataConnect);

// Call `executeQuery()` on the reference to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeQuery(ref);

console.log(data.manufacturers);

// Or, you can use the `Promise` API.
executeQuery(ref).then((response) => {
  const data = response.data;
  console.log(data.manufacturers);
});
```

## GetOrderById
You can execute the `GetOrderById` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
getOrderById(vars: GetOrderByIdVariables, options?: ExecuteQueryOptions): QueryPromise<GetOrderByIdData, GetOrderByIdVariables>;

interface GetOrderByIdRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: GetOrderByIdVariables): QueryRef<GetOrderByIdData, GetOrderByIdVariables>;
}
export const getOrderByIdRef: GetOrderByIdRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
getOrderById(dc: DataConnect, vars: GetOrderByIdVariables, options?: ExecuteQueryOptions): QueryPromise<GetOrderByIdData, GetOrderByIdVariables>;

interface GetOrderByIdRef {
  ...
  (dc: DataConnect, vars: GetOrderByIdVariables): QueryRef<GetOrderByIdData, GetOrderByIdVariables>;
}
export const getOrderByIdRef: GetOrderByIdRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the getOrderByIdRef:
```typescript
const name = getOrderByIdRef.operationName;
console.log(name);
```

### Variables
The `GetOrderById` query requires an argument of type `GetOrderByIdVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface GetOrderByIdVariables {
  id: UUIDString;
}
```
### Return Type
Recall that executing the `GetOrderById` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `GetOrderByIdData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface GetOrderByIdData {
  order?: {
    id: UUIDString;
    orderNumber: string;
    status: OrderStatus;
    createdAt: TimestampString;
    deliveryDate?: DateString | null;
    salesRep?: string | null;
    notes?: string | null;
    subtotal: number;
    tax: number;
    total: number;
    hospital: {
      id: UUIDString;
      name: string;
    } & Hospital_Key;
    createdBy: {
      id: string;
      firstName: string;
      lastName: string;
    } & User_Key;
    salesRepUser?: {
      id: string;
      firstName: string;
      lastName: string;
    } & User_Key;
    items: ({
      quantity: number;
      unitPrice: number;
      batch: {
        id: UUIDString;
        serialNumber?: string | null;
        expiryDate?: DateString | null;
        product: {
          id: UUIDString;
          name: string;
          sku: string;
          nappiCode?: string | null;
        } & Product_Key;
      } & ProductBatch_Key;
    })[];
  } & Order_Key;
}
```
### Using `GetOrderById`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, getOrderById, GetOrderByIdVariables } from '@dataconnect/generated';

// The `GetOrderById` query requires an argument of type `GetOrderByIdVariables`:
const getOrderByIdVars: GetOrderByIdVariables = {
  id: ..., 
};

// Call the `getOrderById()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await getOrderById(getOrderByIdVars);
// Variables can be defined inline as well.
const { data } = await getOrderById({ id: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await getOrderById(dataConnect, getOrderByIdVars);

console.log(data.order);

// Or, you can use the `Promise` API.
getOrderById(getOrderByIdVars).then((response) => {
  const data = response.data;
  console.log(data.order);
});
```

### Using `GetOrderById`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, getOrderByIdRef, GetOrderByIdVariables } from '@dataconnect/generated';

// The `GetOrderById` query requires an argument of type `GetOrderByIdVariables`:
const getOrderByIdVars: GetOrderByIdVariables = {
  id: ..., 
};

// Call the `getOrderByIdRef()` function to get a reference to the query.
const ref = getOrderByIdRef(getOrderByIdVars);
// Variables can be defined inline as well.
const ref = getOrderByIdRef({ id: ..., });

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = getOrderByIdRef(dataConnect, getOrderByIdVars);

// Call `executeQuery()` on the reference to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeQuery(ref);

console.log(data.order);

// Or, you can use the `Promise` API.
executeQuery(ref).then((response) => {
  const data = response.data;
  console.log(data.order);
});
```

## ListOrders
You can execute the `ListOrders` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
listOrders(options?: ExecuteQueryOptions): QueryPromise<ListOrdersData, undefined>;

interface ListOrdersRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<ListOrdersData, undefined>;
}
export const listOrdersRef: ListOrdersRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
listOrders(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<ListOrdersData, undefined>;

interface ListOrdersRef {
  ...
  (dc: DataConnect): QueryRef<ListOrdersData, undefined>;
}
export const listOrdersRef: ListOrdersRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the listOrdersRef:
```typescript
const name = listOrdersRef.operationName;
console.log(name);
```

### Variables
The `ListOrders` query has no variables.
### Return Type
Recall that executing the `ListOrders` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `ListOrdersData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface ListOrdersData {
  orders: ({
    id: UUIDString;
    orderNumber: string;
    status: OrderStatus;
    contactPerson?: string | null;
    salesRep?: string | null;
    warehouse?: string | null;
    deliveryDate?: DateString | null;
    subtotal: number;
    tax: number;
    total: number;
    notes?: string | null;
    createdAt: TimestampString;
    hospital: {
      id: UUIDString;
      name: string;
    } & Hospital_Key;
    createdBy: {
      id: string;
      firstName: string;
      lastName: string;
    } & User_Key;
    salesRepUser?: {
      id: string;
      firstName: string;
      lastName: string;
    } & User_Key;
    items: ({
      quantity: number;
    })[];
  } & Order_Key)[];
}
```
### Using `ListOrders`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, listOrders } from '@dataconnect/generated';


// Call the `listOrders()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await listOrders();

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await listOrders(dataConnect);

console.log(data.orders);

// Or, you can use the `Promise` API.
listOrders().then((response) => {
  const data = response.data;
  console.log(data.orders);
});
```

### Using `ListOrders`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, listOrdersRef } from '@dataconnect/generated';


// Call the `listOrdersRef()` function to get a reference to the query.
const ref = listOrdersRef();

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = listOrdersRef(dataConnect);

// Call `executeQuery()` on the reference to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeQuery(ref);

console.log(data.orders);

// Or, you can use the `Promise` API.
executeQuery(ref).then((response) => {
  const data = response.data;
  console.log(data.orders);
});
```

## GetOrderByOrderNumber
You can execute the `GetOrderByOrderNumber` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
getOrderByOrderNumber(vars: GetOrderByOrderNumberVariables, options?: ExecuteQueryOptions): QueryPromise<GetOrderByOrderNumberData, GetOrderByOrderNumberVariables>;

interface GetOrderByOrderNumberRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: GetOrderByOrderNumberVariables): QueryRef<GetOrderByOrderNumberData, GetOrderByOrderNumberVariables>;
}
export const getOrderByOrderNumberRef: GetOrderByOrderNumberRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
getOrderByOrderNumber(dc: DataConnect, vars: GetOrderByOrderNumberVariables, options?: ExecuteQueryOptions): QueryPromise<GetOrderByOrderNumberData, GetOrderByOrderNumberVariables>;

interface GetOrderByOrderNumberRef {
  ...
  (dc: DataConnect, vars: GetOrderByOrderNumberVariables): QueryRef<GetOrderByOrderNumberData, GetOrderByOrderNumberVariables>;
}
export const getOrderByOrderNumberRef: GetOrderByOrderNumberRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the getOrderByOrderNumberRef:
```typescript
const name = getOrderByOrderNumberRef.operationName;
console.log(name);
```

### Variables
The `GetOrderByOrderNumber` query requires an argument of type `GetOrderByOrderNumberVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface GetOrderByOrderNumberVariables {
  orderNumber: string;
}
```
### Return Type
Recall that executing the `GetOrderByOrderNumber` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `GetOrderByOrderNumberData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface GetOrderByOrderNumberData {
  orders: ({
    id: UUIDString;
    orderNumber: string;
    status: OrderStatus;
    subtotal: number;
    tax: number;
    total: number;
    createdAt: TimestampString;
    hospital: {
      id: UUIDString;
      name: string;
    } & Hospital_Key;
  } & Order_Key)[];
}
```
### Using `GetOrderByOrderNumber`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, getOrderByOrderNumber, GetOrderByOrderNumberVariables } from '@dataconnect/generated';

// The `GetOrderByOrderNumber` query requires an argument of type `GetOrderByOrderNumberVariables`:
const getOrderByOrderNumberVars: GetOrderByOrderNumberVariables = {
  orderNumber: ..., 
};

// Call the `getOrderByOrderNumber()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await getOrderByOrderNumber(getOrderByOrderNumberVars);
// Variables can be defined inline as well.
const { data } = await getOrderByOrderNumber({ orderNumber: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await getOrderByOrderNumber(dataConnect, getOrderByOrderNumberVars);

console.log(data.orders);

// Or, you can use the `Promise` API.
getOrderByOrderNumber(getOrderByOrderNumberVars).then((response) => {
  const data = response.data;
  console.log(data.orders);
});
```

### Using `GetOrderByOrderNumber`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, getOrderByOrderNumberRef, GetOrderByOrderNumberVariables } from '@dataconnect/generated';

// The `GetOrderByOrderNumber` query requires an argument of type `GetOrderByOrderNumberVariables`:
const getOrderByOrderNumberVars: GetOrderByOrderNumberVariables = {
  orderNumber: ..., 
};

// Call the `getOrderByOrderNumberRef()` function to get a reference to the query.
const ref = getOrderByOrderNumberRef(getOrderByOrderNumberVars);
// Variables can be defined inline as well.
const ref = getOrderByOrderNumberRef({ orderNumber: ..., });

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = getOrderByOrderNumberRef(dataConnect, getOrderByOrderNumberVars);

// Call `executeQuery()` on the reference to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeQuery(ref);

console.log(data.orders);

// Or, you can use the `Promise` API.
executeQuery(ref).then((response) => {
  const data = response.data;
  console.log(data.orders);
});
```

## GetOrderFormData
You can execute the `GetOrderFormData` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
getOrderFormData(options?: ExecuteQueryOptions): QueryPromise<GetOrderFormDataData, undefined>;

interface GetOrderFormDataRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<GetOrderFormDataData, undefined>;
}
export const getOrderFormDataRef: GetOrderFormDataRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
getOrderFormData(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<GetOrderFormDataData, undefined>;

interface GetOrderFormDataRef {
  ...
  (dc: DataConnect): QueryRef<GetOrderFormDataData, undefined>;
}
export const getOrderFormDataRef: GetOrderFormDataRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the getOrderFormDataRef:
```typescript
const name = getOrderFormDataRef.operationName;
console.log(name);
```

### Variables
The `GetOrderFormData` query has no variables.
### Return Type
Recall that executing the `GetOrderFormData` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `GetOrderFormDataData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface GetOrderFormDataData {
  hospitals: ({
    id: UUIDString;
    name: string;
  } & Hospital_Key)[];
  products: ({
    id: UUIDString;
    name: string;
    nappiCode?: string | null;
    unit?: string | null;
    productBatches: ({
      id: UUIDString;
      batchNumber: string;
      lotNumber?: string | null;
      purchasePrice: number;
      landedCost?: number | null;
      status: BatchStatus;
      expiryDate?: DateString | null;
      inventory: ({
        quantity: number;
        location: {
          id: UUIDString;
          name: string;
        } & InventoryLocation_Key;
      })[];
    } & ProductBatch_Key)[];
  } & Product_Key)[];
}
```
### Using `GetOrderFormData`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, getOrderFormData } from '@dataconnect/generated';


// Call the `getOrderFormData()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await getOrderFormData();

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await getOrderFormData(dataConnect);

console.log(data.hospitals);
console.log(data.products);

// Or, you can use the `Promise` API.
getOrderFormData().then((response) => {
  const data = response.data;
  console.log(data.hospitals);
  console.log(data.products);
});
```

### Using `GetOrderFormData`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, getOrderFormDataRef } from '@dataconnect/generated';


// Call the `getOrderFormDataRef()` function to get a reference to the query.
const ref = getOrderFormDataRef();

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = getOrderFormDataRef(dataConnect);

// Call `executeQuery()` on the reference to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeQuery(ref);

console.log(data.hospitals);
console.log(data.products);

// Or, you can use the `Promise` API.
executeQuery(ref).then((response) => {
  const data = response.data;
  console.log(data.hospitals);
  console.log(data.products);
});
```

## ListQuotes
You can execute the `ListQuotes` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
listQuotes(options?: ExecuteQueryOptions): QueryPromise<ListQuotesData, undefined>;

interface ListQuotesRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<ListQuotesData, undefined>;
}
export const listQuotesRef: ListQuotesRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
listQuotes(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<ListQuotesData, undefined>;

interface ListQuotesRef {
  ...
  (dc: DataConnect): QueryRef<ListQuotesData, undefined>;
}
export const listQuotesRef: ListQuotesRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the listQuotesRef:
```typescript
const name = listQuotesRef.operationName;
console.log(name);
```

### Variables
The `ListQuotes` query has no variables.
### Return Type
Recall that executing the `ListQuotes` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `ListQuotesData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface ListQuotesData {
  quotes: ({
    id: UUIDString;
    quoteNumber?: string | null;
    status: QuoteStatus;
    subtotal: number;
    tax: number;
    total: number;
    createdAt: TimestampString;
    updatedAt: TimestampString;
    hospital: {
      id: UUIDString;
      name: string;
    } & Hospital_Key;
    createdBy: {
      id: string;
      firstName: string;
      lastName: string;
    } & User_Key;
    items: ({
      product: {
        id: UUIDString;
        name: string;
        sku: string;
      } & Product_Key;
      quantity: number;
      unitPrice: number;
    })[];
  } & Quote_Key)[];
}
```
### Using `ListQuotes`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, listQuotes } from '@dataconnect/generated';


// Call the `listQuotes()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await listQuotes();

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await listQuotes(dataConnect);

console.log(data.quotes);

// Or, you can use the `Promise` API.
listQuotes().then((response) => {
  const data = response.data;
  console.log(data.quotes);
});
```

### Using `ListQuotes`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, listQuotesRef } from '@dataconnect/generated';


// Call the `listQuotesRef()` function to get a reference to the query.
const ref = listQuotesRef();

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = listQuotesRef(dataConnect);

// Call `executeQuery()` on the reference to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeQuery(ref);

console.log(data.quotes);

// Or, you can use the `Promise` API.
executeQuery(ref).then((response) => {
  const data = response.data;
  console.log(data.quotes);
});
```

## GetQuoteFormData
You can execute the `GetQuoteFormData` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
getQuoteFormData(options?: ExecuteQueryOptions): QueryPromise<GetQuoteFormDataData, undefined>;

interface GetQuoteFormDataRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<GetQuoteFormDataData, undefined>;
}
export const getQuoteFormDataRef: GetQuoteFormDataRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
getQuoteFormData(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<GetQuoteFormDataData, undefined>;

interface GetQuoteFormDataRef {
  ...
  (dc: DataConnect): QueryRef<GetQuoteFormDataData, undefined>;
}
export const getQuoteFormDataRef: GetQuoteFormDataRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the getQuoteFormDataRef:
```typescript
const name = getQuoteFormDataRef.operationName;
console.log(name);
```

### Variables
The `GetQuoteFormData` query has no variables.
### Return Type
Recall that executing the `GetQuoteFormData` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `GetQuoteFormDataData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface GetQuoteFormDataData {
  hospitals: ({
    id: UUIDString;
    name: string;
    customerCode: string;
  } & Hospital_Key)[];
  products: ({
    id: UUIDString;
    name: string;
    sku: string;
    nappiCode?: string | null;
    unit?: string | null;
    landedCost?: number | null;
    productBatches: ({
      landedCost?: number | null;
      purchasePrice: number;
      supplier: {
        currency?: string | null;
      };
    })[];
  } & Product_Key)[];
}
```
### Using `GetQuoteFormData`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, getQuoteFormData } from '@dataconnect/generated';


// Call the `getQuoteFormData()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await getQuoteFormData();

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await getQuoteFormData(dataConnect);

console.log(data.hospitals);
console.log(data.products);

// Or, you can use the `Promise` API.
getQuoteFormData().then((response) => {
  const data = response.data;
  console.log(data.hospitals);
  console.log(data.products);
});
```

### Using `GetQuoteFormData`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, getQuoteFormDataRef } from '@dataconnect/generated';


// Call the `getQuoteFormDataRef()` function to get a reference to the query.
const ref = getQuoteFormDataRef();

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = getQuoteFormDataRef(dataConnect);

// Call `executeQuery()` on the reference to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeQuery(ref);

console.log(data.hospitals);
console.log(data.products);

// Or, you can use the `Promise` API.
executeQuery(ref).then((response) => {
  const data = response.data;
  console.log(data.hospitals);
  console.log(data.products);
});
```

## GetQuoteById
You can execute the `GetQuoteById` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
getQuoteById(vars: GetQuoteByIdVariables, options?: ExecuteQueryOptions): QueryPromise<GetQuoteByIdData, GetQuoteByIdVariables>;

interface GetQuoteByIdRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: GetQuoteByIdVariables): QueryRef<GetQuoteByIdData, GetQuoteByIdVariables>;
}
export const getQuoteByIdRef: GetQuoteByIdRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
getQuoteById(dc: DataConnect, vars: GetQuoteByIdVariables, options?: ExecuteQueryOptions): QueryPromise<GetQuoteByIdData, GetQuoteByIdVariables>;

interface GetQuoteByIdRef {
  ...
  (dc: DataConnect, vars: GetQuoteByIdVariables): QueryRef<GetQuoteByIdData, GetQuoteByIdVariables>;
}
export const getQuoteByIdRef: GetQuoteByIdRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the getQuoteByIdRef:
```typescript
const name = getQuoteByIdRef.operationName;
console.log(name);
```

### Variables
The `GetQuoteById` query requires an argument of type `GetQuoteByIdVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface GetQuoteByIdVariables {
  id: UUIDString;
}
```
### Return Type
Recall that executing the `GetQuoteById` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `GetQuoteByIdData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface GetQuoteByIdData {
  quote?: {
    id: UUIDString;
    quoteNumber?: string | null;
    status: QuoteStatus;
    subtotal: number;
    tax: number;
    total: number;
    createdAt: TimestampString;
    updatedAt: TimestampString;
    hospital: {
      id: UUIDString;
      name: string;
    } & Hospital_Key;
    createdBy: {
      id: string;
      firstName: string;
      lastName: string;
    } & User_Key;
    items: ({
      product: {
        id: UUIDString;
        name: string;
        sku: string;
        nappiCode?: string | null;
      } & Product_Key;
      quantity: number;
      unitPrice: number;
    })[];
  } & Quote_Key;
}
```
### Using `GetQuoteById`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, getQuoteById, GetQuoteByIdVariables } from '@dataconnect/generated';

// The `GetQuoteById` query requires an argument of type `GetQuoteByIdVariables`:
const getQuoteByIdVars: GetQuoteByIdVariables = {
  id: ..., 
};

// Call the `getQuoteById()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await getQuoteById(getQuoteByIdVars);
// Variables can be defined inline as well.
const { data } = await getQuoteById({ id: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await getQuoteById(dataConnect, getQuoteByIdVars);

console.log(data.quote);

// Or, you can use the `Promise` API.
getQuoteById(getQuoteByIdVars).then((response) => {
  const data = response.data;
  console.log(data.quote);
});
```

### Using `GetQuoteById`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, getQuoteByIdRef, GetQuoteByIdVariables } from '@dataconnect/generated';

// The `GetQuoteById` query requires an argument of type `GetQuoteByIdVariables`:
const getQuoteByIdVars: GetQuoteByIdVariables = {
  id: ..., 
};

// Call the `getQuoteByIdRef()` function to get a reference to the query.
const ref = getQuoteByIdRef(getQuoteByIdVars);
// Variables can be defined inline as well.
const ref = getQuoteByIdRef({ id: ..., });

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = getQuoteByIdRef(dataConnect, getQuoteByIdVars);

// Call `executeQuery()` on the reference to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeQuery(ref);

console.log(data.quote);

// Or, you can use the `Promise` API.
executeQuery(ref).then((response) => {
  const data = response.data;
  console.log(data.quote);
});
```

## GetQuoteByNumber
You can execute the `GetQuoteByNumber` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
getQuoteByNumber(vars: GetQuoteByNumberVariables, options?: ExecuteQueryOptions): QueryPromise<GetQuoteByNumberData, GetQuoteByNumberVariables>;

interface GetQuoteByNumberRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: GetQuoteByNumberVariables): QueryRef<GetQuoteByNumberData, GetQuoteByNumberVariables>;
}
export const getQuoteByNumberRef: GetQuoteByNumberRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
getQuoteByNumber(dc: DataConnect, vars: GetQuoteByNumberVariables, options?: ExecuteQueryOptions): QueryPromise<GetQuoteByNumberData, GetQuoteByNumberVariables>;

interface GetQuoteByNumberRef {
  ...
  (dc: DataConnect, vars: GetQuoteByNumberVariables): QueryRef<GetQuoteByNumberData, GetQuoteByNumberVariables>;
}
export const getQuoteByNumberRef: GetQuoteByNumberRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the getQuoteByNumberRef:
```typescript
const name = getQuoteByNumberRef.operationName;
console.log(name);
```

### Variables
The `GetQuoteByNumber` query requires an argument of type `GetQuoteByNumberVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface GetQuoteByNumberVariables {
  quoteNumber: string;
}
```
### Return Type
Recall that executing the `GetQuoteByNumber` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `GetQuoteByNumberData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface GetQuoteByNumberData {
  quotes: ({
    id: UUIDString;
    quoteNumber?: string | null;
  } & Quote_Key)[];
}
```
### Using `GetQuoteByNumber`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, getQuoteByNumber, GetQuoteByNumberVariables } from '@dataconnect/generated';

// The `GetQuoteByNumber` query requires an argument of type `GetQuoteByNumberVariables`:
const getQuoteByNumberVars: GetQuoteByNumberVariables = {
  quoteNumber: ..., 
};

// Call the `getQuoteByNumber()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await getQuoteByNumber(getQuoteByNumberVars);
// Variables can be defined inline as well.
const { data } = await getQuoteByNumber({ quoteNumber: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await getQuoteByNumber(dataConnect, getQuoteByNumberVars);

console.log(data.quotes);

// Or, you can use the `Promise` API.
getQuoteByNumber(getQuoteByNumberVars).then((response) => {
  const data = response.data;
  console.log(data.quotes);
});
```

### Using `GetQuoteByNumber`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, getQuoteByNumberRef, GetQuoteByNumberVariables } from '@dataconnect/generated';

// The `GetQuoteByNumber` query requires an argument of type `GetQuoteByNumberVariables`:
const getQuoteByNumberVars: GetQuoteByNumberVariables = {
  quoteNumber: ..., 
};

// Call the `getQuoteByNumberRef()` function to get a reference to the query.
const ref = getQuoteByNumberRef(getQuoteByNumberVars);
// Variables can be defined inline as well.
const ref = getQuoteByNumberRef({ quoteNumber: ..., });

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = getQuoteByNumberRef(dataConnect, getQuoteByNumberVars);

// Call `executeQuery()` on the reference to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeQuery(ref);

console.log(data.quotes);

// Or, you can use the `Promise` API.
executeQuery(ref).then((response) => {
  const data = response.data;
  console.log(data.quotes);
});
```

## ListShipments
You can execute the `ListShipments` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
listShipments(options?: ExecuteQueryOptions): QueryPromise<ListShipmentsData, undefined>;

interface ListShipmentsRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<ListShipmentsData, undefined>;
}
export const listShipmentsRef: ListShipmentsRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
listShipments(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<ListShipmentsData, undefined>;

interface ListShipmentsRef {
  ...
  (dc: DataConnect): QueryRef<ListShipmentsData, undefined>;
}
export const listShipmentsRef: ListShipmentsRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the listShipmentsRef:
```typescript
const name = listShipmentsRef.operationName;
console.log(name);
```

### Variables
The `ListShipments` query has no variables.
### Return Type
Recall that executing the `ListShipments` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `ListShipmentsData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface ListShipmentsData {
  shipments: ({
    id: UUIDString;
    shipmentNumber: string;
    carrier: string;
    status: ShipmentStatus;
    estimatedDelivery?: DateString | null;
    hospital: {
      name: string;
    };
  } & Shipment_Key)[];
}
```
### Using `ListShipments`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, listShipments } from '@dataconnect/generated';


// Call the `listShipments()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await listShipments();

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await listShipments(dataConnect);

console.log(data.shipments);

// Or, you can use the `Promise` API.
listShipments().then((response) => {
  const data = response.data;
  console.log(data.shipments);
});
```

### Using `ListShipments`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, listShipmentsRef } from '@dataconnect/generated';


// Call the `listShipmentsRef()` function to get a reference to the query.
const ref = listShipmentsRef();

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = listShipmentsRef(dataConnect);

// Call `executeQuery()` on the reference to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeQuery(ref);

console.log(data.shipments);

// Or, you can use the `Promise` API.
executeQuery(ref).then((response) => {
  const data = response.data;
  console.log(data.shipments);
});
```

## ListSuppliers
You can execute the `ListSuppliers` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
listSuppliers(options?: ExecuteQueryOptions): QueryPromise<ListSuppliersData, undefined>;

interface ListSuppliersRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<ListSuppliersData, undefined>;
}
export const listSuppliersRef: ListSuppliersRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
listSuppliers(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<ListSuppliersData, undefined>;

interface ListSuppliersRef {
  ...
  (dc: DataConnect): QueryRef<ListSuppliersData, undefined>;
}
export const listSuppliersRef: ListSuppliersRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the listSuppliersRef:
```typescript
const name = listSuppliersRef.operationName;
console.log(name);
```

### Variables
The `ListSuppliers` query has no variables.
### Return Type
Recall that executing the `ListSuppliers` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `ListSuppliersData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface ListSuppliersData {
  suppliers: ({
    id: UUIDString;
    name: string;
    email?: string | null;
    phone?: string | null;
    currency?: string | null;
    manufacturer?: {
      id: UUIDString;
      name: string;
    } & Manufacturer_Key;
  } & Supplier_Key)[];
}
```
### Using `ListSuppliers`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, listSuppliers } from '@dataconnect/generated';


// Call the `listSuppliers()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await listSuppliers();

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await listSuppliers(dataConnect);

console.log(data.suppliers);

// Or, you can use the `Promise` API.
listSuppliers().then((response) => {
  const data = response.data;
  console.log(data.suppliers);
});
```

### Using `ListSuppliers`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, listSuppliersRef } from '@dataconnect/generated';


// Call the `listSuppliersRef()` function to get a reference to the query.
const ref = listSuppliersRef();

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = listSuppliersRef(dataConnect);

// Call `executeQuery()` on the reference to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeQuery(ref);

console.log(data.suppliers);

// Or, you can use the `Promise` API.
executeQuery(ref).then((response) => {
  const data = response.data;
  console.log(data.suppliers);
});
```

## SearchProductTraceability
You can execute the `SearchProductTraceability` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
searchProductTraceability(options?: ExecuteQueryOptions): QueryPromise<SearchProductTraceabilityData, undefined>;

interface SearchProductTraceabilityRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<SearchProductTraceabilityData, undefined>;
}
export const searchProductTraceabilityRef: SearchProductTraceabilityRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
searchProductTraceability(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<SearchProductTraceabilityData, undefined>;

interface SearchProductTraceabilityRef {
  ...
  (dc: DataConnect): QueryRef<SearchProductTraceabilityData, undefined>;
}
export const searchProductTraceabilityRef: SearchProductTraceabilityRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the searchProductTraceabilityRef:
```typescript
const name = searchProductTraceabilityRef.operationName;
console.log(name);
```

### Variables
The `SearchProductTraceability` query has no variables.
### Return Type
Recall that executing the `SearchProductTraceability` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `SearchProductTraceabilityData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface SearchProductTraceabilityData {
  productBatches: ({
    id: UUIDString;
    batchNumber: string;
    lotNumber?: string | null;
    serialNumber?: string | null;
    status: BatchStatus;
    expiryDate?: DateString | null;
    product: {
      id: UUIDString;
      name: string;
      gtin?: string | null;
      nappiCode?: string | null;
    } & Product_Key;
    supplier: {
      id: UUIDString;
      name: string;
    } & Supplier_Key;
    stockMovements: ({
      movementType: MovementType;
      quantity: number;
      createdAt: TimestampString;
      order?: {
        id: UUIDString;
        orderNumber: string;
        status: OrderStatus;
        createdAt: TimestampString;
        hospital: {
          id: UUIDString;
          name: string;
          customerCode: string;
        } & Hospital_Key;
        shipments: ({
          shipmentNumber: string;
          carrier: string;
          trackingNumber?: string | null;
          status: ShipmentStatus;
          hospital: {
            id: UUIDString;
            name: string;
          } & Hospital_Key;
        })[];
      } & Order_Key;
    })[];
    stockMovents: ({
      id: UUIDString;
      movementType: MovementType;
      quantity: number;
      createdAt: TimestampString;
      order?: {
        id: UUIDString;
        orderNumber: string;
        status: OrderStatus;
        createdAt: TimestampString;
        hospital: {
          id: UUIDString;
          name: string;
          customerCode: string;
        } & Hospital_Key;
        shipments: ({
          shipmentNumber: string;
          carrier: string;
          trackingNumber?: string | null;
          status: ShipmentStatus;
          hospital: {
            id: UUIDString;
            name: string;
          } & Hospital_Key;
        })[];
      } & Order_Key;
    } & StockMovement_Key)[];
  } & ProductBatch_Key)[];
}
```
### Using `SearchProductTraceability`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, searchProductTraceability } from '@dataconnect/generated';


// Call the `searchProductTraceability()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await searchProductTraceability();

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await searchProductTraceability(dataConnect);

console.log(data.productBatches);

// Or, you can use the `Promise` API.
searchProductTraceability().then((response) => {
  const data = response.data;
  console.log(data.productBatches);
});
```

### Using `SearchProductTraceability`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, searchProductTraceabilityRef } from '@dataconnect/generated';


// Call the `searchProductTraceabilityRef()` function to get a reference to the query.
const ref = searchProductTraceabilityRef();

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = searchProductTraceabilityRef(dataConnect);

// Call `executeQuery()` on the reference to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeQuery(ref);

console.log(data.productBatches);

// Or, you can use the `Promise` API.
executeQuery(ref).then((response) => {
  const data = response.data;
  console.log(data.productBatches);
});
```

## GetCurrentUser
You can execute the `GetCurrentUser` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
getCurrentUser(options?: ExecuteQueryOptions): QueryPromise<GetCurrentUserData, undefined>;

interface GetCurrentUserRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<GetCurrentUserData, undefined>;
}
export const getCurrentUserRef: GetCurrentUserRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
getCurrentUser(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<GetCurrentUserData, undefined>;

interface GetCurrentUserRef {
  ...
  (dc: DataConnect): QueryRef<GetCurrentUserData, undefined>;
}
export const getCurrentUserRef: GetCurrentUserRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the getCurrentUserRef:
```typescript
const name = getCurrentUserRef.operationName;
console.log(name);
```

### Variables
The `GetCurrentUser` query has no variables.
### Return Type
Recall that executing the `GetCurrentUser` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `GetCurrentUserData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface GetCurrentUserData {
  users: ({
    id: string;
    firstName: string;
    lastName: string;
    username?: string | null;
    email: string;
    role: UserRole;
    active: boolean;
    createdAt: TimestampString;
    updatedAt: TimestampString;
  } & User_Key)[];
}
```
### Using `GetCurrentUser`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, getCurrentUser } from '@dataconnect/generated';


// Call the `getCurrentUser()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await getCurrentUser();

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await getCurrentUser(dataConnect);

console.log(data.users);

// Or, you can use the `Promise` API.
getCurrentUser().then((response) => {
  const data = response.data;
  console.log(data.users);
});
```

### Using `GetCurrentUser`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, getCurrentUserRef } from '@dataconnect/generated';


// Call the `getCurrentUserRef()` function to get a reference to the query.
const ref = getCurrentUserRef();

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = getCurrentUserRef(dataConnect);

// Call `executeQuery()` on the reference to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeQuery(ref);

console.log(data.users);

// Or, you can use the `Promise` API.
executeQuery(ref).then((response) => {
  const data = response.data;
  console.log(data.users);
});
```

## ListUsers
You can execute the `ListUsers` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
listUsers(options?: ExecuteQueryOptions): QueryPromise<ListUsersData, undefined>;

interface ListUsersRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<ListUsersData, undefined>;
}
export const listUsersRef: ListUsersRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
listUsers(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<ListUsersData, undefined>;

interface ListUsersRef {
  ...
  (dc: DataConnect): QueryRef<ListUsersData, undefined>;
}
export const listUsersRef: ListUsersRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the listUsersRef:
```typescript
const name = listUsersRef.operationName;
console.log(name);
```

### Variables
The `ListUsers` query has no variables.
### Return Type
Recall that executing the `ListUsers` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `ListUsersData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface ListUsersData {
  users: ({
    id: string;
    firstName: string;
    lastName: string;
    username?: string | null;
    email: string;
    role: UserRole;
    active: boolean;
    createdAt: TimestampString;
    updatedAt: TimestampString;
  } & User_Key)[];
}
```
### Using `ListUsers`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, listUsers } from '@dataconnect/generated';


// Call the `listUsers()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await listUsers();

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await listUsers(dataConnect);

console.log(data.users);

// Or, you can use the `Promise` API.
listUsers().then((response) => {
  const data = response.data;
  console.log(data.users);
});
```

### Using `ListUsers`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, listUsersRef } from '@dataconnect/generated';


// Call the `listUsersRef()` function to get a reference to the query.
const ref = listUsersRef();

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = listUsersRef(dataConnect);

// Call `executeQuery()` on the reference to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeQuery(ref);

console.log(data.users);

// Or, you can use the `Promise` API.
executeQuery(ref).then((response) => {
  const data = response.data;
  console.log(data.users);
});
```

## GetProductByGtin
You can execute the `GetProductByGtin` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
getProductByGtin(vars: GetProductByGtinVariables, options?: ExecuteQueryOptions): QueryPromise<GetProductByGtinData, GetProductByGtinVariables>;

interface GetProductByGtinRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: GetProductByGtinVariables): QueryRef<GetProductByGtinData, GetProductByGtinVariables>;
}
export const getProductByGtinRef: GetProductByGtinRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
getProductByGtin(dc: DataConnect, vars: GetProductByGtinVariables, options?: ExecuteQueryOptions): QueryPromise<GetProductByGtinData, GetProductByGtinVariables>;

interface GetProductByGtinRef {
  ...
  (dc: DataConnect, vars: GetProductByGtinVariables): QueryRef<GetProductByGtinData, GetProductByGtinVariables>;
}
export const getProductByGtinRef: GetProductByGtinRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the getProductByGtinRef:
```typescript
const name = getProductByGtinRef.operationName;
console.log(name);
```

### Variables
The `GetProductByGtin` query requires an argument of type `GetProductByGtinVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface GetProductByGtinVariables {
  gtin: string;
}
```
### Return Type
Recall that executing the `GetProductByGtin` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `GetProductByGtinData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface GetProductByGtinData {
  products: ({
    id: UUIDString;
    name: string;
    sku: string;
    gtin?: string | null;
    nappiCode?: string | null;
    description?: string | null;
    category?: string | null;
    unit?: string | null;
    landedCost?: number | null;
    manufacturer: {
      id: UUIDString;
      name: string;
    } & Manufacturer_Key;
    productBatches: ({
      id: UUIDString;
      batchNumber: string;
      lotNumber?: string | null;
      status: BatchStatus;
      expiryDate?: DateString | null;
      inventory: ({
        quantity: number;
        location: {
          id: UUIDString;
          name: string;
        } & InventoryLocation_Key;
      })[];
    } & ProductBatch_Key)[];
  } & Product_Key)[];
}
```
### Using `GetProductByGtin`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, getProductByGtin, GetProductByGtinVariables } from '@dataconnect/generated';

// The `GetProductByGtin` query requires an argument of type `GetProductByGtinVariables`:
const getProductByGtinVars: GetProductByGtinVariables = {
  gtin: ..., 
};

// Call the `getProductByGtin()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await getProductByGtin(getProductByGtinVars);
// Variables can be defined inline as well.
const { data } = await getProductByGtin({ gtin: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await getProductByGtin(dataConnect, getProductByGtinVars);

console.log(data.products);

// Or, you can use the `Promise` API.
getProductByGtin(getProductByGtinVars).then((response) => {
  const data = response.data;
  console.log(data.products);
});
```

### Using `GetProductByGtin`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, getProductByGtinRef, GetProductByGtinVariables } from '@dataconnect/generated';

// The `GetProductByGtin` query requires an argument of type `GetProductByGtinVariables`:
const getProductByGtinVars: GetProductByGtinVariables = {
  gtin: ..., 
};

// Call the `getProductByGtinRef()` function to get a reference to the query.
const ref = getProductByGtinRef(getProductByGtinVars);
// Variables can be defined inline as well.
const ref = getProductByGtinRef({ gtin: ..., });

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = getProductByGtinRef(dataConnect, getProductByGtinVars);

// Call `executeQuery()` on the reference to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeQuery(ref);

console.log(data.products);

// Or, you can use the `Promise` API.
executeQuery(ref).then((response) => {
  const data = response.data;
  console.log(data.products);
});
```

## GetProductBySku
You can execute the `GetProductBySku` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
getProductBySku(vars: GetProductBySkuVariables, options?: ExecuteQueryOptions): QueryPromise<GetProductBySkuData, GetProductBySkuVariables>;

interface GetProductBySkuRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: GetProductBySkuVariables): QueryRef<GetProductBySkuData, GetProductBySkuVariables>;
}
export const getProductBySkuRef: GetProductBySkuRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
getProductBySku(dc: DataConnect, vars: GetProductBySkuVariables, options?: ExecuteQueryOptions): QueryPromise<GetProductBySkuData, GetProductBySkuVariables>;

interface GetProductBySkuRef {
  ...
  (dc: DataConnect, vars: GetProductBySkuVariables): QueryRef<GetProductBySkuData, GetProductBySkuVariables>;
}
export const getProductBySkuRef: GetProductBySkuRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the getProductBySkuRef:
```typescript
const name = getProductBySkuRef.operationName;
console.log(name);
```

### Variables
The `GetProductBySku` query requires an argument of type `GetProductBySkuVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface GetProductBySkuVariables {
  sku: string;
}
```
### Return Type
Recall that executing the `GetProductBySku` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `GetProductBySkuData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface GetProductBySkuData {
  products: ({
    id: UUIDString;
    name: string;
    sku: string;
    gtin?: string | null;
    nappiCode?: string | null;
    description?: string | null;
    category?: string | null;
    unit?: string | null;
    landedCost?: number | null;
    manufacturer: {
      id: UUIDString;
      name: string;
    } & Manufacturer_Key;
    productBatches: ({
      id: UUIDString;
      batchNumber: string;
      lotNumber?: string | null;
      status: BatchStatus;
      expiryDate?: DateString | null;
      inventory: ({
        quantity: number;
        location: {
          id: UUIDString;
          name: string;
        } & InventoryLocation_Key;
      })[];
    } & ProductBatch_Key)[];
  } & Product_Key)[];
}
```
### Using `GetProductBySku`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, getProductBySku, GetProductBySkuVariables } from '@dataconnect/generated';

// The `GetProductBySku` query requires an argument of type `GetProductBySkuVariables`:
const getProductBySkuVars: GetProductBySkuVariables = {
  sku: ..., 
};

// Call the `getProductBySku()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await getProductBySku(getProductBySkuVars);
// Variables can be defined inline as well.
const { data } = await getProductBySku({ sku: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await getProductBySku(dataConnect, getProductBySkuVars);

console.log(data.products);

// Or, you can use the `Promise` API.
getProductBySku(getProductBySkuVars).then((response) => {
  const data = response.data;
  console.log(data.products);
});
```

### Using `GetProductBySku`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, getProductBySkuRef, GetProductBySkuVariables } from '@dataconnect/generated';

// The `GetProductBySku` query requires an argument of type `GetProductBySkuVariables`:
const getProductBySkuVars: GetProductBySkuVariables = {
  sku: ..., 
};

// Call the `getProductBySkuRef()` function to get a reference to the query.
const ref = getProductBySkuRef(getProductBySkuVars);
// Variables can be defined inline as well.
const ref = getProductBySkuRef({ sku: ..., });

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = getProductBySkuRef(dataConnect, getProductBySkuVars);

// Call `executeQuery()` on the reference to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeQuery(ref);

console.log(data.products);

// Or, you can use the `Promise` API.
executeQuery(ref).then((response) => {
  const data = response.data;
  console.log(data.products);
});
```

## GetProductByNappi
You can execute the `GetProductByNappi` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
getProductByNappi(vars: GetProductByNappiVariables, options?: ExecuteQueryOptions): QueryPromise<GetProductByNappiData, GetProductByNappiVariables>;

interface GetProductByNappiRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: GetProductByNappiVariables): QueryRef<GetProductByNappiData, GetProductByNappiVariables>;
}
export const getProductByNappiRef: GetProductByNappiRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
getProductByNappi(dc: DataConnect, vars: GetProductByNappiVariables, options?: ExecuteQueryOptions): QueryPromise<GetProductByNappiData, GetProductByNappiVariables>;

interface GetProductByNappiRef {
  ...
  (dc: DataConnect, vars: GetProductByNappiVariables): QueryRef<GetProductByNappiData, GetProductByNappiVariables>;
}
export const getProductByNappiRef: GetProductByNappiRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the getProductByNappiRef:
```typescript
const name = getProductByNappiRef.operationName;
console.log(name);
```

### Variables
The `GetProductByNappi` query requires an argument of type `GetProductByNappiVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface GetProductByNappiVariables {
  nappiCode: string;
}
```
### Return Type
Recall that executing the `GetProductByNappi` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `GetProductByNappiData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface GetProductByNappiData {
  products: ({
    id: UUIDString;
    name: string;
    sku: string;
    gtin?: string | null;
    nappiCode?: string | null;
    description?: string | null;
    category?: string | null;
    unit?: string | null;
    landedCost?: number | null;
    manufacturer: {
      id: UUIDString;
      name: string;
    } & Manufacturer_Key;
    productBatches: ({
      id: UUIDString;
      batchNumber: string;
      lotNumber?: string | null;
      status: BatchStatus;
      expiryDate?: DateString | null;
      inventory: ({
        quantity: number;
        location: {
          id: UUIDString;
          name: string;
        } & InventoryLocation_Key;
      })[];
    } & ProductBatch_Key)[];
  } & Product_Key)[];
}
```
### Using `GetProductByNappi`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, getProductByNappi, GetProductByNappiVariables } from '@dataconnect/generated';

// The `GetProductByNappi` query requires an argument of type `GetProductByNappiVariables`:
const getProductByNappiVars: GetProductByNappiVariables = {
  nappiCode: ..., 
};

// Call the `getProductByNappi()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await getProductByNappi(getProductByNappiVars);
// Variables can be defined inline as well.
const { data } = await getProductByNappi({ nappiCode: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await getProductByNappi(dataConnect, getProductByNappiVars);

console.log(data.products);

// Or, you can use the `Promise` API.
getProductByNappi(getProductByNappiVars).then((response) => {
  const data = response.data;
  console.log(data.products);
});
```

### Using `GetProductByNappi`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, getProductByNappiRef, GetProductByNappiVariables } from '@dataconnect/generated';

// The `GetProductByNappi` query requires an argument of type `GetProductByNappiVariables`:
const getProductByNappiVars: GetProductByNappiVariables = {
  nappiCode: ..., 
};

// Call the `getProductByNappiRef()` function to get a reference to the query.
const ref = getProductByNappiRef(getProductByNappiVars);
// Variables can be defined inline as well.
const ref = getProductByNappiRef({ nappiCode: ..., });

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = getProductByNappiRef(dataConnect, getProductByNappiVars);

// Call `executeQuery()` on the reference to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeQuery(ref);

console.log(data.products);

// Or, you can use the `Promise` API.
executeQuery(ref).then((response) => {
  const data = response.data;
  console.log(data.products);
});
```

## ListProducts
You can execute the `ListProducts` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
listProducts(options?: ExecuteQueryOptions): QueryPromise<ListProductsData, undefined>;

interface ListProductsRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<ListProductsData, undefined>;
}
export const listProductsRef: ListProductsRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
listProducts(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<ListProductsData, undefined>;

interface ListProductsRef {
  ...
  (dc: DataConnect): QueryRef<ListProductsData, undefined>;
}
export const listProductsRef: ListProductsRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the listProductsRef:
```typescript
const name = listProductsRef.operationName;
console.log(name);
```

### Variables
The `ListProducts` query has no variables.
### Return Type
Recall that executing the `ListProducts` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `ListProductsData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface ListProductsData {
  products: ({
    id: UUIDString;
    name: string;
    sku: string;
    gtin?: string | null;
    nappiCode?: string | null;
    category?: string | null;
    unit?: string | null;
    landedCost?: number | null;
    manufacturerReference?: string | null;
    description?: string | null;
    imageUrl?: string | null;
    minimumStock?: number | null;
    active: boolean;
    createdAt: TimestampString;
    manufacturer: {
      id: UUIDString;
      name: string;
      country?: string | null;
      email?: string | null;
      phone?: string | null;
      createdAt: TimestampString;
      updatedAt: TimestampString;
    } & Manufacturer_Key;
    productBatches: ({
      id: UUIDString;
      batchNumber: string;
      lotNumber?: string | null;
      status: BatchStatus;
      serialNumber?: string | null;
      manufactureDate?: DateString | null;
      expiryDate?: DateString | null;
      quantityReceived: number;
      purchasePrice: number;
      landedCost?: number | null;
      receivedDate: DateString;
      supplier: {
        id: UUIDString;
        name: string;
      } & Supplier_Key;
      inventory: ({
        quantity: number;
        location: {
          id: UUIDString;
          name: string;
        } & InventoryLocation_Key;
      })[];
    } & ProductBatch_Key)[];
  } & Product_Key)[];
}
```
### Using `ListProducts`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, listProducts } from '@dataconnect/generated';


// Call the `listProducts()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await listProducts();

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await listProducts(dataConnect);

console.log(data.products);

// Or, you can use the `Promise` API.
listProducts().then((response) => {
  const data = response.data;
  console.log(data.products);
});
```

### Using `ListProducts`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, listProductsRef } from '@dataconnect/generated';


// Call the `listProductsRef()` function to get a reference to the query.
const ref = listProductsRef();

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = listProductsRef(dataConnect);

// Call `executeQuery()` on the reference to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeQuery(ref);

console.log(data.products);

// Or, you can use the `Promise` API.
executeQuery(ref).then((response) => {
  const data = response.data;
  console.log(data.products);
});
```

## GetProductByBarcode
You can execute the `GetProductByBarcode` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
getProductByBarcode(vars: GetProductByBarcodeVariables, options?: ExecuteQueryOptions): QueryPromise<GetProductByBarcodeData, GetProductByBarcodeVariables>;

interface GetProductByBarcodeRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: GetProductByBarcodeVariables): QueryRef<GetProductByBarcodeData, GetProductByBarcodeVariables>;
}
export const getProductByBarcodeRef: GetProductByBarcodeRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
getProductByBarcode(dc: DataConnect, vars: GetProductByBarcodeVariables, options?: ExecuteQueryOptions): QueryPromise<GetProductByBarcodeData, GetProductByBarcodeVariables>;

interface GetProductByBarcodeRef {
  ...
  (dc: DataConnect, vars: GetProductByBarcodeVariables): QueryRef<GetProductByBarcodeData, GetProductByBarcodeVariables>;
}
export const getProductByBarcodeRef: GetProductByBarcodeRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the getProductByBarcodeRef:
```typescript
const name = getProductByBarcodeRef.operationName;
console.log(name);
```

### Variables
The `GetProductByBarcode` query requires an argument of type `GetProductByBarcodeVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface GetProductByBarcodeVariables {
  barcode: string;
}
```
### Return Type
Recall that executing the `GetProductByBarcode` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `GetProductByBarcodeData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface GetProductByBarcodeData {
  products: ({
    id: UUIDString;
    name: string;
    sku: string;
    gtin?: string | null;
    nappiCode?: string | null;
    description?: string | null;
    category?: string | null;
    unit?: string | null;
    landedCost?: number | null;
    manufacturer: {
      id: UUIDString;
      name: string;
    } & Manufacturer_Key;
    productBatches: ({
      id: UUIDString;
      batchNumber: string;
      lotNumber?: string | null;
      status: BatchStatus;
      expiryDate?: DateString | null;
      inventory: ({
        quantity: number;
        location: {
          id: UUIDString;
          name: string;
        } & InventoryLocation_Key;
      })[];
    } & ProductBatch_Key)[];
  } & Product_Key)[];
}
```
### Using `GetProductByBarcode`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, getProductByBarcode, GetProductByBarcodeVariables } from '@dataconnect/generated';

// The `GetProductByBarcode` query requires an argument of type `GetProductByBarcodeVariables`:
const getProductByBarcodeVars: GetProductByBarcodeVariables = {
  barcode: ..., 
};

// Call the `getProductByBarcode()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await getProductByBarcode(getProductByBarcodeVars);
// Variables can be defined inline as well.
const { data } = await getProductByBarcode({ barcode: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await getProductByBarcode(dataConnect, getProductByBarcodeVars);

console.log(data.products);

// Or, you can use the `Promise` API.
getProductByBarcode(getProductByBarcodeVars).then((response) => {
  const data = response.data;
  console.log(data.products);
});
```

### Using `GetProductByBarcode`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, getProductByBarcodeRef, GetProductByBarcodeVariables } from '@dataconnect/generated';

// The `GetProductByBarcode` query requires an argument of type `GetProductByBarcodeVariables`:
const getProductByBarcodeVars: GetProductByBarcodeVariables = {
  barcode: ..., 
};

// Call the `getProductByBarcodeRef()` function to get a reference to the query.
const ref = getProductByBarcodeRef(getProductByBarcodeVars);
// Variables can be defined inline as well.
const ref = getProductByBarcodeRef({ barcode: ..., });

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = getProductByBarcodeRef(dataConnect, getProductByBarcodeVars);

// Call `executeQuery()` on the reference to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeQuery(ref);

console.log(data.products);

// Or, you can use the `Promise` API.
executeQuery(ref).then((response) => {
  const data = response.data;
  console.log(data.products);
});
```

## FindCaptureDuplicates
You can execute the `FindCaptureDuplicates` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
findCaptureDuplicates(vars: FindCaptureDuplicatesVariables, options?: ExecuteQueryOptions): QueryPromise<FindCaptureDuplicatesData, FindCaptureDuplicatesVariables>;

interface FindCaptureDuplicatesRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: FindCaptureDuplicatesVariables): QueryRef<FindCaptureDuplicatesData, FindCaptureDuplicatesVariables>;
}
export const findCaptureDuplicatesRef: FindCaptureDuplicatesRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
findCaptureDuplicates(dc: DataConnect, vars: FindCaptureDuplicatesVariables, options?: ExecuteQueryOptions): QueryPromise<FindCaptureDuplicatesData, FindCaptureDuplicatesVariables>;

interface FindCaptureDuplicatesRef {
  ...
  (dc: DataConnect, vars: FindCaptureDuplicatesVariables): QueryRef<FindCaptureDuplicatesData, FindCaptureDuplicatesVariables>;
}
export const findCaptureDuplicatesRef: FindCaptureDuplicatesRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the findCaptureDuplicatesRef:
```typescript
const name = findCaptureDuplicatesRef.operationName;
console.log(name);
```

### Variables
The `FindCaptureDuplicates` query requires an argument of type `FindCaptureDuplicatesVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface FindCaptureDuplicatesVariables {
  gtins: string[];
  skus: string[];
  serialNumbers: string[];
}
```
### Return Type
Recall that executing the `FindCaptureDuplicates` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `FindCaptureDuplicatesData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface FindCaptureDuplicatesData {
  gtinMatches: ({
    id: UUIDString;
    name: string;
    sku: string;
    gtin?: string | null;
  } & Product_Key)[];
  skuMatches: ({
    id: UUIDString;
    name: string;
    sku: string;
  } & Product_Key)[];
  serialMatches: ({
    id: UUIDString;
    batchNumber: string;
    serialNumber?: string | null;
    product: {
      id: UUIDString;
      name: string;
      sku: string;
    } & Product_Key;
  } & ProductBatch_Key)[];
}
```
### Using `FindCaptureDuplicates`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, findCaptureDuplicates, FindCaptureDuplicatesVariables } from '@dataconnect/generated';

// The `FindCaptureDuplicates` query requires an argument of type `FindCaptureDuplicatesVariables`:
const findCaptureDuplicatesVars: FindCaptureDuplicatesVariables = {
  gtins: ..., 
  skus: ..., 
  serialNumbers: ..., 
};

// Call the `findCaptureDuplicates()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await findCaptureDuplicates(findCaptureDuplicatesVars);
// Variables can be defined inline as well.
const { data } = await findCaptureDuplicates({ gtins: ..., skus: ..., serialNumbers: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await findCaptureDuplicates(dataConnect, findCaptureDuplicatesVars);

console.log(data.gtinMatches);
console.log(data.skuMatches);
console.log(data.serialMatches);

// Or, you can use the `Promise` API.
findCaptureDuplicates(findCaptureDuplicatesVars).then((response) => {
  const data = response.data;
  console.log(data.gtinMatches);
  console.log(data.skuMatches);
  console.log(data.serialMatches);
});
```

### Using `FindCaptureDuplicates`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, findCaptureDuplicatesRef, FindCaptureDuplicatesVariables } from '@dataconnect/generated';

// The `FindCaptureDuplicates` query requires an argument of type `FindCaptureDuplicatesVariables`:
const findCaptureDuplicatesVars: FindCaptureDuplicatesVariables = {
  gtins: ..., 
  skus: ..., 
  serialNumbers: ..., 
};

// Call the `findCaptureDuplicatesRef()` function to get a reference to the query.
const ref = findCaptureDuplicatesRef(findCaptureDuplicatesVars);
// Variables can be defined inline as well.
const ref = findCaptureDuplicatesRef({ gtins: ..., skus: ..., serialNumbers: ..., });

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = findCaptureDuplicatesRef(dataConnect, findCaptureDuplicatesVars);

// Call `executeQuery()` on the reference to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeQuery(ref);

console.log(data.gtinMatches);
console.log(data.skuMatches);
console.log(data.serialMatches);

// Or, you can use the `Promise` API.
executeQuery(ref).then((response) => {
  const data = response.data;
  console.log(data.gtinMatches);
  console.log(data.skuMatches);
  console.log(data.serialMatches);
});
```

# Mutations

There are two ways to execute a Data Connect Mutation using the generated Web SDK:
- Using a Mutation Reference function, which returns a `MutationRef`
  - The `MutationRef` can be used as an argument to `executeMutation()`, which will execute the Mutation and return a `MutationPromise`
- Using an action shortcut function, which returns a `MutationPromise`
  - Calling the action shortcut function will execute the Mutation and return a `MutationPromise`

The following is true for both the action shortcut function and the `MutationRef` function:
- The `MutationPromise` returned will resolve to the result of the Mutation once it has finished executing
- If the Mutation accepts arguments, both the action shortcut function and the `MutationRef` function accept a single argument: an object that contains all the required variables (and the optional variables) for the Mutation
- Both functions can be called with or without passing in a `DataConnect` instance as an argument. If no `DataConnect` argument is passed in, then the generated SDK will call `getDataConnect(connectorConfig)` behind the scenes for you.

Below are examples of how to use the `example` connector's generated functions to execute each mutation. You can also follow the examples from the [Data Connect documentation](https://firebase.google.com/docs/data-connect/web-sdk#using-mutations).

## CreateManufacturerRecord
You can execute the `CreateManufacturerRecord` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
createManufacturerRecord(vars: CreateManufacturerRecordVariables): MutationPromise<CreateManufacturerRecordData, CreateManufacturerRecordVariables>;

interface CreateManufacturerRecordRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateManufacturerRecordVariables): MutationRef<CreateManufacturerRecordData, CreateManufacturerRecordVariables>;
}
export const createManufacturerRecordRef: CreateManufacturerRecordRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
createManufacturerRecord(dc: DataConnect, vars: CreateManufacturerRecordVariables): MutationPromise<CreateManufacturerRecordData, CreateManufacturerRecordVariables>;

interface CreateManufacturerRecordRef {
  ...
  (dc: DataConnect, vars: CreateManufacturerRecordVariables): MutationRef<CreateManufacturerRecordData, CreateManufacturerRecordVariables>;
}
export const createManufacturerRecordRef: CreateManufacturerRecordRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the createManufacturerRecordRef:
```typescript
const name = createManufacturerRecordRef.operationName;
console.log(name);
```

### Variables
The `CreateManufacturerRecord` mutation requires an argument of type `CreateManufacturerRecordVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface CreateManufacturerRecordVariables {
  name: string;
  country?: string | null;
  email?: string | null;
  phone?: string | null;
}
```
### Return Type
Recall that executing the `CreateManufacturerRecord` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `CreateManufacturerRecordData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface CreateManufacturerRecordData {
  manufacturer_insert: Manufacturer_Key;
}
```
### Using `CreateManufacturerRecord`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, createManufacturerRecord, CreateManufacturerRecordVariables } from '@dataconnect/generated';

// The `CreateManufacturerRecord` mutation requires an argument of type `CreateManufacturerRecordVariables`:
const createManufacturerRecordVars: CreateManufacturerRecordVariables = {
  name: ..., 
  country: ..., // optional
  email: ..., // optional
  phone: ..., // optional
};

// Call the `createManufacturerRecord()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await createManufacturerRecord(createManufacturerRecordVars);
// Variables can be defined inline as well.
const { data } = await createManufacturerRecord({ name: ..., country: ..., email: ..., phone: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await createManufacturerRecord(dataConnect, createManufacturerRecordVars);

console.log(data.manufacturer_insert);

// Or, you can use the `Promise` API.
createManufacturerRecord(createManufacturerRecordVars).then((response) => {
  const data = response.data;
  console.log(data.manufacturer_insert);
});
```

### Using `CreateManufacturerRecord`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, createManufacturerRecordRef, CreateManufacturerRecordVariables } from '@dataconnect/generated';

// The `CreateManufacturerRecord` mutation requires an argument of type `CreateManufacturerRecordVariables`:
const createManufacturerRecordVars: CreateManufacturerRecordVariables = {
  name: ..., 
  country: ..., // optional
  email: ..., // optional
  phone: ..., // optional
};

// Call the `createManufacturerRecordRef()` function to get a reference to the mutation.
const ref = createManufacturerRecordRef(createManufacturerRecordVars);
// Variables can be defined inline as well.
const ref = createManufacturerRecordRef({ name: ..., country: ..., email: ..., phone: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = createManufacturerRecordRef(dataConnect, createManufacturerRecordVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.manufacturer_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.manufacturer_insert);
});
```

## DeleteManufacturerRecord
You can execute the `DeleteManufacturerRecord` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
deleteManufacturerRecord(vars: DeleteManufacturerRecordVariables): MutationPromise<DeleteManufacturerRecordData, DeleteManufacturerRecordVariables>;

interface DeleteManufacturerRecordRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: DeleteManufacturerRecordVariables): MutationRef<DeleteManufacturerRecordData, DeleteManufacturerRecordVariables>;
}
export const deleteManufacturerRecordRef: DeleteManufacturerRecordRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
deleteManufacturerRecord(dc: DataConnect, vars: DeleteManufacturerRecordVariables): MutationPromise<DeleteManufacturerRecordData, DeleteManufacturerRecordVariables>;

interface DeleteManufacturerRecordRef {
  ...
  (dc: DataConnect, vars: DeleteManufacturerRecordVariables): MutationRef<DeleteManufacturerRecordData, DeleteManufacturerRecordVariables>;
}
export const deleteManufacturerRecordRef: DeleteManufacturerRecordRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the deleteManufacturerRecordRef:
```typescript
const name = deleteManufacturerRecordRef.operationName;
console.log(name);
```

### Variables
The `DeleteManufacturerRecord` mutation requires an argument of type `DeleteManufacturerRecordVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface DeleteManufacturerRecordVariables {
  id: UUIDString;
}
```
### Return Type
Recall that executing the `DeleteManufacturerRecord` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `DeleteManufacturerRecordData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface DeleteManufacturerRecordData {
  manufacturer_delete?: Manufacturer_Key | null;
}
```
### Using `DeleteManufacturerRecord`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, deleteManufacturerRecord, DeleteManufacturerRecordVariables } from '@dataconnect/generated';

// The `DeleteManufacturerRecord` mutation requires an argument of type `DeleteManufacturerRecordVariables`:
const deleteManufacturerRecordVars: DeleteManufacturerRecordVariables = {
  id: ..., 
};

// Call the `deleteManufacturerRecord()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await deleteManufacturerRecord(deleteManufacturerRecordVars);
// Variables can be defined inline as well.
const { data } = await deleteManufacturerRecord({ id: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await deleteManufacturerRecord(dataConnect, deleteManufacturerRecordVars);

console.log(data.manufacturer_delete);

// Or, you can use the `Promise` API.
deleteManufacturerRecord(deleteManufacturerRecordVars).then((response) => {
  const data = response.data;
  console.log(data.manufacturer_delete);
});
```

### Using `DeleteManufacturerRecord`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, deleteManufacturerRecordRef, DeleteManufacturerRecordVariables } from '@dataconnect/generated';

// The `DeleteManufacturerRecord` mutation requires an argument of type `DeleteManufacturerRecordVariables`:
const deleteManufacturerRecordVars: DeleteManufacturerRecordVariables = {
  id: ..., 
};

// Call the `deleteManufacturerRecordRef()` function to get a reference to the mutation.
const ref = deleteManufacturerRecordRef(deleteManufacturerRecordVars);
// Variables can be defined inline as well.
const ref = deleteManufacturerRecordRef({ id: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = deleteManufacturerRecordRef(dataConnect, deleteManufacturerRecordVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.manufacturer_delete);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.manufacturer_delete);
});
```

## CreateSupplierRecord
You can execute the `CreateSupplierRecord` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
createSupplierRecord(vars: CreateSupplierRecordVariables): MutationPromise<CreateSupplierRecordData, CreateSupplierRecordVariables>;

interface CreateSupplierRecordRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateSupplierRecordVariables): MutationRef<CreateSupplierRecordData, CreateSupplierRecordVariables>;
}
export const createSupplierRecordRef: CreateSupplierRecordRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
createSupplierRecord(dc: DataConnect, vars: CreateSupplierRecordVariables): MutationPromise<CreateSupplierRecordData, CreateSupplierRecordVariables>;

interface CreateSupplierRecordRef {
  ...
  (dc: DataConnect, vars: CreateSupplierRecordVariables): MutationRef<CreateSupplierRecordData, CreateSupplierRecordVariables>;
}
export const createSupplierRecordRef: CreateSupplierRecordRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the createSupplierRecordRef:
```typescript
const name = createSupplierRecordRef.operationName;
console.log(name);
```

### Variables
The `CreateSupplierRecord` mutation requires an argument of type `CreateSupplierRecordVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface CreateSupplierRecordVariables {
  name: string;
  manufacturerId?: UUIDString | null;
  email?: string | null;
  phone?: string | null;
  currency?: string | null;
}
```
### Return Type
Recall that executing the `CreateSupplierRecord` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `CreateSupplierRecordData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface CreateSupplierRecordData {
  supplier_insert: Supplier_Key;
}
```
### Using `CreateSupplierRecord`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, createSupplierRecord, CreateSupplierRecordVariables } from '@dataconnect/generated';

// The `CreateSupplierRecord` mutation requires an argument of type `CreateSupplierRecordVariables`:
const createSupplierRecordVars: CreateSupplierRecordVariables = {
  name: ..., 
  manufacturerId: ..., // optional
  email: ..., // optional
  phone: ..., // optional
  currency: ..., // optional
};

// Call the `createSupplierRecord()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await createSupplierRecord(createSupplierRecordVars);
// Variables can be defined inline as well.
const { data } = await createSupplierRecord({ name: ..., manufacturerId: ..., email: ..., phone: ..., currency: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await createSupplierRecord(dataConnect, createSupplierRecordVars);

console.log(data.supplier_insert);

// Or, you can use the `Promise` API.
createSupplierRecord(createSupplierRecordVars).then((response) => {
  const data = response.data;
  console.log(data.supplier_insert);
});
```

### Using `CreateSupplierRecord`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, createSupplierRecordRef, CreateSupplierRecordVariables } from '@dataconnect/generated';

// The `CreateSupplierRecord` mutation requires an argument of type `CreateSupplierRecordVariables`:
const createSupplierRecordVars: CreateSupplierRecordVariables = {
  name: ..., 
  manufacturerId: ..., // optional
  email: ..., // optional
  phone: ..., // optional
  currency: ..., // optional
};

// Call the `createSupplierRecordRef()` function to get a reference to the mutation.
const ref = createSupplierRecordRef(createSupplierRecordVars);
// Variables can be defined inline as well.
const ref = createSupplierRecordRef({ name: ..., manufacturerId: ..., email: ..., phone: ..., currency: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = createSupplierRecordRef(dataConnect, createSupplierRecordVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.supplier_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.supplier_insert);
});
```

## DeleteSupplierRecord
You can execute the `DeleteSupplierRecord` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
deleteSupplierRecord(vars: DeleteSupplierRecordVariables): MutationPromise<DeleteSupplierRecordData, DeleteSupplierRecordVariables>;

interface DeleteSupplierRecordRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: DeleteSupplierRecordVariables): MutationRef<DeleteSupplierRecordData, DeleteSupplierRecordVariables>;
}
export const deleteSupplierRecordRef: DeleteSupplierRecordRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
deleteSupplierRecord(dc: DataConnect, vars: DeleteSupplierRecordVariables): MutationPromise<DeleteSupplierRecordData, DeleteSupplierRecordVariables>;

interface DeleteSupplierRecordRef {
  ...
  (dc: DataConnect, vars: DeleteSupplierRecordVariables): MutationRef<DeleteSupplierRecordData, DeleteSupplierRecordVariables>;
}
export const deleteSupplierRecordRef: DeleteSupplierRecordRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the deleteSupplierRecordRef:
```typescript
const name = deleteSupplierRecordRef.operationName;
console.log(name);
```

### Variables
The `DeleteSupplierRecord` mutation requires an argument of type `DeleteSupplierRecordVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface DeleteSupplierRecordVariables {
  id: UUIDString;
}
```
### Return Type
Recall that executing the `DeleteSupplierRecord` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `DeleteSupplierRecordData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface DeleteSupplierRecordData {
  supplier_delete?: Supplier_Key | null;
}
```
### Using `DeleteSupplierRecord`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, deleteSupplierRecord, DeleteSupplierRecordVariables } from '@dataconnect/generated';

// The `DeleteSupplierRecord` mutation requires an argument of type `DeleteSupplierRecordVariables`:
const deleteSupplierRecordVars: DeleteSupplierRecordVariables = {
  id: ..., 
};

// Call the `deleteSupplierRecord()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await deleteSupplierRecord(deleteSupplierRecordVars);
// Variables can be defined inline as well.
const { data } = await deleteSupplierRecord({ id: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await deleteSupplierRecord(dataConnect, deleteSupplierRecordVars);

console.log(data.supplier_delete);

// Or, you can use the `Promise` API.
deleteSupplierRecord(deleteSupplierRecordVars).then((response) => {
  const data = response.data;
  console.log(data.supplier_delete);
});
```

### Using `DeleteSupplierRecord`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, deleteSupplierRecordRef, DeleteSupplierRecordVariables } from '@dataconnect/generated';

// The `DeleteSupplierRecord` mutation requires an argument of type `DeleteSupplierRecordVariables`:
const deleteSupplierRecordVars: DeleteSupplierRecordVariables = {
  id: ..., 
};

// Call the `deleteSupplierRecordRef()` function to get a reference to the mutation.
const ref = deleteSupplierRecordRef(deleteSupplierRecordVars);
// Variables can be defined inline as well.
const ref = deleteSupplierRecordRef({ id: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = deleteSupplierRecordRef(dataConnect, deleteSupplierRecordVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.supplier_delete);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.supplier_delete);
});
```

## CreateLocationRecord
You can execute the `CreateLocationRecord` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
createLocationRecord(vars: CreateLocationRecordVariables): MutationPromise<CreateLocationRecordData, CreateLocationRecordVariables>;

interface CreateLocationRecordRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateLocationRecordVariables): MutationRef<CreateLocationRecordData, CreateLocationRecordVariables>;
}
export const createLocationRecordRef: CreateLocationRecordRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
createLocationRecord(dc: DataConnect, vars: CreateLocationRecordVariables): MutationPromise<CreateLocationRecordData, CreateLocationRecordVariables>;

interface CreateLocationRecordRef {
  ...
  (dc: DataConnect, vars: CreateLocationRecordVariables): MutationRef<CreateLocationRecordData, CreateLocationRecordVariables>;
}
export const createLocationRecordRef: CreateLocationRecordRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the createLocationRecordRef:
```typescript
const name = createLocationRecordRef.operationName;
console.log(name);
```

### Variables
The `CreateLocationRecord` mutation requires an argument of type `CreateLocationRecordVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface CreateLocationRecordVariables {
  name: string;
  description?: string | null;
}
```
### Return Type
Recall that executing the `CreateLocationRecord` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `CreateLocationRecordData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface CreateLocationRecordData {
  inventoryLocation_insert: InventoryLocation_Key;
}
```
### Using `CreateLocationRecord`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, createLocationRecord, CreateLocationRecordVariables } from '@dataconnect/generated';

// The `CreateLocationRecord` mutation requires an argument of type `CreateLocationRecordVariables`:
const createLocationRecordVars: CreateLocationRecordVariables = {
  name: ..., 
  description: ..., // optional
};

// Call the `createLocationRecord()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await createLocationRecord(createLocationRecordVars);
// Variables can be defined inline as well.
const { data } = await createLocationRecord({ name: ..., description: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await createLocationRecord(dataConnect, createLocationRecordVars);

console.log(data.inventoryLocation_insert);

// Or, you can use the `Promise` API.
createLocationRecord(createLocationRecordVars).then((response) => {
  const data = response.data;
  console.log(data.inventoryLocation_insert);
});
```

### Using `CreateLocationRecord`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, createLocationRecordRef, CreateLocationRecordVariables } from '@dataconnect/generated';

// The `CreateLocationRecord` mutation requires an argument of type `CreateLocationRecordVariables`:
const createLocationRecordVars: CreateLocationRecordVariables = {
  name: ..., 
  description: ..., // optional
};

// Call the `createLocationRecordRef()` function to get a reference to the mutation.
const ref = createLocationRecordRef(createLocationRecordVars);
// Variables can be defined inline as well.
const ref = createLocationRecordRef({ name: ..., description: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = createLocationRecordRef(dataConnect, createLocationRecordVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.inventoryLocation_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.inventoryLocation_insert);
});
```

## DeleteLocationRecord
You can execute the `DeleteLocationRecord` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
deleteLocationRecord(vars: DeleteLocationRecordVariables): MutationPromise<DeleteLocationRecordData, DeleteLocationRecordVariables>;

interface DeleteLocationRecordRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: DeleteLocationRecordVariables): MutationRef<DeleteLocationRecordData, DeleteLocationRecordVariables>;
}
export const deleteLocationRecordRef: DeleteLocationRecordRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
deleteLocationRecord(dc: DataConnect, vars: DeleteLocationRecordVariables): MutationPromise<DeleteLocationRecordData, DeleteLocationRecordVariables>;

interface DeleteLocationRecordRef {
  ...
  (dc: DataConnect, vars: DeleteLocationRecordVariables): MutationRef<DeleteLocationRecordData, DeleteLocationRecordVariables>;
}
export const deleteLocationRecordRef: DeleteLocationRecordRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the deleteLocationRecordRef:
```typescript
const name = deleteLocationRecordRef.operationName;
console.log(name);
```

### Variables
The `DeleteLocationRecord` mutation requires an argument of type `DeleteLocationRecordVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface DeleteLocationRecordVariables {
  id: UUIDString;
}
```
### Return Type
Recall that executing the `DeleteLocationRecord` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `DeleteLocationRecordData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface DeleteLocationRecordData {
  inventoryLocation_delete?: InventoryLocation_Key | null;
}
```
### Using `DeleteLocationRecord`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, deleteLocationRecord, DeleteLocationRecordVariables } from '@dataconnect/generated';

// The `DeleteLocationRecord` mutation requires an argument of type `DeleteLocationRecordVariables`:
const deleteLocationRecordVars: DeleteLocationRecordVariables = {
  id: ..., 
};

// Call the `deleteLocationRecord()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await deleteLocationRecord(deleteLocationRecordVars);
// Variables can be defined inline as well.
const { data } = await deleteLocationRecord({ id: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await deleteLocationRecord(dataConnect, deleteLocationRecordVars);

console.log(data.inventoryLocation_delete);

// Or, you can use the `Promise` API.
deleteLocationRecord(deleteLocationRecordVars).then((response) => {
  const data = response.data;
  console.log(data.inventoryLocation_delete);
});
```

### Using `DeleteLocationRecord`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, deleteLocationRecordRef, DeleteLocationRecordVariables } from '@dataconnect/generated';

// The `DeleteLocationRecord` mutation requires an argument of type `DeleteLocationRecordVariables`:
const deleteLocationRecordVars: DeleteLocationRecordVariables = {
  id: ..., 
};

// Call the `deleteLocationRecordRef()` function to get a reference to the mutation.
const ref = deleteLocationRecordRef(deleteLocationRecordVars);
// Variables can be defined inline as well.
const ref = deleteLocationRecordRef({ id: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = deleteLocationRecordRef(dataConnect, deleteLocationRecordVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.inventoryLocation_delete);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.inventoryLocation_delete);
});
```

## CreateHospitalRecord
You can execute the `CreateHospitalRecord` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
createHospitalRecord(vars: CreateHospitalRecordVariables): MutationPromise<CreateHospitalRecordData, CreateHospitalRecordVariables>;

interface CreateHospitalRecordRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateHospitalRecordVariables): MutationRef<CreateHospitalRecordData, CreateHospitalRecordVariables>;
}
export const createHospitalRecordRef: CreateHospitalRecordRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
createHospitalRecord(dc: DataConnect, vars: CreateHospitalRecordVariables): MutationPromise<CreateHospitalRecordData, CreateHospitalRecordVariables>;

interface CreateHospitalRecordRef {
  ...
  (dc: DataConnect, vars: CreateHospitalRecordVariables): MutationRef<CreateHospitalRecordData, CreateHospitalRecordVariables>;
}
export const createHospitalRecordRef: CreateHospitalRecordRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the createHospitalRecordRef:
```typescript
const name = createHospitalRecordRef.operationName;
console.log(name);
```

### Variables
The `CreateHospitalRecord` mutation requires an argument of type `CreateHospitalRecordVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface CreateHospitalRecordVariables {
  customerCode: string;
  name: string;
  address?: string | null;
  phone?: string | null;
  email?: string | null;
}
```
### Return Type
Recall that executing the `CreateHospitalRecord` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `CreateHospitalRecordData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface CreateHospitalRecordData {
  hospital_insert: Hospital_Key;
}
```
### Using `CreateHospitalRecord`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, createHospitalRecord, CreateHospitalRecordVariables } from '@dataconnect/generated';

// The `CreateHospitalRecord` mutation requires an argument of type `CreateHospitalRecordVariables`:
const createHospitalRecordVars: CreateHospitalRecordVariables = {
  customerCode: ..., 
  name: ..., 
  address: ..., // optional
  phone: ..., // optional
  email: ..., // optional
};

// Call the `createHospitalRecord()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await createHospitalRecord(createHospitalRecordVars);
// Variables can be defined inline as well.
const { data } = await createHospitalRecord({ customerCode: ..., name: ..., address: ..., phone: ..., email: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await createHospitalRecord(dataConnect, createHospitalRecordVars);

console.log(data.hospital_insert);

// Or, you can use the `Promise` API.
createHospitalRecord(createHospitalRecordVars).then((response) => {
  const data = response.data;
  console.log(data.hospital_insert);
});
```

### Using `CreateHospitalRecord`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, createHospitalRecordRef, CreateHospitalRecordVariables } from '@dataconnect/generated';

// The `CreateHospitalRecord` mutation requires an argument of type `CreateHospitalRecordVariables`:
const createHospitalRecordVars: CreateHospitalRecordVariables = {
  customerCode: ..., 
  name: ..., 
  address: ..., // optional
  phone: ..., // optional
  email: ..., // optional
};

// Call the `createHospitalRecordRef()` function to get a reference to the mutation.
const ref = createHospitalRecordRef(createHospitalRecordVars);
// Variables can be defined inline as well.
const ref = createHospitalRecordRef({ customerCode: ..., name: ..., address: ..., phone: ..., email: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = createHospitalRecordRef(dataConnect, createHospitalRecordVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.hospital_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.hospital_insert);
});
```

## DeleteHospitalRecord
You can execute the `DeleteHospitalRecord` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
deleteHospitalRecord(vars: DeleteHospitalRecordVariables): MutationPromise<DeleteHospitalRecordData, DeleteHospitalRecordVariables>;

interface DeleteHospitalRecordRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: DeleteHospitalRecordVariables): MutationRef<DeleteHospitalRecordData, DeleteHospitalRecordVariables>;
}
export const deleteHospitalRecordRef: DeleteHospitalRecordRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
deleteHospitalRecord(dc: DataConnect, vars: DeleteHospitalRecordVariables): MutationPromise<DeleteHospitalRecordData, DeleteHospitalRecordVariables>;

interface DeleteHospitalRecordRef {
  ...
  (dc: DataConnect, vars: DeleteHospitalRecordVariables): MutationRef<DeleteHospitalRecordData, DeleteHospitalRecordVariables>;
}
export const deleteHospitalRecordRef: DeleteHospitalRecordRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the deleteHospitalRecordRef:
```typescript
const name = deleteHospitalRecordRef.operationName;
console.log(name);
```

### Variables
The `DeleteHospitalRecord` mutation requires an argument of type `DeleteHospitalRecordVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface DeleteHospitalRecordVariables {
  id: UUIDString;
}
```
### Return Type
Recall that executing the `DeleteHospitalRecord` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `DeleteHospitalRecordData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface DeleteHospitalRecordData {
  hospital_delete?: Hospital_Key | null;
}
```
### Using `DeleteHospitalRecord`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, deleteHospitalRecord, DeleteHospitalRecordVariables } from '@dataconnect/generated';

// The `DeleteHospitalRecord` mutation requires an argument of type `DeleteHospitalRecordVariables`:
const deleteHospitalRecordVars: DeleteHospitalRecordVariables = {
  id: ..., 
};

// Call the `deleteHospitalRecord()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await deleteHospitalRecord(deleteHospitalRecordVars);
// Variables can be defined inline as well.
const { data } = await deleteHospitalRecord({ id: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await deleteHospitalRecord(dataConnect, deleteHospitalRecordVars);

console.log(data.hospital_delete);

// Or, you can use the `Promise` API.
deleteHospitalRecord(deleteHospitalRecordVars).then((response) => {
  const data = response.data;
  console.log(data.hospital_delete);
});
```

### Using `DeleteHospitalRecord`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, deleteHospitalRecordRef, DeleteHospitalRecordVariables } from '@dataconnect/generated';

// The `DeleteHospitalRecord` mutation requires an argument of type `DeleteHospitalRecordVariables`:
const deleteHospitalRecordVars: DeleteHospitalRecordVariables = {
  id: ..., 
};

// Call the `deleteHospitalRecordRef()` function to get a reference to the mutation.
const ref = deleteHospitalRecordRef(deleteHospitalRecordVars);
// Variables can be defined inline as well.
const ref = deleteHospitalRecordRef({ id: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = deleteHospitalRecordRef(dataConnect, deleteHospitalRecordVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.hospital_delete);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.hospital_delete);
});
```

## DeleteUserRecord
You can execute the `DeleteUserRecord` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
deleteUserRecord(vars: DeleteUserRecordVariables): MutationPromise<DeleteUserRecordData, DeleteUserRecordVariables>;

interface DeleteUserRecordRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: DeleteUserRecordVariables): MutationRef<DeleteUserRecordData, DeleteUserRecordVariables>;
}
export const deleteUserRecordRef: DeleteUserRecordRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
deleteUserRecord(dc: DataConnect, vars: DeleteUserRecordVariables): MutationPromise<DeleteUserRecordData, DeleteUserRecordVariables>;

interface DeleteUserRecordRef {
  ...
  (dc: DataConnect, vars: DeleteUserRecordVariables): MutationRef<DeleteUserRecordData, DeleteUserRecordVariables>;
}
export const deleteUserRecordRef: DeleteUserRecordRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the deleteUserRecordRef:
```typescript
const name = deleteUserRecordRef.operationName;
console.log(name);
```

### Variables
The `DeleteUserRecord` mutation requires an argument of type `DeleteUserRecordVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface DeleteUserRecordVariables {
  id: string;
}
```
### Return Type
Recall that executing the `DeleteUserRecord` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `DeleteUserRecordData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface DeleteUserRecordData {
  user_delete?: User_Key | null;
}
```
### Using `DeleteUserRecord`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, deleteUserRecord, DeleteUserRecordVariables } from '@dataconnect/generated';

// The `DeleteUserRecord` mutation requires an argument of type `DeleteUserRecordVariables`:
const deleteUserRecordVars: DeleteUserRecordVariables = {
  id: ..., 
};

// Call the `deleteUserRecord()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await deleteUserRecord(deleteUserRecordVars);
// Variables can be defined inline as well.
const { data } = await deleteUserRecord({ id: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await deleteUserRecord(dataConnect, deleteUserRecordVars);

console.log(data.user_delete);

// Or, you can use the `Promise` API.
deleteUserRecord(deleteUserRecordVars).then((response) => {
  const data = response.data;
  console.log(data.user_delete);
});
```

### Using `DeleteUserRecord`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, deleteUserRecordRef, DeleteUserRecordVariables } from '@dataconnect/generated';

// The `DeleteUserRecord` mutation requires an argument of type `DeleteUserRecordVariables`:
const deleteUserRecordVars: DeleteUserRecordVariables = {
  id: ..., 
};

// Call the `deleteUserRecordRef()` function to get a reference to the mutation.
const ref = deleteUserRecordRef(deleteUserRecordVars);
// Variables can be defined inline as well.
const ref = deleteUserRecordRef({ id: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = deleteUserRecordRef(dataConnect, deleteUserRecordVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.user_delete);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.user_delete);
});
```

## UpdateUserStatus
You can execute the `UpdateUserStatus` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
updateUserStatus(vars: UpdateUserStatusVariables): MutationPromise<UpdateUserStatusData, UpdateUserStatusVariables>;

interface UpdateUserStatusRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: UpdateUserStatusVariables): MutationRef<UpdateUserStatusData, UpdateUserStatusVariables>;
}
export const updateUserStatusRef: UpdateUserStatusRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
updateUserStatus(dc: DataConnect, vars: UpdateUserStatusVariables): MutationPromise<UpdateUserStatusData, UpdateUserStatusVariables>;

interface UpdateUserStatusRef {
  ...
  (dc: DataConnect, vars: UpdateUserStatusVariables): MutationRef<UpdateUserStatusData, UpdateUserStatusVariables>;
}
export const updateUserStatusRef: UpdateUserStatusRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the updateUserStatusRef:
```typescript
const name = updateUserStatusRef.operationName;
console.log(name);
```

### Variables
The `UpdateUserStatus` mutation requires an argument of type `UpdateUserStatusVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface UpdateUserStatusVariables {
  id: string;
  active: boolean;
}
```
### Return Type
Recall that executing the `UpdateUserStatus` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `UpdateUserStatusData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface UpdateUserStatusData {
  user_update?: User_Key | null;
}
```
### Using `UpdateUserStatus`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, updateUserStatus, UpdateUserStatusVariables } from '@dataconnect/generated';

// The `UpdateUserStatus` mutation requires an argument of type `UpdateUserStatusVariables`:
const updateUserStatusVars: UpdateUserStatusVariables = {
  id: ..., 
  active: ..., 
};

// Call the `updateUserStatus()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await updateUserStatus(updateUserStatusVars);
// Variables can be defined inline as well.
const { data } = await updateUserStatus({ id: ..., active: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await updateUserStatus(dataConnect, updateUserStatusVars);

console.log(data.user_update);

// Or, you can use the `Promise` API.
updateUserStatus(updateUserStatusVars).then((response) => {
  const data = response.data;
  console.log(data.user_update);
});
```

### Using `UpdateUserStatus`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, updateUserStatusRef, UpdateUserStatusVariables } from '@dataconnect/generated';

// The `UpdateUserStatus` mutation requires an argument of type `UpdateUserStatusVariables`:
const updateUserStatusVars: UpdateUserStatusVariables = {
  id: ..., 
  active: ..., 
};

// Call the `updateUserStatusRef()` function to get a reference to the mutation.
const ref = updateUserStatusRef(updateUserStatusVars);
// Variables can be defined inline as well.
const ref = updateUserStatusRef({ id: ..., active: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = updateUserStatusRef(dataConnect, updateUserStatusVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.user_update);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.user_update);
});
```

## CreateUser
You can execute the `CreateUser` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
createUser(vars: CreateUserVariables): MutationPromise<CreateUserData, CreateUserVariables>;

interface CreateUserRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateUserVariables): MutationRef<CreateUserData, CreateUserVariables>;
}
export const createUserRef: CreateUserRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
createUser(dc: DataConnect, vars: CreateUserVariables): MutationPromise<CreateUserData, CreateUserVariables>;

interface CreateUserRef {
  ...
  (dc: DataConnect, vars: CreateUserVariables): MutationRef<CreateUserData, CreateUserVariables>;
}
export const createUserRef: CreateUserRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the createUserRef:
```typescript
const name = createUserRef.operationName;
console.log(name);
```

### Variables
The `CreateUser` mutation requires an argument of type `CreateUserVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface CreateUserVariables {
  id: string;
  firstName: string;
  lastName: string;
  username?: string | null;
  email: string;
  role: UserRole;
}
```
### Return Type
Recall that executing the `CreateUser` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `CreateUserData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface CreateUserData {
  user_insert: User_Key;
}
```
### Using `CreateUser`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, createUser, CreateUserVariables } from '@dataconnect/generated';

// The `CreateUser` mutation requires an argument of type `CreateUserVariables`:
const createUserVars: CreateUserVariables = {
  id: ..., 
  firstName: ..., 
  lastName: ..., 
  username: ..., // optional
  email: ..., 
  role: ..., 
};

// Call the `createUser()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await createUser(createUserVars);
// Variables can be defined inline as well.
const { data } = await createUser({ id: ..., firstName: ..., lastName: ..., username: ..., email: ..., role: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await createUser(dataConnect, createUserVars);

console.log(data.user_insert);

// Or, you can use the `Promise` API.
createUser(createUserVars).then((response) => {
  const data = response.data;
  console.log(data.user_insert);
});
```

### Using `CreateUser`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, createUserRef, CreateUserVariables } from '@dataconnect/generated';

// The `CreateUser` mutation requires an argument of type `CreateUserVariables`:
const createUserVars: CreateUserVariables = {
  id: ..., 
  firstName: ..., 
  lastName: ..., 
  username: ..., // optional
  email: ..., 
  role: ..., 
};

// Call the `createUserRef()` function to get a reference to the mutation.
const ref = createUserRef(createUserVars);
// Variables can be defined inline as well.
const ref = createUserRef({ id: ..., firstName: ..., lastName: ..., username: ..., email: ..., role: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = createUserRef(dataConnect, createUserVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.user_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.user_insert);
});
```

## UpdateUserRole
You can execute the `UpdateUserRole` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
updateUserRole(vars: UpdateUserRoleVariables): MutationPromise<UpdateUserRoleData, UpdateUserRoleVariables>;

interface UpdateUserRoleRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: UpdateUserRoleVariables): MutationRef<UpdateUserRoleData, UpdateUserRoleVariables>;
}
export const updateUserRoleRef: UpdateUserRoleRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
updateUserRole(dc: DataConnect, vars: UpdateUserRoleVariables): MutationPromise<UpdateUserRoleData, UpdateUserRoleVariables>;

interface UpdateUserRoleRef {
  ...
  (dc: DataConnect, vars: UpdateUserRoleVariables): MutationRef<UpdateUserRoleData, UpdateUserRoleVariables>;
}
export const updateUserRoleRef: UpdateUserRoleRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the updateUserRoleRef:
```typescript
const name = updateUserRoleRef.operationName;
console.log(name);
```

### Variables
The `UpdateUserRole` mutation requires an argument of type `UpdateUserRoleVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface UpdateUserRoleVariables {
  id: string;
  role: UserRole;
}
```
### Return Type
Recall that executing the `UpdateUserRole` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `UpdateUserRoleData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface UpdateUserRoleData {
  user_update?: User_Key | null;
}
```
### Using `UpdateUserRole`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, updateUserRole, UpdateUserRoleVariables } from '@dataconnect/generated';

// The `UpdateUserRole` mutation requires an argument of type `UpdateUserRoleVariables`:
const updateUserRoleVars: UpdateUserRoleVariables = {
  id: ..., 
  role: ..., 
};

// Call the `updateUserRole()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await updateUserRole(updateUserRoleVars);
// Variables can be defined inline as well.
const { data } = await updateUserRole({ id: ..., role: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await updateUserRole(dataConnect, updateUserRoleVars);

console.log(data.user_update);

// Or, you can use the `Promise` API.
updateUserRole(updateUserRoleVars).then((response) => {
  const data = response.data;
  console.log(data.user_update);
});
```

### Using `UpdateUserRole`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, updateUserRoleRef, UpdateUserRoleVariables } from '@dataconnect/generated';

// The `UpdateUserRole` mutation requires an argument of type `UpdateUserRoleVariables`:
const updateUserRoleVars: UpdateUserRoleVariables = {
  id: ..., 
  role: ..., 
};

// Call the `updateUserRoleRef()` function to get a reference to the mutation.
const ref = updateUserRoleRef(updateUserRoleVars);
// Variables can be defined inline as well.
const ref = updateUserRoleRef({ id: ..., role: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = updateUserRoleRef(dataConnect, updateUserRoleVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.user_update);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.user_update);
});
```

## UpdateUser
You can execute the `UpdateUser` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
updateUser(vars: UpdateUserVariables): MutationPromise<UpdateUserData, UpdateUserVariables>;

interface UpdateUserRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: UpdateUserVariables): MutationRef<UpdateUserData, UpdateUserVariables>;
}
export const updateUserRef: UpdateUserRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
updateUser(dc: DataConnect, vars: UpdateUserVariables): MutationPromise<UpdateUserData, UpdateUserVariables>;

interface UpdateUserRef {
  ...
  (dc: DataConnect, vars: UpdateUserVariables): MutationRef<UpdateUserData, UpdateUserVariables>;
}
export const updateUserRef: UpdateUserRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the updateUserRef:
```typescript
const name = updateUserRef.operationName;
console.log(name);
```

### Variables
The `UpdateUser` mutation requires an argument of type `UpdateUserVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface UpdateUserVariables {
  id: string;
  firstName: string;
  lastName: string;
  username?: string | null;
  email: string;
}
```
### Return Type
Recall that executing the `UpdateUser` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `UpdateUserData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface UpdateUserData {
  user_update?: User_Key | null;
}
```
### Using `UpdateUser`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, updateUser, UpdateUserVariables } from '@dataconnect/generated';

// The `UpdateUser` mutation requires an argument of type `UpdateUserVariables`:
const updateUserVars: UpdateUserVariables = {
  id: ..., 
  firstName: ..., 
  lastName: ..., 
  username: ..., // optional
  email: ..., 
};

// Call the `updateUser()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await updateUser(updateUserVars);
// Variables can be defined inline as well.
const { data } = await updateUser({ id: ..., firstName: ..., lastName: ..., username: ..., email: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await updateUser(dataConnect, updateUserVars);

console.log(data.user_update);

// Or, you can use the `Promise` API.
updateUser(updateUserVars).then((response) => {
  const data = response.data;
  console.log(data.user_update);
});
```

### Using `UpdateUser`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, updateUserRef, UpdateUserVariables } from '@dataconnect/generated';

// The `UpdateUser` mutation requires an argument of type `UpdateUserVariables`:
const updateUserVars: UpdateUserVariables = {
  id: ..., 
  firstName: ..., 
  lastName: ..., 
  username: ..., // optional
  email: ..., 
};

// Call the `updateUserRef()` function to get a reference to the mutation.
const ref = updateUserRef(updateUserVars);
// Variables can be defined inline as well.
const ref = updateUserRef({ id: ..., firstName: ..., lastName: ..., username: ..., email: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = updateUserRef(dataConnect, updateUserVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.user_update);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.user_update);
});
```

## CreateAuditLog
You can execute the `CreateAuditLog` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
createAuditLog(vars: CreateAuditLogVariables): MutationPromise<CreateAuditLogData, CreateAuditLogVariables>;

interface CreateAuditLogRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateAuditLogVariables): MutationRef<CreateAuditLogData, CreateAuditLogVariables>;
}
export const createAuditLogRef: CreateAuditLogRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
createAuditLog(dc: DataConnect, vars: CreateAuditLogVariables): MutationPromise<CreateAuditLogData, CreateAuditLogVariables>;

interface CreateAuditLogRef {
  ...
  (dc: DataConnect, vars: CreateAuditLogVariables): MutationRef<CreateAuditLogData, CreateAuditLogVariables>;
}
export const createAuditLogRef: CreateAuditLogRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the createAuditLogRef:
```typescript
const name = createAuditLogRef.operationName;
console.log(name);
```

### Variables
The `CreateAuditLog` mutation requires an argument of type `CreateAuditLogVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface CreateAuditLogVariables {
  entity: EntityType;
  entityId?: UUIDString | null;
  action: string;
  details?: string | null;
}
```
### Return Type
Recall that executing the `CreateAuditLog` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `CreateAuditLogData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface CreateAuditLogData {
  auditLog_insert: AuditLog_Key;
}
```
### Using `CreateAuditLog`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, createAuditLog, CreateAuditLogVariables } from '@dataconnect/generated';

// The `CreateAuditLog` mutation requires an argument of type `CreateAuditLogVariables`:
const createAuditLogVars: CreateAuditLogVariables = {
  entity: ..., 
  entityId: ..., // optional
  action: ..., 
  details: ..., // optional
};

// Call the `createAuditLog()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await createAuditLog(createAuditLogVars);
// Variables can be defined inline as well.
const { data } = await createAuditLog({ entity: ..., entityId: ..., action: ..., details: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await createAuditLog(dataConnect, createAuditLogVars);

console.log(data.auditLog_insert);

// Or, you can use the `Promise` API.
createAuditLog(createAuditLogVars).then((response) => {
  const data = response.data;
  console.log(data.auditLog_insert);
});
```

### Using `CreateAuditLog`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, createAuditLogRef, CreateAuditLogVariables } from '@dataconnect/generated';

// The `CreateAuditLog` mutation requires an argument of type `CreateAuditLogVariables`:
const createAuditLogVars: CreateAuditLogVariables = {
  entity: ..., 
  entityId: ..., // optional
  action: ..., 
  details: ..., // optional
};

// Call the `createAuditLogRef()` function to get a reference to the mutation.
const ref = createAuditLogRef(createAuditLogVars);
// Variables can be defined inline as well.
const ref = createAuditLogRef({ entity: ..., entityId: ..., action: ..., details: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = createAuditLogRef(dataConnect, createAuditLogVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.auditLog_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.auditLog_insert);
});
```

## CreateBarcodeScan
You can execute the `CreateBarcodeScan` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
createBarcodeScan(vars?: CreateBarcodeScanVariables): MutationPromise<CreateBarcodeScanData, CreateBarcodeScanVariables>;

interface CreateBarcodeScanRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars?: CreateBarcodeScanVariables): MutationRef<CreateBarcodeScanData, CreateBarcodeScanVariables>;
}
export const createBarcodeScanRef: CreateBarcodeScanRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
createBarcodeScan(dc: DataConnect, vars?: CreateBarcodeScanVariables): MutationPromise<CreateBarcodeScanData, CreateBarcodeScanVariables>;

interface CreateBarcodeScanRef {
  ...
  (dc: DataConnect, vars?: CreateBarcodeScanVariables): MutationRef<CreateBarcodeScanData, CreateBarcodeScanVariables>;
}
export const createBarcodeScanRef: CreateBarcodeScanRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the createBarcodeScanRef:
```typescript
const name = createBarcodeScanRef.operationName;
console.log(name);
```

### Variables
The `CreateBarcodeScan` mutation has an optional argument of type `CreateBarcodeScanVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface CreateBarcodeScanVariables {
  batchId?: UUIDString | null;
  rawBarcode?: string;
  gtin?: string | null;
  batchNumber?: string | null;
  serialNumber?: string | null;
  lotNumber?: string | null;
  scanner?: string | null;
  deviceName?: string | null;
  successful?: boolean | null;
}
```
### Return Type
Recall that executing the `CreateBarcodeScan` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `CreateBarcodeScanData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface CreateBarcodeScanData {
  barcodeScan_insert: BarcodeScan_Key;
}
```
### Using `CreateBarcodeScan`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, createBarcodeScan, CreateBarcodeScanVariables } from '@dataconnect/generated';

// The `CreateBarcodeScan` mutation has an optional argument of type `CreateBarcodeScanVariables`:
const createBarcodeScanVars: CreateBarcodeScanVariables = {
  batchId: ..., // optional
  rawBarcode: ..., // optional
  gtin: ..., // optional
  batchNumber: ..., // optional
  serialNumber: ..., // optional
  lotNumber: ..., // optional
  scanner: ..., // optional
  deviceName: ..., // optional
  successful: ..., // optional
};

// Call the `createBarcodeScan()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await createBarcodeScan(createBarcodeScanVars);
// Variables can be defined inline as well.
const { data } = await createBarcodeScan({ batchId: ..., rawBarcode: ..., gtin: ..., batchNumber: ..., serialNumber: ..., lotNumber: ..., scanner: ..., deviceName: ..., successful: ..., });
// Since all variables are optional for this mutation, you can omit the `CreateBarcodeScanVariables` argument.
const { data } = await createBarcodeScan();

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await createBarcodeScan(dataConnect, createBarcodeScanVars);

console.log(data.barcodeScan_insert);

// Or, you can use the `Promise` API.
createBarcodeScan(createBarcodeScanVars).then((response) => {
  const data = response.data;
  console.log(data.barcodeScan_insert);
});
```

### Using `CreateBarcodeScan`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, createBarcodeScanRef, CreateBarcodeScanVariables } from '@dataconnect/generated';

// The `CreateBarcodeScan` mutation has an optional argument of type `CreateBarcodeScanVariables`:
const createBarcodeScanVars: CreateBarcodeScanVariables = {
  batchId: ..., // optional
  rawBarcode: ..., // optional
  gtin: ..., // optional
  batchNumber: ..., // optional
  serialNumber: ..., // optional
  lotNumber: ..., // optional
  scanner: ..., // optional
  deviceName: ..., // optional
  successful: ..., // optional
};

// Call the `createBarcodeScanRef()` function to get a reference to the mutation.
const ref = createBarcodeScanRef(createBarcodeScanVars);
// Variables can be defined inline as well.
const ref = createBarcodeScanRef({ batchId: ..., rawBarcode: ..., gtin: ..., batchNumber: ..., serialNumber: ..., lotNumber: ..., scanner: ..., deviceName: ..., successful: ..., });
// Since all variables are optional for this mutation, you can omit the `CreateBarcodeScanVariables` argument.
const ref = createBarcodeScanRef();

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = createBarcodeScanRef(dataConnect, createBarcodeScanVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.barcodeScan_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.barcodeScan_insert);
});
```

## RecordCaptureScan
You can execute the `RecordCaptureScan` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
recordCaptureScan(vars: RecordCaptureScanVariables): MutationPromise<RecordCaptureScanData, RecordCaptureScanVariables>;

interface RecordCaptureScanRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: RecordCaptureScanVariables): MutationRef<RecordCaptureScanData, RecordCaptureScanVariables>;
}
export const recordCaptureScanRef: RecordCaptureScanRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
recordCaptureScan(dc: DataConnect, vars: RecordCaptureScanVariables): MutationPromise<RecordCaptureScanData, RecordCaptureScanVariables>;

interface RecordCaptureScanRef {
  ...
  (dc: DataConnect, vars: RecordCaptureScanVariables): MutationRef<RecordCaptureScanData, RecordCaptureScanVariables>;
}
export const recordCaptureScanRef: RecordCaptureScanRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the recordCaptureScanRef:
```typescript
const name = recordCaptureScanRef.operationName;
console.log(name);
```

### Variables
The `RecordCaptureScan` mutation requires an argument of type `RecordCaptureScanVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface RecordCaptureScanVariables {
  id: UUIDString;
  captureSessionId: UUIDString;
  rawBarcode: string;
  rawValue?: string | null;
  symbology?: string | null;
  successful: boolean;
  parseError?: string | null;
  gtin?: string | null;
  batchNumber?: string | null;
  lotNumber?: string | null;
  serialNumber?: string | null;
  deviceName?: string | null;
}
```
### Return Type
Recall that executing the `RecordCaptureScan` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `RecordCaptureScanData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface RecordCaptureScanData {
  barcodeScan_upsert: BarcodeScan_Key;
}
```
### Using `RecordCaptureScan`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, recordCaptureScan, RecordCaptureScanVariables } from '@dataconnect/generated';

// The `RecordCaptureScan` mutation requires an argument of type `RecordCaptureScanVariables`:
const recordCaptureScanVars: RecordCaptureScanVariables = {
  id: ..., 
  captureSessionId: ..., 
  rawBarcode: ..., 
  rawValue: ..., // optional
  symbology: ..., // optional
  successful: ..., 
  parseError: ..., // optional
  gtin: ..., // optional
  batchNumber: ..., // optional
  lotNumber: ..., // optional
  serialNumber: ..., // optional
  deviceName: ..., // optional
};

// Call the `recordCaptureScan()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await recordCaptureScan(recordCaptureScanVars);
// Variables can be defined inline as well.
const { data } = await recordCaptureScan({ id: ..., captureSessionId: ..., rawBarcode: ..., rawValue: ..., symbology: ..., successful: ..., parseError: ..., gtin: ..., batchNumber: ..., lotNumber: ..., serialNumber: ..., deviceName: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await recordCaptureScan(dataConnect, recordCaptureScanVars);

console.log(data.barcodeScan_upsert);

// Or, you can use the `Promise` API.
recordCaptureScan(recordCaptureScanVars).then((response) => {
  const data = response.data;
  console.log(data.barcodeScan_upsert);
});
```

### Using `RecordCaptureScan`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, recordCaptureScanRef, RecordCaptureScanVariables } from '@dataconnect/generated';

// The `RecordCaptureScan` mutation requires an argument of type `RecordCaptureScanVariables`:
const recordCaptureScanVars: RecordCaptureScanVariables = {
  id: ..., 
  captureSessionId: ..., 
  rawBarcode: ..., 
  rawValue: ..., // optional
  symbology: ..., // optional
  successful: ..., 
  parseError: ..., // optional
  gtin: ..., // optional
  batchNumber: ..., // optional
  lotNumber: ..., // optional
  serialNumber: ..., // optional
  deviceName: ..., // optional
};

// Call the `recordCaptureScanRef()` function to get a reference to the mutation.
const ref = recordCaptureScanRef(recordCaptureScanVars);
// Variables can be defined inline as well.
const ref = recordCaptureScanRef({ id: ..., captureSessionId: ..., rawBarcode: ..., rawValue: ..., symbology: ..., successful: ..., parseError: ..., gtin: ..., batchNumber: ..., lotNumber: ..., serialNumber: ..., deviceName: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = recordCaptureScanRef(dataConnect, recordCaptureScanVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.barcodeScan_upsert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.barcodeScan_upsert);
});
```

## CreateManufacturer
You can execute the `CreateManufacturer` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
createManufacturer(vars: CreateManufacturerVariables): MutationPromise<CreateManufacturerData, CreateManufacturerVariables>;

interface CreateManufacturerRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateManufacturerVariables): MutationRef<CreateManufacturerData, CreateManufacturerVariables>;
}
export const createManufacturerRef: CreateManufacturerRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
createManufacturer(dc: DataConnect, vars: CreateManufacturerVariables): MutationPromise<CreateManufacturerData, CreateManufacturerVariables>;

interface CreateManufacturerRef {
  ...
  (dc: DataConnect, vars: CreateManufacturerVariables): MutationRef<CreateManufacturerData, CreateManufacturerVariables>;
}
export const createManufacturerRef: CreateManufacturerRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the createManufacturerRef:
```typescript
const name = createManufacturerRef.operationName;
console.log(name);
```

### Variables
The `CreateManufacturer` mutation requires an argument of type `CreateManufacturerVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface CreateManufacturerVariables {
  name: string;
  country?: string | null;
  email?: string | null;
  phone?: string | null;
}
```
### Return Type
Recall that executing the `CreateManufacturer` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `CreateManufacturerData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface CreateManufacturerData {
  manufacturer_insert: Manufacturer_Key;
}
```
### Using `CreateManufacturer`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, createManufacturer, CreateManufacturerVariables } from '@dataconnect/generated';

// The `CreateManufacturer` mutation requires an argument of type `CreateManufacturerVariables`:
const createManufacturerVars: CreateManufacturerVariables = {
  name: ..., 
  country: ..., // optional
  email: ..., // optional
  phone: ..., // optional
};

// Call the `createManufacturer()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await createManufacturer(createManufacturerVars);
// Variables can be defined inline as well.
const { data } = await createManufacturer({ name: ..., country: ..., email: ..., phone: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await createManufacturer(dataConnect, createManufacturerVars);

console.log(data.manufacturer_insert);

// Or, you can use the `Promise` API.
createManufacturer(createManufacturerVars).then((response) => {
  const data = response.data;
  console.log(data.manufacturer_insert);
});
```

### Using `CreateManufacturer`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, createManufacturerRef, CreateManufacturerVariables } from '@dataconnect/generated';

// The `CreateManufacturer` mutation requires an argument of type `CreateManufacturerVariables`:
const createManufacturerVars: CreateManufacturerVariables = {
  name: ..., 
  country: ..., // optional
  email: ..., // optional
  phone: ..., // optional
};

// Call the `createManufacturerRef()` function to get a reference to the mutation.
const ref = createManufacturerRef(createManufacturerVars);
// Variables can be defined inline as well.
const ref = createManufacturerRef({ name: ..., country: ..., email: ..., phone: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = createManufacturerRef(dataConnect, createManufacturerVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.manufacturer_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.manufacturer_insert);
});
```

## CreateProduct
You can execute the `CreateProduct` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
createProduct(vars: CreateProductVariables): MutationPromise<CreateProductData, CreateProductVariables>;

interface CreateProductRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateProductVariables): MutationRef<CreateProductData, CreateProductVariables>;
}
export const createProductRef: CreateProductRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
createProduct(dc: DataConnect, vars: CreateProductVariables): MutationPromise<CreateProductData, CreateProductVariables>;

interface CreateProductRef {
  ...
  (dc: DataConnect, vars: CreateProductVariables): MutationRef<CreateProductData, CreateProductVariables>;
}
export const createProductRef: CreateProductRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the createProductRef:
```typescript
const name = createProductRef.operationName;
console.log(name);
```

### Variables
The `CreateProduct` mutation requires an argument of type `CreateProductVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface CreateProductVariables {
  name: string;
  sku: string;
  manufacturerId: UUIDString;
  gtin?: string | null;
  nappiCode?: string | null;
  description?: string | null;
  category?: string | null;
  unit?: string | null;
  landedCost?: number | null;
  minimumStock?: number | null;
}
```
### Return Type
Recall that executing the `CreateProduct` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `CreateProductData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface CreateProductData {
  product_insert: Product_Key;
}
```
### Using `CreateProduct`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, createProduct, CreateProductVariables } from '@dataconnect/generated';

// The `CreateProduct` mutation requires an argument of type `CreateProductVariables`:
const createProductVars: CreateProductVariables = {
  name: ..., 
  sku: ..., 
  manufacturerId: ..., 
  gtin: ..., // optional
  nappiCode: ..., // optional
  description: ..., // optional
  category: ..., // optional
  unit: ..., // optional
  landedCost: ..., // optional
  minimumStock: ..., // optional
};

// Call the `createProduct()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await createProduct(createProductVars);
// Variables can be defined inline as well.
const { data } = await createProduct({ name: ..., sku: ..., manufacturerId: ..., gtin: ..., nappiCode: ..., description: ..., category: ..., unit: ..., landedCost: ..., minimumStock: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await createProduct(dataConnect, createProductVars);

console.log(data.product_insert);

// Or, you can use the `Promise` API.
createProduct(createProductVars).then((response) => {
  const data = response.data;
  console.log(data.product_insert);
});
```

### Using `CreateProduct`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, createProductRef, CreateProductVariables } from '@dataconnect/generated';

// The `CreateProduct` mutation requires an argument of type `CreateProductVariables`:
const createProductVars: CreateProductVariables = {
  name: ..., 
  sku: ..., 
  manufacturerId: ..., 
  gtin: ..., // optional
  nappiCode: ..., // optional
  description: ..., // optional
  category: ..., // optional
  unit: ..., // optional
  landedCost: ..., // optional
  minimumStock: ..., // optional
};

// Call the `createProductRef()` function to get a reference to the mutation.
const ref = createProductRef(createProductVars);
// Variables can be defined inline as well.
const ref = createProductRef({ name: ..., sku: ..., manufacturerId: ..., gtin: ..., nappiCode: ..., description: ..., category: ..., unit: ..., landedCost: ..., minimumStock: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = createProductRef(dataConnect, createProductVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.product_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.product_insert);
});
```

## CreateProductBatch
You can execute the `CreateProductBatch` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
createProductBatch(vars: CreateProductBatchVariables): MutationPromise<CreateProductBatchData, CreateProductBatchVariables>;

interface CreateProductBatchRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateProductBatchVariables): MutationRef<CreateProductBatchData, CreateProductBatchVariables>;
}
export const createProductBatchRef: CreateProductBatchRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
createProductBatch(dc: DataConnect, vars: CreateProductBatchVariables): MutationPromise<CreateProductBatchData, CreateProductBatchVariables>;

interface CreateProductBatchRef {
  ...
  (dc: DataConnect, vars: CreateProductBatchVariables): MutationRef<CreateProductBatchData, CreateProductBatchVariables>;
}
export const createProductBatchRef: CreateProductBatchRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the createProductBatchRef:
```typescript
const name = createProductBatchRef.operationName;
console.log(name);
```

### Variables
The `CreateProductBatch` mutation requires an argument of type `CreateProductBatchVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface CreateProductBatchVariables {
  productId: UUIDString;
  supplierId: UUIDString;
  batchNumber: string;
  quantityReceived: number;
  purchasePrice: number;
  landedCost?: number | null;
  status: BatchStatus;
  manufactureDate?: DateString | null;
  expiryDate?: DateString | null;
}
```
### Return Type
Recall that executing the `CreateProductBatch` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `CreateProductBatchData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface CreateProductBatchData {
  productBatch_insert: ProductBatch_Key;
}
```
### Using `CreateProductBatch`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, createProductBatch, CreateProductBatchVariables } from '@dataconnect/generated';

// The `CreateProductBatch` mutation requires an argument of type `CreateProductBatchVariables`:
const createProductBatchVars: CreateProductBatchVariables = {
  productId: ..., 
  supplierId: ..., 
  batchNumber: ..., 
  quantityReceived: ..., 
  purchasePrice: ..., 
  landedCost: ..., // optional
  status: ..., 
  manufactureDate: ..., // optional
  expiryDate: ..., // optional
};

// Call the `createProductBatch()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await createProductBatch(createProductBatchVars);
// Variables can be defined inline as well.
const { data } = await createProductBatch({ productId: ..., supplierId: ..., batchNumber: ..., quantityReceived: ..., purchasePrice: ..., landedCost: ..., status: ..., manufactureDate: ..., expiryDate: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await createProductBatch(dataConnect, createProductBatchVars);

console.log(data.productBatch_insert);

// Or, you can use the `Promise` API.
createProductBatch(createProductBatchVars).then((response) => {
  const data = response.data;
  console.log(data.productBatch_insert);
});
```

### Using `CreateProductBatch`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, createProductBatchRef, CreateProductBatchVariables } from '@dataconnect/generated';

// The `CreateProductBatch` mutation requires an argument of type `CreateProductBatchVariables`:
const createProductBatchVars: CreateProductBatchVariables = {
  productId: ..., 
  supplierId: ..., 
  batchNumber: ..., 
  quantityReceived: ..., 
  purchasePrice: ..., 
  landedCost: ..., // optional
  status: ..., 
  manufactureDate: ..., // optional
  expiryDate: ..., // optional
};

// Call the `createProductBatchRef()` function to get a reference to the mutation.
const ref = createProductBatchRef(createProductBatchVars);
// Variables can be defined inline as well.
const ref = createProductBatchRef({ productId: ..., supplierId: ..., batchNumber: ..., quantityReceived: ..., purchasePrice: ..., landedCost: ..., status: ..., manufactureDate: ..., expiryDate: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = createProductBatchRef(dataConnect, createProductBatchVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.productBatch_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.productBatch_insert);
});
```

## CreateFullInventoryRecord
You can execute the `CreateFullInventoryRecord` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
createFullInventoryRecord(vars: CreateFullInventoryRecordVariables): MutationPromise<CreateFullInventoryRecordData, CreateFullInventoryRecordVariables>;

interface CreateFullInventoryRecordRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateFullInventoryRecordVariables): MutationRef<CreateFullInventoryRecordData, CreateFullInventoryRecordVariables>;
}
export const createFullInventoryRecordRef: CreateFullInventoryRecordRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
createFullInventoryRecord(dc: DataConnect, vars: CreateFullInventoryRecordVariables): MutationPromise<CreateFullInventoryRecordData, CreateFullInventoryRecordVariables>;

interface CreateFullInventoryRecordRef {
  ...
  (dc: DataConnect, vars: CreateFullInventoryRecordVariables): MutationRef<CreateFullInventoryRecordData, CreateFullInventoryRecordVariables>;
}
export const createFullInventoryRecordRef: CreateFullInventoryRecordRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the createFullInventoryRecordRef:
```typescript
const name = createFullInventoryRecordRef.operationName;
console.log(name);
```

### Variables
The `CreateFullInventoryRecord` mutation requires an argument of type `CreateFullInventoryRecordVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface CreateFullInventoryRecordVariables {
  productId: UUIDString;
  supplierId: UUIDString;
  batchNumber: string;
  quantityReceived: number;
  purchasePrice: number;
  landedCost?: number | null;
  status: BatchStatus;
  manufactureDate?: DateString | null;
  expiryDate?: DateString | null;
  locationId: UUIDString;
  inventoryQuantity: number;
}
```
### Return Type
Recall that executing the `CreateFullInventoryRecord` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `CreateFullInventoryRecordData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface CreateFullInventoryRecordData {
  productBatch_insert: ProductBatch_Key;
}
```
### Using `CreateFullInventoryRecord`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, createFullInventoryRecord, CreateFullInventoryRecordVariables } from '@dataconnect/generated';

// The `CreateFullInventoryRecord` mutation requires an argument of type `CreateFullInventoryRecordVariables`:
const createFullInventoryRecordVars: CreateFullInventoryRecordVariables = {
  productId: ..., 
  supplierId: ..., 
  batchNumber: ..., 
  quantityReceived: ..., 
  purchasePrice: ..., 
  landedCost: ..., // optional
  status: ..., 
  manufactureDate: ..., // optional
  expiryDate: ..., // optional
  locationId: ..., 
  inventoryQuantity: ..., 
};

// Call the `createFullInventoryRecord()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await createFullInventoryRecord(createFullInventoryRecordVars);
// Variables can be defined inline as well.
const { data } = await createFullInventoryRecord({ productId: ..., supplierId: ..., batchNumber: ..., quantityReceived: ..., purchasePrice: ..., landedCost: ..., status: ..., manufactureDate: ..., expiryDate: ..., locationId: ..., inventoryQuantity: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await createFullInventoryRecord(dataConnect, createFullInventoryRecordVars);

console.log(data.productBatch_insert);

// Or, you can use the `Promise` API.
createFullInventoryRecord(createFullInventoryRecordVars).then((response) => {
  const data = response.data;
  console.log(data.productBatch_insert);
});
```

### Using `CreateFullInventoryRecord`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, createFullInventoryRecordRef, CreateFullInventoryRecordVariables } from '@dataconnect/generated';

// The `CreateFullInventoryRecord` mutation requires an argument of type `CreateFullInventoryRecordVariables`:
const createFullInventoryRecordVars: CreateFullInventoryRecordVariables = {
  productId: ..., 
  supplierId: ..., 
  batchNumber: ..., 
  quantityReceived: ..., 
  purchasePrice: ..., 
  landedCost: ..., // optional
  status: ..., 
  manufactureDate: ..., // optional
  expiryDate: ..., // optional
  locationId: ..., 
  inventoryQuantity: ..., 
};

// Call the `createFullInventoryRecordRef()` function to get a reference to the mutation.
const ref = createFullInventoryRecordRef(createFullInventoryRecordVars);
// Variables can be defined inline as well.
const ref = createFullInventoryRecordRef({ productId: ..., supplierId: ..., batchNumber: ..., quantityReceived: ..., purchasePrice: ..., landedCost: ..., status: ..., manufactureDate: ..., expiryDate: ..., locationId: ..., inventoryQuantity: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = createFullInventoryRecordRef(dataConnect, createFullInventoryRecordVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.productBatch_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.productBatch_insert);
});
```

## CreateProductWithInventory
You can execute the `CreateProductWithInventory` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
createProductWithInventory(vars: CreateProductWithInventoryVariables): MutationPromise<CreateProductWithInventoryData, CreateProductWithInventoryVariables>;

interface CreateProductWithInventoryRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateProductWithInventoryVariables): MutationRef<CreateProductWithInventoryData, CreateProductWithInventoryVariables>;
}
export const createProductWithInventoryRef: CreateProductWithInventoryRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
createProductWithInventory(dc: DataConnect, vars: CreateProductWithInventoryVariables): MutationPromise<CreateProductWithInventoryData, CreateProductWithInventoryVariables>;

interface CreateProductWithInventoryRef {
  ...
  (dc: DataConnect, vars: CreateProductWithInventoryVariables): MutationRef<CreateProductWithInventoryData, CreateProductWithInventoryVariables>;
}
export const createProductWithInventoryRef: CreateProductWithInventoryRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the createProductWithInventoryRef:
```typescript
const name = createProductWithInventoryRef.operationName;
console.log(name);
```

### Variables
The `CreateProductWithInventory` mutation requires an argument of type `CreateProductWithInventoryVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface CreateProductWithInventoryVariables {
  name: string;
  sku: string;
  manufacturerId: UUIDString;
  gtin?: string | null;
  nappiCode?: string | null;
  description?: string | null;
  category?: string | null;
  unit?: string | null;
  minimumStock?: number | null;
  supplierId: UUIDString;
  batchNumber: string;
  serialNumber?: string | null;
  quantityReceived: number;
  purchasePrice: number;
  expiryDate?: DateString | null;
  locationId: UUIDString;
}
```
### Return Type
Recall that executing the `CreateProductWithInventory` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `CreateProductWithInventoryData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface CreateProductWithInventoryData {
  product_insert: Product_Key;
  productBatch_insert: ProductBatch_Key;
  inventory_insert: Inventory_Key;
}
```
### Using `CreateProductWithInventory`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, createProductWithInventory, CreateProductWithInventoryVariables } from '@dataconnect/generated';

// The `CreateProductWithInventory` mutation requires an argument of type `CreateProductWithInventoryVariables`:
const createProductWithInventoryVars: CreateProductWithInventoryVariables = {
  name: ..., 
  sku: ..., 
  manufacturerId: ..., 
  gtin: ..., // optional
  nappiCode: ..., // optional
  description: ..., // optional
  category: ..., // optional
  unit: ..., // optional
  minimumStock: ..., // optional
  supplierId: ..., 
  batchNumber: ..., 
  serialNumber: ..., // optional
  quantityReceived: ..., 
  purchasePrice: ..., 
  expiryDate: ..., // optional
  locationId: ..., 
};

// Call the `createProductWithInventory()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await createProductWithInventory(createProductWithInventoryVars);
// Variables can be defined inline as well.
const { data } = await createProductWithInventory({ name: ..., sku: ..., manufacturerId: ..., gtin: ..., nappiCode: ..., description: ..., category: ..., unit: ..., minimumStock: ..., supplierId: ..., batchNumber: ..., serialNumber: ..., quantityReceived: ..., purchasePrice: ..., expiryDate: ..., locationId: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await createProductWithInventory(dataConnect, createProductWithInventoryVars);

console.log(data.product_insert);
console.log(data.productBatch_insert);
console.log(data.inventory_insert);

// Or, you can use the `Promise` API.
createProductWithInventory(createProductWithInventoryVars).then((response) => {
  const data = response.data;
  console.log(data.product_insert);
  console.log(data.productBatch_insert);
  console.log(data.inventory_insert);
});
```

### Using `CreateProductWithInventory`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, createProductWithInventoryRef, CreateProductWithInventoryVariables } from '@dataconnect/generated';

// The `CreateProductWithInventory` mutation requires an argument of type `CreateProductWithInventoryVariables`:
const createProductWithInventoryVars: CreateProductWithInventoryVariables = {
  name: ..., 
  sku: ..., 
  manufacturerId: ..., 
  gtin: ..., // optional
  nappiCode: ..., // optional
  description: ..., // optional
  category: ..., // optional
  unit: ..., // optional
  minimumStock: ..., // optional
  supplierId: ..., 
  batchNumber: ..., 
  serialNumber: ..., // optional
  quantityReceived: ..., 
  purchasePrice: ..., 
  expiryDate: ..., // optional
  locationId: ..., 
};

// Call the `createProductWithInventoryRef()` function to get a reference to the mutation.
const ref = createProductWithInventoryRef(createProductWithInventoryVars);
// Variables can be defined inline as well.
const ref = createProductWithInventoryRef({ name: ..., sku: ..., manufacturerId: ..., gtin: ..., nappiCode: ..., description: ..., category: ..., unit: ..., minimumStock: ..., supplierId: ..., batchNumber: ..., serialNumber: ..., quantityReceived: ..., purchasePrice: ..., expiryDate: ..., locationId: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = createProductWithInventoryRef(dataConnect, createProductWithInventoryVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.product_insert);
console.log(data.productBatch_insert);
console.log(data.inventory_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.product_insert);
  console.log(data.productBatch_insert);
  console.log(data.inventory_insert);
});
```

## CreateCapturedInventoryReceipt
You can execute the `CreateCapturedInventoryReceipt` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
createCapturedInventoryReceipt(vars: CreateCapturedInventoryReceiptVariables): MutationPromise<CreateCapturedInventoryReceiptData, CreateCapturedInventoryReceiptVariables>;

interface CreateCapturedInventoryReceiptRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateCapturedInventoryReceiptVariables): MutationRef<CreateCapturedInventoryReceiptData, CreateCapturedInventoryReceiptVariables>;
}
export const createCapturedInventoryReceiptRef: CreateCapturedInventoryReceiptRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
createCapturedInventoryReceipt(dc: DataConnect, vars: CreateCapturedInventoryReceiptVariables): MutationPromise<CreateCapturedInventoryReceiptData, CreateCapturedInventoryReceiptVariables>;

interface CreateCapturedInventoryReceiptRef {
  ...
  (dc: DataConnect, vars: CreateCapturedInventoryReceiptVariables): MutationRef<CreateCapturedInventoryReceiptData, CreateCapturedInventoryReceiptVariables>;
}
export const createCapturedInventoryReceiptRef: CreateCapturedInventoryReceiptRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the createCapturedInventoryReceiptRef:
```typescript
const name = createCapturedInventoryReceiptRef.operationName;
console.log(name);
```

### Variables
The `CreateCapturedInventoryReceipt` mutation requires an argument of type `CreateCapturedInventoryReceiptVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface CreateCapturedInventoryReceiptVariables {
  name: string;
  sku: string;
  manufacturerId: UUIDString;
  gtin: string;
  manufacturerReference?: string | null;
  category?: string | null;
  supplierId: UUIDString;
  locationId: UUIDString;
  batchNumber: string;
  serialNumber?: string | null;
  manufactureDate?: DateString | null;
  expiryDate?: DateString | null;
  quantityReceived: number;
  purchasePrice: number;
  scanIds: UUIDString[];
}
```
### Return Type
Recall that executing the `CreateCapturedInventoryReceipt` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `CreateCapturedInventoryReceiptData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface CreateCapturedInventoryReceiptData {
  product_insert: Product_Key;
  productBatch_insert: ProductBatch_Key;
  inventory_insert: Inventory_Key;
  stockMovement_insert: StockMovement_Key;
  auditLog_insert: AuditLog_Key;
  barcodeScan_updateMany: number;
}
```
### Using `CreateCapturedInventoryReceipt`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, createCapturedInventoryReceipt, CreateCapturedInventoryReceiptVariables } from '@dataconnect/generated';

// The `CreateCapturedInventoryReceipt` mutation requires an argument of type `CreateCapturedInventoryReceiptVariables`:
const createCapturedInventoryReceiptVars: CreateCapturedInventoryReceiptVariables = {
  name: ..., 
  sku: ..., 
  manufacturerId: ..., 
  gtin: ..., 
  manufacturerReference: ..., // optional
  category: ..., // optional
  supplierId: ..., 
  locationId: ..., 
  batchNumber: ..., 
  serialNumber: ..., // optional
  manufactureDate: ..., // optional
  expiryDate: ..., // optional
  quantityReceived: ..., 
  purchasePrice: ..., 
  scanIds: ..., 
};

// Call the `createCapturedInventoryReceipt()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await createCapturedInventoryReceipt(createCapturedInventoryReceiptVars);
// Variables can be defined inline as well.
const { data } = await createCapturedInventoryReceipt({ name: ..., sku: ..., manufacturerId: ..., gtin: ..., manufacturerReference: ..., category: ..., supplierId: ..., locationId: ..., batchNumber: ..., serialNumber: ..., manufactureDate: ..., expiryDate: ..., quantityReceived: ..., purchasePrice: ..., scanIds: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await createCapturedInventoryReceipt(dataConnect, createCapturedInventoryReceiptVars);

console.log(data.product_insert);
console.log(data.productBatch_insert);
console.log(data.inventory_insert);
console.log(data.stockMovement_insert);
console.log(data.auditLog_insert);
console.log(data.barcodeScan_updateMany);

// Or, you can use the `Promise` API.
createCapturedInventoryReceipt(createCapturedInventoryReceiptVars).then((response) => {
  const data = response.data;
  console.log(data.product_insert);
  console.log(data.productBatch_insert);
  console.log(data.inventory_insert);
  console.log(data.stockMovement_insert);
  console.log(data.auditLog_insert);
  console.log(data.barcodeScan_updateMany);
});
```

### Using `CreateCapturedInventoryReceipt`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, createCapturedInventoryReceiptRef, CreateCapturedInventoryReceiptVariables } from '@dataconnect/generated';

// The `CreateCapturedInventoryReceipt` mutation requires an argument of type `CreateCapturedInventoryReceiptVariables`:
const createCapturedInventoryReceiptVars: CreateCapturedInventoryReceiptVariables = {
  name: ..., 
  sku: ..., 
  manufacturerId: ..., 
  gtin: ..., 
  manufacturerReference: ..., // optional
  category: ..., // optional
  supplierId: ..., 
  locationId: ..., 
  batchNumber: ..., 
  serialNumber: ..., // optional
  manufactureDate: ..., // optional
  expiryDate: ..., // optional
  quantityReceived: ..., 
  purchasePrice: ..., 
  scanIds: ..., 
};

// Call the `createCapturedInventoryReceiptRef()` function to get a reference to the mutation.
const ref = createCapturedInventoryReceiptRef(createCapturedInventoryReceiptVars);
// Variables can be defined inline as well.
const ref = createCapturedInventoryReceiptRef({ name: ..., sku: ..., manufacturerId: ..., gtin: ..., manufacturerReference: ..., category: ..., supplierId: ..., locationId: ..., batchNumber: ..., serialNumber: ..., manufactureDate: ..., expiryDate: ..., quantityReceived: ..., purchasePrice: ..., scanIds: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = createCapturedInventoryReceiptRef(dataConnect, createCapturedInventoryReceiptVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.product_insert);
console.log(data.productBatch_insert);
console.log(data.inventory_insert);
console.log(data.stockMovement_insert);
console.log(data.auditLog_insert);
console.log(data.barcodeScan_updateMany);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.product_insert);
  console.log(data.productBatch_insert);
  console.log(data.inventory_insert);
  console.log(data.stockMovement_insert);
  console.log(data.auditLog_insert);
  console.log(data.barcodeScan_updateMany);
});
```

## CreateInventory
You can execute the `CreateInventory` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
createInventory(vars: CreateInventoryVariables): MutationPromise<CreateInventoryData, CreateInventoryVariables>;

interface CreateInventoryRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateInventoryVariables): MutationRef<CreateInventoryData, CreateInventoryVariables>;
}
export const createInventoryRef: CreateInventoryRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
createInventory(dc: DataConnect, vars: CreateInventoryVariables): MutationPromise<CreateInventoryData, CreateInventoryVariables>;

interface CreateInventoryRef {
  ...
  (dc: DataConnect, vars: CreateInventoryVariables): MutationRef<CreateInventoryData, CreateInventoryVariables>;
}
export const createInventoryRef: CreateInventoryRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the createInventoryRef:
```typescript
const name = createInventoryRef.operationName;
console.log(name);
```

### Variables
The `CreateInventory` mutation requires an argument of type `CreateInventoryVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface CreateInventoryVariables {
  batchId: UUIDString;
  locationId: UUIDString;
  quantity: number;
}
```
### Return Type
Recall that executing the `CreateInventory` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `CreateInventoryData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface CreateInventoryData {
  inventory_insert: Inventory_Key;
}
```
### Using `CreateInventory`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, createInventory, CreateInventoryVariables } from '@dataconnect/generated';

// The `CreateInventory` mutation requires an argument of type `CreateInventoryVariables`:
const createInventoryVars: CreateInventoryVariables = {
  batchId: ..., 
  locationId: ..., 
  quantity: ..., 
};

// Call the `createInventory()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await createInventory(createInventoryVars);
// Variables can be defined inline as well.
const { data } = await createInventory({ batchId: ..., locationId: ..., quantity: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await createInventory(dataConnect, createInventoryVars);

console.log(data.inventory_insert);

// Or, you can use the `Promise` API.
createInventory(createInventoryVars).then((response) => {
  const data = response.data;
  console.log(data.inventory_insert);
});
```

### Using `CreateInventory`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, createInventoryRef, CreateInventoryVariables } from '@dataconnect/generated';

// The `CreateInventory` mutation requires an argument of type `CreateInventoryVariables`:
const createInventoryVars: CreateInventoryVariables = {
  batchId: ..., 
  locationId: ..., 
  quantity: ..., 
};

// Call the `createInventoryRef()` function to get a reference to the mutation.
const ref = createInventoryRef(createInventoryVars);
// Variables can be defined inline as well.
const ref = createInventoryRef({ batchId: ..., locationId: ..., quantity: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = createInventoryRef(dataConnect, createInventoryVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.inventory_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.inventory_insert);
});
```

## UpdateInventoryProduct
You can execute the `UpdateInventoryProduct` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
updateInventoryProduct(vars: UpdateInventoryProductVariables): MutationPromise<UpdateInventoryProductData, UpdateInventoryProductVariables>;

interface UpdateInventoryProductRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: UpdateInventoryProductVariables): MutationRef<UpdateInventoryProductData, UpdateInventoryProductVariables>;
}
export const updateInventoryProductRef: UpdateInventoryProductRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
updateInventoryProduct(dc: DataConnect, vars: UpdateInventoryProductVariables): MutationPromise<UpdateInventoryProductData, UpdateInventoryProductVariables>;

interface UpdateInventoryProductRef {
  ...
  (dc: DataConnect, vars: UpdateInventoryProductVariables): MutationRef<UpdateInventoryProductData, UpdateInventoryProductVariables>;
}
export const updateInventoryProductRef: UpdateInventoryProductRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the updateInventoryProductRef:
```typescript
const name = updateInventoryProductRef.operationName;
console.log(name);
```

### Variables
The `UpdateInventoryProduct` mutation requires an argument of type `UpdateInventoryProductVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface UpdateInventoryProductVariables {
  productId: UUIDString;
  name: string;
  sku: string;
  manufacturerId: UUIDString;
  gtin?: string | null;
  nappiCode?: string | null;
  manufacturerReference?: string | null;
  description?: string | null;
  category?: string | null;
  unit?: string | null;
  minimumStock?: number | null;
  productLandedCost?: number | null;
  active: boolean;
}
```
### Return Type
Recall that executing the `UpdateInventoryProduct` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `UpdateInventoryProductData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface UpdateInventoryProductData {
  product_update?: Product_Key | null;
}
```
### Using `UpdateInventoryProduct`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, updateInventoryProduct, UpdateInventoryProductVariables } from '@dataconnect/generated';

// The `UpdateInventoryProduct` mutation requires an argument of type `UpdateInventoryProductVariables`:
const updateInventoryProductVars: UpdateInventoryProductVariables = {
  productId: ..., 
  name: ..., 
  sku: ..., 
  manufacturerId: ..., 
  gtin: ..., // optional
  nappiCode: ..., // optional
  manufacturerReference: ..., // optional
  description: ..., // optional
  category: ..., // optional
  unit: ..., // optional
  minimumStock: ..., // optional
  productLandedCost: ..., // optional
  active: ..., 
};

// Call the `updateInventoryProduct()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await updateInventoryProduct(updateInventoryProductVars);
// Variables can be defined inline as well.
const { data } = await updateInventoryProduct({ productId: ..., name: ..., sku: ..., manufacturerId: ..., gtin: ..., nappiCode: ..., manufacturerReference: ..., description: ..., category: ..., unit: ..., minimumStock: ..., productLandedCost: ..., active: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await updateInventoryProduct(dataConnect, updateInventoryProductVars);

console.log(data.product_update);

// Or, you can use the `Promise` API.
updateInventoryProduct(updateInventoryProductVars).then((response) => {
  const data = response.data;
  console.log(data.product_update);
});
```

### Using `UpdateInventoryProduct`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, updateInventoryProductRef, UpdateInventoryProductVariables } from '@dataconnect/generated';

// The `UpdateInventoryProduct` mutation requires an argument of type `UpdateInventoryProductVariables`:
const updateInventoryProductVars: UpdateInventoryProductVariables = {
  productId: ..., 
  name: ..., 
  sku: ..., 
  manufacturerId: ..., 
  gtin: ..., // optional
  nappiCode: ..., // optional
  manufacturerReference: ..., // optional
  description: ..., // optional
  category: ..., // optional
  unit: ..., // optional
  minimumStock: ..., // optional
  productLandedCost: ..., // optional
  active: ..., 
};

// Call the `updateInventoryProductRef()` function to get a reference to the mutation.
const ref = updateInventoryProductRef(updateInventoryProductVars);
// Variables can be defined inline as well.
const ref = updateInventoryProductRef({ productId: ..., name: ..., sku: ..., manufacturerId: ..., gtin: ..., nappiCode: ..., manufacturerReference: ..., description: ..., category: ..., unit: ..., minimumStock: ..., productLandedCost: ..., active: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = updateInventoryProductRef(dataConnect, updateInventoryProductVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.product_update);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.product_update);
});
```

## UpdateInventoryItem
You can execute the `UpdateInventoryItem` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
updateInventoryItem(vars: UpdateInventoryItemVariables): MutationPromise<UpdateInventoryItemData, UpdateInventoryItemVariables>;

interface UpdateInventoryItemRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: UpdateInventoryItemVariables): MutationRef<UpdateInventoryItemData, UpdateInventoryItemVariables>;
}
export const updateInventoryItemRef: UpdateInventoryItemRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
updateInventoryItem(dc: DataConnect, vars: UpdateInventoryItemVariables): MutationPromise<UpdateInventoryItemData, UpdateInventoryItemVariables>;

interface UpdateInventoryItemRef {
  ...
  (dc: DataConnect, vars: UpdateInventoryItemVariables): MutationRef<UpdateInventoryItemData, UpdateInventoryItemVariables>;
}
export const updateInventoryItemRef: UpdateInventoryItemRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the updateInventoryItemRef:
```typescript
const name = updateInventoryItemRef.operationName;
console.log(name);
```

### Variables
The `UpdateInventoryItem` mutation requires an argument of type `UpdateInventoryItemVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface UpdateInventoryItemVariables {
  productId: UUIDString;
  name: string;
  sku: string;
  manufacturerId: UUIDString;
  gtin?: string | null;
  nappiCode?: string | null;
  manufacturerReference?: string | null;
  description?: string | null;
  category?: string | null;
  unit?: string | null;
  minimumStock?: number | null;
  productLandedCost?: number | null;
  active: boolean;
  batchId: UUIDString;
  supplierId: UUIDString;
  batchNumber: string;
  lotNumber?: string | null;
  serialNumber?: string | null;
  status: BatchStatus;
  manufactureDate?: DateString | null;
  expiryDate?: DateString | null;
  receivedDate: DateString;
  quantityReceived: number;
  purchasePrice: number;
  batchLandedCost?: number | null;
  originalLocationId?: UUIDString | null;
  locationId: UUIDString;
  quantity: number;
  expectedQuantity: number;
}
```
### Return Type
Recall that executing the `UpdateInventoryItem` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `UpdateInventoryItemData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface UpdateInventoryItemData {
  product_update?: Product_Key | null;
  productBatch_update?: ProductBatch_Key | null;
  inventory_deleteMany: number;
  inventory_upsert: Inventory_Key;
  auditLog_insert: AuditLog_Key;
}
```
### Using `UpdateInventoryItem`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, updateInventoryItem, UpdateInventoryItemVariables } from '@dataconnect/generated';

// The `UpdateInventoryItem` mutation requires an argument of type `UpdateInventoryItemVariables`:
const updateInventoryItemVars: UpdateInventoryItemVariables = {
  productId: ..., 
  name: ..., 
  sku: ..., 
  manufacturerId: ..., 
  gtin: ..., // optional
  nappiCode: ..., // optional
  manufacturerReference: ..., // optional
  description: ..., // optional
  category: ..., // optional
  unit: ..., // optional
  minimumStock: ..., // optional
  productLandedCost: ..., // optional
  active: ..., 
  batchId: ..., 
  supplierId: ..., 
  batchNumber: ..., 
  lotNumber: ..., // optional
  serialNumber: ..., // optional
  status: ..., 
  manufactureDate: ..., // optional
  expiryDate: ..., // optional
  receivedDate: ..., 
  quantityReceived: ..., 
  purchasePrice: ..., 
  batchLandedCost: ..., // optional
  originalLocationId: ..., // optional
  locationId: ..., 
  quantity: ..., 
  expectedQuantity: ..., 
};

// Call the `updateInventoryItem()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await updateInventoryItem(updateInventoryItemVars);
// Variables can be defined inline as well.
const { data } = await updateInventoryItem({ productId: ..., name: ..., sku: ..., manufacturerId: ..., gtin: ..., nappiCode: ..., manufacturerReference: ..., description: ..., category: ..., unit: ..., minimumStock: ..., productLandedCost: ..., active: ..., batchId: ..., supplierId: ..., batchNumber: ..., lotNumber: ..., serialNumber: ..., status: ..., manufactureDate: ..., expiryDate: ..., receivedDate: ..., quantityReceived: ..., purchasePrice: ..., batchLandedCost: ..., originalLocationId: ..., locationId: ..., quantity: ..., expectedQuantity: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await updateInventoryItem(dataConnect, updateInventoryItemVars);

console.log(data.product_update);
console.log(data.productBatch_update);
console.log(data.inventory_deleteMany);
console.log(data.inventory_upsert);
console.log(data.auditLog_insert);

// Or, you can use the `Promise` API.
updateInventoryItem(updateInventoryItemVars).then((response) => {
  const data = response.data;
  console.log(data.product_update);
  console.log(data.productBatch_update);
  console.log(data.inventory_deleteMany);
  console.log(data.inventory_upsert);
  console.log(data.auditLog_insert);
});
```

### Using `UpdateInventoryItem`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, updateInventoryItemRef, UpdateInventoryItemVariables } from '@dataconnect/generated';

// The `UpdateInventoryItem` mutation requires an argument of type `UpdateInventoryItemVariables`:
const updateInventoryItemVars: UpdateInventoryItemVariables = {
  productId: ..., 
  name: ..., 
  sku: ..., 
  manufacturerId: ..., 
  gtin: ..., // optional
  nappiCode: ..., // optional
  manufacturerReference: ..., // optional
  description: ..., // optional
  category: ..., // optional
  unit: ..., // optional
  minimumStock: ..., // optional
  productLandedCost: ..., // optional
  active: ..., 
  batchId: ..., 
  supplierId: ..., 
  batchNumber: ..., 
  lotNumber: ..., // optional
  serialNumber: ..., // optional
  status: ..., 
  manufactureDate: ..., // optional
  expiryDate: ..., // optional
  receivedDate: ..., 
  quantityReceived: ..., 
  purchasePrice: ..., 
  batchLandedCost: ..., // optional
  originalLocationId: ..., // optional
  locationId: ..., 
  quantity: ..., 
  expectedQuantity: ..., 
};

// Call the `updateInventoryItemRef()` function to get a reference to the mutation.
const ref = updateInventoryItemRef(updateInventoryItemVars);
// Variables can be defined inline as well.
const ref = updateInventoryItemRef({ productId: ..., name: ..., sku: ..., manufacturerId: ..., gtin: ..., nappiCode: ..., manufacturerReference: ..., description: ..., category: ..., unit: ..., minimumStock: ..., productLandedCost: ..., active: ..., batchId: ..., supplierId: ..., batchNumber: ..., lotNumber: ..., serialNumber: ..., status: ..., manufactureDate: ..., expiryDate: ..., receivedDate: ..., quantityReceived: ..., purchasePrice: ..., batchLandedCost: ..., originalLocationId: ..., locationId: ..., quantity: ..., expectedQuantity: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = updateInventoryItemRef(dataConnect, updateInventoryItemVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.product_update);
console.log(data.productBatch_update);
console.log(data.inventory_deleteMany);
console.log(data.inventory_upsert);
console.log(data.auditLog_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.product_update);
  console.log(data.productBatch_update);
  console.log(data.inventory_deleteMany);
  console.log(data.inventory_upsert);
  console.log(data.auditLog_insert);
});
```

## UpsertInvoice
You can execute the `UpsertInvoice` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
upsertInvoice(vars: UpsertInvoiceVariables): MutationPromise<UpsertInvoiceData, UpsertInvoiceVariables>;

interface UpsertInvoiceRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: UpsertInvoiceVariables): MutationRef<UpsertInvoiceData, UpsertInvoiceVariables>;
}
export const upsertInvoiceRef: UpsertInvoiceRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
upsertInvoice(dc: DataConnect, vars: UpsertInvoiceVariables): MutationPromise<UpsertInvoiceData, UpsertInvoiceVariables>;

interface UpsertInvoiceRef {
  ...
  (dc: DataConnect, vars: UpsertInvoiceVariables): MutationRef<UpsertInvoiceData, UpsertInvoiceVariables>;
}
export const upsertInvoiceRef: UpsertInvoiceRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the upsertInvoiceRef:
```typescript
const name = upsertInvoiceRef.operationName;
console.log(name);
```

### Variables
The `UpsertInvoice` mutation requires an argument of type `UpsertInvoiceVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface UpsertInvoiceVariables {
  id: UUIDString;
  invoiceNumber: string;
  hospitalId: UUIDString;
  orderId?: UUIDString | null;
  status: InvoiceStatus;
  dueDate?: DateString | null;
  subtotal: number;
  tax: number;
  total: number;
}
```
### Return Type
Recall that executing the `UpsertInvoice` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `UpsertInvoiceData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface UpsertInvoiceData {
  invoice_upsert: Invoice_Key;
}
```
### Using `UpsertInvoice`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, upsertInvoice, UpsertInvoiceVariables } from '@dataconnect/generated';

// The `UpsertInvoice` mutation requires an argument of type `UpsertInvoiceVariables`:
const upsertInvoiceVars: UpsertInvoiceVariables = {
  id: ..., 
  invoiceNumber: ..., 
  hospitalId: ..., 
  orderId: ..., // optional
  status: ..., 
  dueDate: ..., // optional
  subtotal: ..., 
  tax: ..., 
  total: ..., 
};

// Call the `upsertInvoice()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await upsertInvoice(upsertInvoiceVars);
// Variables can be defined inline as well.
const { data } = await upsertInvoice({ id: ..., invoiceNumber: ..., hospitalId: ..., orderId: ..., status: ..., dueDate: ..., subtotal: ..., tax: ..., total: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await upsertInvoice(dataConnect, upsertInvoiceVars);

console.log(data.invoice_upsert);

// Or, you can use the `Promise` API.
upsertInvoice(upsertInvoiceVars).then((response) => {
  const data = response.data;
  console.log(data.invoice_upsert);
});
```

### Using `UpsertInvoice`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, upsertInvoiceRef, UpsertInvoiceVariables } from '@dataconnect/generated';

// The `UpsertInvoice` mutation requires an argument of type `UpsertInvoiceVariables`:
const upsertInvoiceVars: UpsertInvoiceVariables = {
  id: ..., 
  invoiceNumber: ..., 
  hospitalId: ..., 
  orderId: ..., // optional
  status: ..., 
  dueDate: ..., // optional
  subtotal: ..., 
  tax: ..., 
  total: ..., 
};

// Call the `upsertInvoiceRef()` function to get a reference to the mutation.
const ref = upsertInvoiceRef(upsertInvoiceVars);
// Variables can be defined inline as well.
const ref = upsertInvoiceRef({ id: ..., invoiceNumber: ..., hospitalId: ..., orderId: ..., status: ..., dueDate: ..., subtotal: ..., tax: ..., total: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = upsertInvoiceRef(dataConnect, upsertInvoiceVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.invoice_upsert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.invoice_upsert);
});
```

## CreateInvoice
You can execute the `CreateInvoice` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
createInvoice(vars: CreateInvoiceVariables): MutationPromise<CreateInvoiceData, CreateInvoiceVariables>;

interface CreateInvoiceRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateInvoiceVariables): MutationRef<CreateInvoiceData, CreateInvoiceVariables>;
}
export const createInvoiceRef: CreateInvoiceRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
createInvoice(dc: DataConnect, vars: CreateInvoiceVariables): MutationPromise<CreateInvoiceData, CreateInvoiceVariables>;

interface CreateInvoiceRef {
  ...
  (dc: DataConnect, vars: CreateInvoiceVariables): MutationRef<CreateInvoiceData, CreateInvoiceVariables>;
}
export const createInvoiceRef: CreateInvoiceRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the createInvoiceRef:
```typescript
const name = createInvoiceRef.operationName;
console.log(name);
```

### Variables
The `CreateInvoice` mutation requires an argument of type `CreateInvoiceVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface CreateInvoiceVariables {
  invoiceNumber: string;
  hospitalId: UUIDString;
  orderId?: UUIDString | null;
  status: InvoiceStatus;
  dueDate?: DateString | null;
  subtotal: number;
  tax: number;
  total: number;
}
```
### Return Type
Recall that executing the `CreateInvoice` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `CreateInvoiceData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface CreateInvoiceData {
  invoice_insert: Invoice_Key;
}
```
### Using `CreateInvoice`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, createInvoice, CreateInvoiceVariables } from '@dataconnect/generated';

// The `CreateInvoice` mutation requires an argument of type `CreateInvoiceVariables`:
const createInvoiceVars: CreateInvoiceVariables = {
  invoiceNumber: ..., 
  hospitalId: ..., 
  orderId: ..., // optional
  status: ..., 
  dueDate: ..., // optional
  subtotal: ..., 
  tax: ..., 
  total: ..., 
};

// Call the `createInvoice()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await createInvoice(createInvoiceVars);
// Variables can be defined inline as well.
const { data } = await createInvoice({ invoiceNumber: ..., hospitalId: ..., orderId: ..., status: ..., dueDate: ..., subtotal: ..., tax: ..., total: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await createInvoice(dataConnect, createInvoiceVars);

console.log(data.invoice_insert);

// Or, you can use the `Promise` API.
createInvoice(createInvoiceVars).then((response) => {
  const data = response.data;
  console.log(data.invoice_insert);
});
```

### Using `CreateInvoice`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, createInvoiceRef, CreateInvoiceVariables } from '@dataconnect/generated';

// The `CreateInvoice` mutation requires an argument of type `CreateInvoiceVariables`:
const createInvoiceVars: CreateInvoiceVariables = {
  invoiceNumber: ..., 
  hospitalId: ..., 
  orderId: ..., // optional
  status: ..., 
  dueDate: ..., // optional
  subtotal: ..., 
  tax: ..., 
  total: ..., 
};

// Call the `createInvoiceRef()` function to get a reference to the mutation.
const ref = createInvoiceRef(createInvoiceVars);
// Variables can be defined inline as well.
const ref = createInvoiceRef({ invoiceNumber: ..., hospitalId: ..., orderId: ..., status: ..., dueDate: ..., subtotal: ..., tax: ..., total: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = createInvoiceRef(dataConnect, createInvoiceVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.invoice_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.invoice_insert);
});
```

## CreateInvoiceItem
You can execute the `CreateInvoiceItem` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
createInvoiceItem(vars: CreateInvoiceItemVariables): MutationPromise<CreateInvoiceItemData, CreateInvoiceItemVariables>;

interface CreateInvoiceItemRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateInvoiceItemVariables): MutationRef<CreateInvoiceItemData, CreateInvoiceItemVariables>;
}
export const createInvoiceItemRef: CreateInvoiceItemRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
createInvoiceItem(dc: DataConnect, vars: CreateInvoiceItemVariables): MutationPromise<CreateInvoiceItemData, CreateInvoiceItemVariables>;

interface CreateInvoiceItemRef {
  ...
  (dc: DataConnect, vars: CreateInvoiceItemVariables): MutationRef<CreateInvoiceItemData, CreateInvoiceItemVariables>;
}
export const createInvoiceItemRef: CreateInvoiceItemRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the createInvoiceItemRef:
```typescript
const name = createInvoiceItemRef.operationName;
console.log(name);
```

### Variables
The `CreateInvoiceItem` mutation requires an argument of type `CreateInvoiceItemVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface CreateInvoiceItemVariables {
  invoiceId: UUIDString;
  productId: UUIDString;
  quantity: number;
  unitPrice: number;
}
```
### Return Type
Recall that executing the `CreateInvoiceItem` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `CreateInvoiceItemData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface CreateInvoiceItemData {
  invoiceItem_insert: InvoiceItem_Key;
}
```
### Using `CreateInvoiceItem`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, createInvoiceItem, CreateInvoiceItemVariables } from '@dataconnect/generated';

// The `CreateInvoiceItem` mutation requires an argument of type `CreateInvoiceItemVariables`:
const createInvoiceItemVars: CreateInvoiceItemVariables = {
  invoiceId: ..., 
  productId: ..., 
  quantity: ..., 
  unitPrice: ..., 
};

// Call the `createInvoiceItem()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await createInvoiceItem(createInvoiceItemVars);
// Variables can be defined inline as well.
const { data } = await createInvoiceItem({ invoiceId: ..., productId: ..., quantity: ..., unitPrice: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await createInvoiceItem(dataConnect, createInvoiceItemVars);

console.log(data.invoiceItem_insert);

// Or, you can use the `Promise` API.
createInvoiceItem(createInvoiceItemVars).then((response) => {
  const data = response.data;
  console.log(data.invoiceItem_insert);
});
```

### Using `CreateInvoiceItem`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, createInvoiceItemRef, CreateInvoiceItemVariables } from '@dataconnect/generated';

// The `CreateInvoiceItem` mutation requires an argument of type `CreateInvoiceItemVariables`:
const createInvoiceItemVars: CreateInvoiceItemVariables = {
  invoiceId: ..., 
  productId: ..., 
  quantity: ..., 
  unitPrice: ..., 
};

// Call the `createInvoiceItemRef()` function to get a reference to the mutation.
const ref = createInvoiceItemRef(createInvoiceItemVars);
// Variables can be defined inline as well.
const ref = createInvoiceItemRef({ invoiceId: ..., productId: ..., quantity: ..., unitPrice: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = createInvoiceItemRef(dataConnect, createInvoiceItemVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.invoiceItem_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.invoiceItem_insert);
});
```

## UpdateInvoice
You can execute the `UpdateInvoice` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
updateInvoice(vars: UpdateInvoiceVariables): MutationPromise<UpdateInvoiceData, UpdateInvoiceVariables>;

interface UpdateInvoiceRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: UpdateInvoiceVariables): MutationRef<UpdateInvoiceData, UpdateInvoiceVariables>;
}
export const updateInvoiceRef: UpdateInvoiceRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
updateInvoice(dc: DataConnect, vars: UpdateInvoiceVariables): MutationPromise<UpdateInvoiceData, UpdateInvoiceVariables>;

interface UpdateInvoiceRef {
  ...
  (dc: DataConnect, vars: UpdateInvoiceVariables): MutationRef<UpdateInvoiceData, UpdateInvoiceVariables>;
}
export const updateInvoiceRef: UpdateInvoiceRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the updateInvoiceRef:
```typescript
const name = updateInvoiceRef.operationName;
console.log(name);
```

### Variables
The `UpdateInvoice` mutation requires an argument of type `UpdateInvoiceVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface UpdateInvoiceVariables {
  id: UUIDString;
  status?: InvoiceStatus | null;
  dueDate?: DateString | null;
  orderId?: UUIDString | null;
}
```
### Return Type
Recall that executing the `UpdateInvoice` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `UpdateInvoiceData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface UpdateInvoiceData {
  invoice_update?: Invoice_Key | null;
}
```
### Using `UpdateInvoice`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, updateInvoice, UpdateInvoiceVariables } from '@dataconnect/generated';

// The `UpdateInvoice` mutation requires an argument of type `UpdateInvoiceVariables`:
const updateInvoiceVars: UpdateInvoiceVariables = {
  id: ..., 
  status: ..., // optional
  dueDate: ..., // optional
  orderId: ..., // optional
};

// Call the `updateInvoice()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await updateInvoice(updateInvoiceVars);
// Variables can be defined inline as well.
const { data } = await updateInvoice({ id: ..., status: ..., dueDate: ..., orderId: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await updateInvoice(dataConnect, updateInvoiceVars);

console.log(data.invoice_update);

// Or, you can use the `Promise` API.
updateInvoice(updateInvoiceVars).then((response) => {
  const data = response.data;
  console.log(data.invoice_update);
});
```

### Using `UpdateInvoice`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, updateInvoiceRef, UpdateInvoiceVariables } from '@dataconnect/generated';

// The `UpdateInvoice` mutation requires an argument of type `UpdateInvoiceVariables`:
const updateInvoiceVars: UpdateInvoiceVariables = {
  id: ..., 
  status: ..., // optional
  dueDate: ..., // optional
  orderId: ..., // optional
};

// Call the `updateInvoiceRef()` function to get a reference to the mutation.
const ref = updateInvoiceRef(updateInvoiceVars);
// Variables can be defined inline as well.
const ref = updateInvoiceRef({ id: ..., status: ..., dueDate: ..., orderId: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = updateInvoiceRef(dataConnect, updateInvoiceVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.invoice_update);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.invoice_update);
});
```

## DeleteDraftInvoice
You can execute the `DeleteDraftInvoice` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
deleteDraftInvoice(vars: DeleteDraftInvoiceVariables): MutationPromise<DeleteDraftInvoiceData, DeleteDraftInvoiceVariables>;

interface DeleteDraftInvoiceRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: DeleteDraftInvoiceVariables): MutationRef<DeleteDraftInvoiceData, DeleteDraftInvoiceVariables>;
}
export const deleteDraftInvoiceRef: DeleteDraftInvoiceRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
deleteDraftInvoice(dc: DataConnect, vars: DeleteDraftInvoiceVariables): MutationPromise<DeleteDraftInvoiceData, DeleteDraftInvoiceVariables>;

interface DeleteDraftInvoiceRef {
  ...
  (dc: DataConnect, vars: DeleteDraftInvoiceVariables): MutationRef<DeleteDraftInvoiceData, DeleteDraftInvoiceVariables>;
}
export const deleteDraftInvoiceRef: DeleteDraftInvoiceRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the deleteDraftInvoiceRef:
```typescript
const name = deleteDraftInvoiceRef.operationName;
console.log(name);
```

### Variables
The `DeleteDraftInvoice` mutation requires an argument of type `DeleteDraftInvoiceVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface DeleteDraftInvoiceVariables {
  id: UUIDString;
}
```
### Return Type
Recall that executing the `DeleteDraftInvoice` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `DeleteDraftInvoiceData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface DeleteDraftInvoiceData {
  invoiceItem_deleteMany: number;
  invoice_deleteMany: number;
}
```
### Using `DeleteDraftInvoice`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, deleteDraftInvoice, DeleteDraftInvoiceVariables } from '@dataconnect/generated';

// The `DeleteDraftInvoice` mutation requires an argument of type `DeleteDraftInvoiceVariables`:
const deleteDraftInvoiceVars: DeleteDraftInvoiceVariables = {
  id: ..., 
};

// Call the `deleteDraftInvoice()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await deleteDraftInvoice(deleteDraftInvoiceVars);
// Variables can be defined inline as well.
const { data } = await deleteDraftInvoice({ id: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await deleteDraftInvoice(dataConnect, deleteDraftInvoiceVars);

console.log(data.invoiceItem_deleteMany);
console.log(data.invoice_deleteMany);

// Or, you can use the `Promise` API.
deleteDraftInvoice(deleteDraftInvoiceVars).then((response) => {
  const data = response.data;
  console.log(data.invoiceItem_deleteMany);
  console.log(data.invoice_deleteMany);
});
```

### Using `DeleteDraftInvoice`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, deleteDraftInvoiceRef, DeleteDraftInvoiceVariables } from '@dataconnect/generated';

// The `DeleteDraftInvoice` mutation requires an argument of type `DeleteDraftInvoiceVariables`:
const deleteDraftInvoiceVars: DeleteDraftInvoiceVariables = {
  id: ..., 
};

// Call the `deleteDraftInvoiceRef()` function to get a reference to the mutation.
const ref = deleteDraftInvoiceRef(deleteDraftInvoiceVars);
// Variables can be defined inline as well.
const ref = deleteDraftInvoiceRef({ id: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = deleteDraftInvoiceRef(dataConnect, deleteDraftInvoiceVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.invoiceItem_deleteMany);
console.log(data.invoice_deleteMany);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.invoiceItem_deleteMany);
  console.log(data.invoice_deleteMany);
});
```

## CreateOrder
You can execute the `CreateOrder` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
createOrder(vars: CreateOrderVariables): MutationPromise<CreateOrderData, CreateOrderVariables>;

interface CreateOrderRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateOrderVariables): MutationRef<CreateOrderData, CreateOrderVariables>;
}
export const createOrderRef: CreateOrderRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
createOrder(dc: DataConnect, vars: CreateOrderVariables): MutationPromise<CreateOrderData, CreateOrderVariables>;

interface CreateOrderRef {
  ...
  (dc: DataConnect, vars: CreateOrderVariables): MutationRef<CreateOrderData, CreateOrderVariables>;
}
export const createOrderRef: CreateOrderRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the createOrderRef:
```typescript
const name = createOrderRef.operationName;
console.log(name);
```

### Variables
The `CreateOrder` mutation requires an argument of type `CreateOrderVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface CreateOrderVariables {
  hospitalId: UUIDString;
  orderNumber: string;
  subtotal: number;
  tax: number;
  total: number;
  salesRep?: string | null;
  salesRepUserId?: string | null;
  deliveryDate?: DateString | null;
  notes?: string | null;
}
```
### Return Type
Recall that executing the `CreateOrder` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `CreateOrderData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface CreateOrderData {
  order_insert: Order_Key;
}
```
### Using `CreateOrder`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, createOrder, CreateOrderVariables } from '@dataconnect/generated';

// The `CreateOrder` mutation requires an argument of type `CreateOrderVariables`:
const createOrderVars: CreateOrderVariables = {
  hospitalId: ..., 
  orderNumber: ..., 
  subtotal: ..., 
  tax: ..., 
  total: ..., 
  salesRep: ..., // optional
  salesRepUserId: ..., // optional
  deliveryDate: ..., // optional
  notes: ..., // optional
};

// Call the `createOrder()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await createOrder(createOrderVars);
// Variables can be defined inline as well.
const { data } = await createOrder({ hospitalId: ..., orderNumber: ..., subtotal: ..., tax: ..., total: ..., salesRep: ..., salesRepUserId: ..., deliveryDate: ..., notes: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await createOrder(dataConnect, createOrderVars);

console.log(data.order_insert);

// Or, you can use the `Promise` API.
createOrder(createOrderVars).then((response) => {
  const data = response.data;
  console.log(data.order_insert);
});
```

### Using `CreateOrder`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, createOrderRef, CreateOrderVariables } from '@dataconnect/generated';

// The `CreateOrder` mutation requires an argument of type `CreateOrderVariables`:
const createOrderVars: CreateOrderVariables = {
  hospitalId: ..., 
  orderNumber: ..., 
  subtotal: ..., 
  tax: ..., 
  total: ..., 
  salesRep: ..., // optional
  salesRepUserId: ..., // optional
  deliveryDate: ..., // optional
  notes: ..., // optional
};

// Call the `createOrderRef()` function to get a reference to the mutation.
const ref = createOrderRef(createOrderVars);
// Variables can be defined inline as well.
const ref = createOrderRef({ hospitalId: ..., orderNumber: ..., subtotal: ..., tax: ..., total: ..., salesRep: ..., salesRepUserId: ..., deliveryDate: ..., notes: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = createOrderRef(dataConnect, createOrderVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.order_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.order_insert);
});
```

## CreateOrderItem
You can execute the `CreateOrderItem` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
createOrderItem(vars: CreateOrderItemVariables): MutationPromise<CreateOrderItemData, CreateOrderItemVariables>;

interface CreateOrderItemRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateOrderItemVariables): MutationRef<CreateOrderItemData, CreateOrderItemVariables>;
}
export const createOrderItemRef: CreateOrderItemRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
createOrderItem(dc: DataConnect, vars: CreateOrderItemVariables): MutationPromise<CreateOrderItemData, CreateOrderItemVariables>;

interface CreateOrderItemRef {
  ...
  (dc: DataConnect, vars: CreateOrderItemVariables): MutationRef<CreateOrderItemData, CreateOrderItemVariables>;
}
export const createOrderItemRef: CreateOrderItemRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the createOrderItemRef:
```typescript
const name = createOrderItemRef.operationName;
console.log(name);
```

### Variables
The `CreateOrderItem` mutation requires an argument of type `CreateOrderItemVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface CreateOrderItemVariables {
  orderId: UUIDString;
  batchId: UUIDString;
  quantity: number;
  unitPrice: number;
}
```
### Return Type
Recall that executing the `CreateOrderItem` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `CreateOrderItemData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface CreateOrderItemData {
  orderItem_insert: OrderItem_Key;
}
```
### Using `CreateOrderItem`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, createOrderItem, CreateOrderItemVariables } from '@dataconnect/generated';

// The `CreateOrderItem` mutation requires an argument of type `CreateOrderItemVariables`:
const createOrderItemVars: CreateOrderItemVariables = {
  orderId: ..., 
  batchId: ..., 
  quantity: ..., 
  unitPrice: ..., 
};

// Call the `createOrderItem()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await createOrderItem(createOrderItemVars);
// Variables can be defined inline as well.
const { data } = await createOrderItem({ orderId: ..., batchId: ..., quantity: ..., unitPrice: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await createOrderItem(dataConnect, createOrderItemVars);

console.log(data.orderItem_insert);

// Or, you can use the `Promise` API.
createOrderItem(createOrderItemVars).then((response) => {
  const data = response.data;
  console.log(data.orderItem_insert);
});
```

### Using `CreateOrderItem`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, createOrderItemRef, CreateOrderItemVariables } from '@dataconnect/generated';

// The `CreateOrderItem` mutation requires an argument of type `CreateOrderItemVariables`:
const createOrderItemVars: CreateOrderItemVariables = {
  orderId: ..., 
  batchId: ..., 
  quantity: ..., 
  unitPrice: ..., 
};

// Call the `createOrderItemRef()` function to get a reference to the mutation.
const ref = createOrderItemRef(createOrderItemVars);
// Variables can be defined inline as well.
const ref = createOrderItemRef({ orderId: ..., batchId: ..., quantity: ..., unitPrice: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = createOrderItemRef(dataConnect, createOrderItemVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.orderItem_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.orderItem_insert);
});
```

## UpdateInventoryQuantity
You can execute the `UpdateInventoryQuantity` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
updateInventoryQuantity(vars: UpdateInventoryQuantityVariables): MutationPromise<UpdateInventoryQuantityData, UpdateInventoryQuantityVariables>;

interface UpdateInventoryQuantityRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: UpdateInventoryQuantityVariables): MutationRef<UpdateInventoryQuantityData, UpdateInventoryQuantityVariables>;
}
export const updateInventoryQuantityRef: UpdateInventoryQuantityRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
updateInventoryQuantity(dc: DataConnect, vars: UpdateInventoryQuantityVariables): MutationPromise<UpdateInventoryQuantityData, UpdateInventoryQuantityVariables>;

interface UpdateInventoryQuantityRef {
  ...
  (dc: DataConnect, vars: UpdateInventoryQuantityVariables): MutationRef<UpdateInventoryQuantityData, UpdateInventoryQuantityVariables>;
}
export const updateInventoryQuantityRef: UpdateInventoryQuantityRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the updateInventoryQuantityRef:
```typescript
const name = updateInventoryQuantityRef.operationName;
console.log(name);
```

### Variables
The `UpdateInventoryQuantity` mutation requires an argument of type `UpdateInventoryQuantityVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface UpdateInventoryQuantityVariables {
  batchId: UUIDString;
  locationId: UUIDString;
  quantity: number;
}
```
### Return Type
Recall that executing the `UpdateInventoryQuantity` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `UpdateInventoryQuantityData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface UpdateInventoryQuantityData {
  inventory_update?: Inventory_Key | null;
}
```
### Using `UpdateInventoryQuantity`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, updateInventoryQuantity, UpdateInventoryQuantityVariables } from '@dataconnect/generated';

// The `UpdateInventoryQuantity` mutation requires an argument of type `UpdateInventoryQuantityVariables`:
const updateInventoryQuantityVars: UpdateInventoryQuantityVariables = {
  batchId: ..., 
  locationId: ..., 
  quantity: ..., 
};

// Call the `updateInventoryQuantity()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await updateInventoryQuantity(updateInventoryQuantityVars);
// Variables can be defined inline as well.
const { data } = await updateInventoryQuantity({ batchId: ..., locationId: ..., quantity: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await updateInventoryQuantity(dataConnect, updateInventoryQuantityVars);

console.log(data.inventory_update);

// Or, you can use the `Promise` API.
updateInventoryQuantity(updateInventoryQuantityVars).then((response) => {
  const data = response.data;
  console.log(data.inventory_update);
});
```

### Using `UpdateInventoryQuantity`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, updateInventoryQuantityRef, UpdateInventoryQuantityVariables } from '@dataconnect/generated';

// The `UpdateInventoryQuantity` mutation requires an argument of type `UpdateInventoryQuantityVariables`:
const updateInventoryQuantityVars: UpdateInventoryQuantityVariables = {
  batchId: ..., 
  locationId: ..., 
  quantity: ..., 
};

// Call the `updateInventoryQuantityRef()` function to get a reference to the mutation.
const ref = updateInventoryQuantityRef(updateInventoryQuantityVars);
// Variables can be defined inline as well.
const ref = updateInventoryQuantityRef({ batchId: ..., locationId: ..., quantity: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = updateInventoryQuantityRef(dataConnect, updateInventoryQuantityVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.inventory_update);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.inventory_update);
});
```

## RecordStockMovement
You can execute the `RecordStockMovement` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
recordStockMovement(vars: RecordStockMovementVariables): MutationPromise<RecordStockMovementData, RecordStockMovementVariables>;

interface RecordStockMovementRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: RecordStockMovementVariables): MutationRef<RecordStockMovementData, RecordStockMovementVariables>;
}
export const recordStockMovementRef: RecordStockMovementRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
recordStockMovement(dc: DataConnect, vars: RecordStockMovementVariables): MutationPromise<RecordStockMovementData, RecordStockMovementVariables>;

interface RecordStockMovementRef {
  ...
  (dc: DataConnect, vars: RecordStockMovementVariables): MutationRef<RecordStockMovementData, RecordStockMovementVariables>;
}
export const recordStockMovementRef: RecordStockMovementRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the recordStockMovementRef:
```typescript
const name = recordStockMovementRef.operationName;
console.log(name);
```

### Variables
The `RecordStockMovement` mutation requires an argument of type `RecordStockMovementVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface RecordStockMovementVariables {
  batchId: UUIDString;
  locationId?: UUIDString | null;
  movementType: MovementType;
  quantity: number;
  notes?: string | null;
}
```
### Return Type
Recall that executing the `RecordStockMovement` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `RecordStockMovementData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface RecordStockMovementData {
  stockMovement_insert: StockMovement_Key;
}
```
### Using `RecordStockMovement`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, recordStockMovement, RecordStockMovementVariables } from '@dataconnect/generated';

// The `RecordStockMovement` mutation requires an argument of type `RecordStockMovementVariables`:
const recordStockMovementVars: RecordStockMovementVariables = {
  batchId: ..., 
  locationId: ..., // optional
  movementType: ..., 
  quantity: ..., 
  notes: ..., // optional
};

// Call the `recordStockMovement()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await recordStockMovement(recordStockMovementVars);
// Variables can be defined inline as well.
const { data } = await recordStockMovement({ batchId: ..., locationId: ..., movementType: ..., quantity: ..., notes: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await recordStockMovement(dataConnect, recordStockMovementVars);

console.log(data.stockMovement_insert);

// Or, you can use the `Promise` API.
recordStockMovement(recordStockMovementVars).then((response) => {
  const data = response.data;
  console.log(data.stockMovement_insert);
});
```

### Using `RecordStockMovement`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, recordStockMovementRef, RecordStockMovementVariables } from '@dataconnect/generated';

// The `RecordStockMovement` mutation requires an argument of type `RecordStockMovementVariables`:
const recordStockMovementVars: RecordStockMovementVariables = {
  batchId: ..., 
  locationId: ..., // optional
  movementType: ..., 
  quantity: ..., 
  notes: ..., // optional
};

// Call the `recordStockMovementRef()` function to get a reference to the mutation.
const ref = recordStockMovementRef(recordStockMovementVars);
// Variables can be defined inline as well.
const ref = recordStockMovementRef({ batchId: ..., locationId: ..., movementType: ..., quantity: ..., notes: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = recordStockMovementRef(dataConnect, recordStockMovementVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.stockMovement_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.stockMovement_insert);
});
```

## UpdateOrderStatus
You can execute the `UpdateOrderStatus` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
updateOrderStatus(vars: UpdateOrderStatusVariables): MutationPromise<UpdateOrderStatusData, UpdateOrderStatusVariables>;

interface UpdateOrderStatusRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: UpdateOrderStatusVariables): MutationRef<UpdateOrderStatusData, UpdateOrderStatusVariables>;
}
export const updateOrderStatusRef: UpdateOrderStatusRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
updateOrderStatus(dc: DataConnect, vars: UpdateOrderStatusVariables): MutationPromise<UpdateOrderStatusData, UpdateOrderStatusVariables>;

interface UpdateOrderStatusRef {
  ...
  (dc: DataConnect, vars: UpdateOrderStatusVariables): MutationRef<UpdateOrderStatusData, UpdateOrderStatusVariables>;
}
export const updateOrderStatusRef: UpdateOrderStatusRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the updateOrderStatusRef:
```typescript
const name = updateOrderStatusRef.operationName;
console.log(name);
```

### Variables
The `UpdateOrderStatus` mutation requires an argument of type `UpdateOrderStatusVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface UpdateOrderStatusVariables {
  id: UUIDString;
  status: OrderStatus;
}
```
### Return Type
Recall that executing the `UpdateOrderStatus` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `UpdateOrderStatusData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface UpdateOrderStatusData {
  order_update?: Order_Key | null;
}
```
### Using `UpdateOrderStatus`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, updateOrderStatus, UpdateOrderStatusVariables } from '@dataconnect/generated';

// The `UpdateOrderStatus` mutation requires an argument of type `UpdateOrderStatusVariables`:
const updateOrderStatusVars: UpdateOrderStatusVariables = {
  id: ..., 
  status: ..., 
};

// Call the `updateOrderStatus()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await updateOrderStatus(updateOrderStatusVars);
// Variables can be defined inline as well.
const { data } = await updateOrderStatus({ id: ..., status: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await updateOrderStatus(dataConnect, updateOrderStatusVars);

console.log(data.order_update);

// Or, you can use the `Promise` API.
updateOrderStatus(updateOrderStatusVars).then((response) => {
  const data = response.data;
  console.log(data.order_update);
});
```

### Using `UpdateOrderStatus`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, updateOrderStatusRef, UpdateOrderStatusVariables } from '@dataconnect/generated';

// The `UpdateOrderStatus` mutation requires an argument of type `UpdateOrderStatusVariables`:
const updateOrderStatusVars: UpdateOrderStatusVariables = {
  id: ..., 
  status: ..., 
};

// Call the `updateOrderStatusRef()` function to get a reference to the mutation.
const ref = updateOrderStatusRef(updateOrderStatusVars);
// Variables can be defined inline as well.
const ref = updateOrderStatusRef({ id: ..., status: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = updateOrderStatusRef(dataConnect, updateOrderStatusVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.order_update);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.order_update);
});
```

## UpdateOrder
You can execute the `UpdateOrder` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
updateOrder(vars: UpdateOrderVariables): MutationPromise<UpdateOrderData, UpdateOrderVariables>;

interface UpdateOrderRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: UpdateOrderVariables): MutationRef<UpdateOrderData, UpdateOrderVariables>;
}
export const updateOrderRef: UpdateOrderRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
updateOrder(dc: DataConnect, vars: UpdateOrderVariables): MutationPromise<UpdateOrderData, UpdateOrderVariables>;

interface UpdateOrderRef {
  ...
  (dc: DataConnect, vars: UpdateOrderVariables): MutationRef<UpdateOrderData, UpdateOrderVariables>;
}
export const updateOrderRef: UpdateOrderRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the updateOrderRef:
```typescript
const name = updateOrderRef.operationName;
console.log(name);
```

### Variables
The `UpdateOrder` mutation requires an argument of type `UpdateOrderVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface UpdateOrderVariables {
  id: UUIDString;
  subtotal: number;
  tax: number;
  total: number;
}
```
### Return Type
Recall that executing the `UpdateOrder` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `UpdateOrderData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface UpdateOrderData {
  order_update?: Order_Key | null;
}
```
### Using `UpdateOrder`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, updateOrder, UpdateOrderVariables } from '@dataconnect/generated';

// The `UpdateOrder` mutation requires an argument of type `UpdateOrderVariables`:
const updateOrderVars: UpdateOrderVariables = {
  id: ..., 
  subtotal: ..., 
  tax: ..., 
  total: ..., 
};

// Call the `updateOrder()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await updateOrder(updateOrderVars);
// Variables can be defined inline as well.
const { data } = await updateOrder({ id: ..., subtotal: ..., tax: ..., total: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await updateOrder(dataConnect, updateOrderVars);

console.log(data.order_update);

// Or, you can use the `Promise` API.
updateOrder(updateOrderVars).then((response) => {
  const data = response.data;
  console.log(data.order_update);
});
```

### Using `UpdateOrder`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, updateOrderRef, UpdateOrderVariables } from '@dataconnect/generated';

// The `UpdateOrder` mutation requires an argument of type `UpdateOrderVariables`:
const updateOrderVars: UpdateOrderVariables = {
  id: ..., 
  subtotal: ..., 
  tax: ..., 
  total: ..., 
};

// Call the `updateOrderRef()` function to get a reference to the mutation.
const ref = updateOrderRef(updateOrderVars);
// Variables can be defined inline as well.
const ref = updateOrderRef({ id: ..., subtotal: ..., tax: ..., total: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = updateOrderRef(dataConnect, updateOrderVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.order_update);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.order_update);
});
```

## TakeStockForOrder
You can execute the `TakeStockForOrder` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
takeStockForOrder(vars: TakeStockForOrderVariables): MutationPromise<TakeStockForOrderData, TakeStockForOrderVariables>;

interface TakeStockForOrderRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: TakeStockForOrderVariables): MutationRef<TakeStockForOrderData, TakeStockForOrderVariables>;
}
export const takeStockForOrderRef: TakeStockForOrderRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
takeStockForOrder(dc: DataConnect, vars: TakeStockForOrderVariables): MutationPromise<TakeStockForOrderData, TakeStockForOrderVariables>;

interface TakeStockForOrderRef {
  ...
  (dc: DataConnect, vars: TakeStockForOrderVariables): MutationRef<TakeStockForOrderData, TakeStockForOrderVariables>;
}
export const takeStockForOrderRef: TakeStockForOrderRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the takeStockForOrderRef:
```typescript
const name = takeStockForOrderRef.operationName;
console.log(name);
```

### Variables
The `TakeStockForOrder` mutation requires an argument of type `TakeStockForOrderVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface TakeStockForOrderVariables {
  batchId: UUIDString;
  locationId: UUIDString;
  quantity: number;
  notes?: string | null;
}
```
### Return Type
Recall that executing the `TakeStockForOrder` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `TakeStockForOrderData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface TakeStockForOrderData {
  inventory_updateMany: number;
  stockMovement_insert: StockMovement_Key;
}
```
### Using `TakeStockForOrder`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, takeStockForOrder, TakeStockForOrderVariables } from '@dataconnect/generated';

// The `TakeStockForOrder` mutation requires an argument of type `TakeStockForOrderVariables`:
const takeStockForOrderVars: TakeStockForOrderVariables = {
  batchId: ..., 
  locationId: ..., 
  quantity: ..., 
  notes: ..., // optional
};

// Call the `takeStockForOrder()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await takeStockForOrder(takeStockForOrderVars);
// Variables can be defined inline as well.
const { data } = await takeStockForOrder({ batchId: ..., locationId: ..., quantity: ..., notes: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await takeStockForOrder(dataConnect, takeStockForOrderVars);

console.log(data.inventory_updateMany);
console.log(data.stockMovement_insert);

// Or, you can use the `Promise` API.
takeStockForOrder(takeStockForOrderVars).then((response) => {
  const data = response.data;
  console.log(data.inventory_updateMany);
  console.log(data.stockMovement_insert);
});
```

### Using `TakeStockForOrder`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, takeStockForOrderRef, TakeStockForOrderVariables } from '@dataconnect/generated';

// The `TakeStockForOrder` mutation requires an argument of type `TakeStockForOrderVariables`:
const takeStockForOrderVars: TakeStockForOrderVariables = {
  batchId: ..., 
  locationId: ..., 
  quantity: ..., 
  notes: ..., // optional
};

// Call the `takeStockForOrderRef()` function to get a reference to the mutation.
const ref = takeStockForOrderRef(takeStockForOrderVars);
// Variables can be defined inline as well.
const ref = takeStockForOrderRef({ batchId: ..., locationId: ..., quantity: ..., notes: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = takeStockForOrderRef(dataConnect, takeStockForOrderVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.inventory_updateMany);
console.log(data.stockMovement_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.inventory_updateMany);
  console.log(data.stockMovement_insert);
});
```

## UpdateOrderDetails
You can execute the `UpdateOrderDetails` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
updateOrderDetails(vars: UpdateOrderDetailsVariables): MutationPromise<UpdateOrderDetailsData, UpdateOrderDetailsVariables>;

interface UpdateOrderDetailsRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: UpdateOrderDetailsVariables): MutationRef<UpdateOrderDetailsData, UpdateOrderDetailsVariables>;
}
export const updateOrderDetailsRef: UpdateOrderDetailsRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
updateOrderDetails(dc: DataConnect, vars: UpdateOrderDetailsVariables): MutationPromise<UpdateOrderDetailsData, UpdateOrderDetailsVariables>;

interface UpdateOrderDetailsRef {
  ...
  (dc: DataConnect, vars: UpdateOrderDetailsVariables): MutationRef<UpdateOrderDetailsData, UpdateOrderDetailsVariables>;
}
export const updateOrderDetailsRef: UpdateOrderDetailsRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the updateOrderDetailsRef:
```typescript
const name = updateOrderDetailsRef.operationName;
console.log(name);
```

### Variables
The `UpdateOrderDetails` mutation requires an argument of type `UpdateOrderDetailsVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface UpdateOrderDetailsVariables {
  id: UUIDString;
  status: OrderStatus;
  salesRepUserId: string;
  salesRep?: string | null;
  deliveryDate?: DateString | null;
  notes?: string | null;
}
```
### Return Type
Recall that executing the `UpdateOrderDetails` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `UpdateOrderDetailsData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface UpdateOrderDetailsData {
  order_update?: Order_Key | null;
}
```
### Using `UpdateOrderDetails`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, updateOrderDetails, UpdateOrderDetailsVariables } from '@dataconnect/generated';

// The `UpdateOrderDetails` mutation requires an argument of type `UpdateOrderDetailsVariables`:
const updateOrderDetailsVars: UpdateOrderDetailsVariables = {
  id: ..., 
  status: ..., 
  salesRepUserId: ..., 
  salesRep: ..., // optional
  deliveryDate: ..., // optional
  notes: ..., // optional
};

// Call the `updateOrderDetails()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await updateOrderDetails(updateOrderDetailsVars);
// Variables can be defined inline as well.
const { data } = await updateOrderDetails({ id: ..., status: ..., salesRepUserId: ..., salesRep: ..., deliveryDate: ..., notes: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await updateOrderDetails(dataConnect, updateOrderDetailsVars);

console.log(data.order_update);

// Or, you can use the `Promise` API.
updateOrderDetails(updateOrderDetailsVars).then((response) => {
  const data = response.data;
  console.log(data.order_update);
});
```

### Using `UpdateOrderDetails`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, updateOrderDetailsRef, UpdateOrderDetailsVariables } from '@dataconnect/generated';

// The `UpdateOrderDetails` mutation requires an argument of type `UpdateOrderDetailsVariables`:
const updateOrderDetailsVars: UpdateOrderDetailsVariables = {
  id: ..., 
  status: ..., 
  salesRepUserId: ..., 
  salesRep: ..., // optional
  deliveryDate: ..., // optional
  notes: ..., // optional
};

// Call the `updateOrderDetailsRef()` function to get a reference to the mutation.
const ref = updateOrderDetailsRef(updateOrderDetailsVars);
// Variables can be defined inline as well.
const ref = updateOrderDetailsRef({ id: ..., status: ..., salesRepUserId: ..., salesRep: ..., deliveryDate: ..., notes: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = updateOrderDetailsRef(dataConnect, updateOrderDetailsVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.order_update);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.order_update);
});
```

## UpsertQuote
You can execute the `UpsertQuote` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
upsertQuote(vars: UpsertQuoteVariables): MutationPromise<UpsertQuoteData, UpsertQuoteVariables>;

interface UpsertQuoteRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: UpsertQuoteVariables): MutationRef<UpsertQuoteData, UpsertQuoteVariables>;
}
export const upsertQuoteRef: UpsertQuoteRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
upsertQuote(dc: DataConnect, vars: UpsertQuoteVariables): MutationPromise<UpsertQuoteData, UpsertQuoteVariables>;

interface UpsertQuoteRef {
  ...
  (dc: DataConnect, vars: UpsertQuoteVariables): MutationRef<UpsertQuoteData, UpsertQuoteVariables>;
}
export const upsertQuoteRef: UpsertQuoteRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the upsertQuoteRef:
```typescript
const name = upsertQuoteRef.operationName;
console.log(name);
```

### Variables
The `UpsertQuote` mutation requires an argument of type `UpsertQuoteVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface UpsertQuoteVariables {
  id: UUIDString;
  quoteNumber?: string | null;
  hospitalId: UUIDString;
  status: QuoteStatus;
  subtotal: number;
  tax: number;
  total: number;
}
```
### Return Type
Recall that executing the `UpsertQuote` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `UpsertQuoteData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface UpsertQuoteData {
  quote_upsert: Quote_Key;
}
```
### Using `UpsertQuote`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, upsertQuote, UpsertQuoteVariables } from '@dataconnect/generated';

// The `UpsertQuote` mutation requires an argument of type `UpsertQuoteVariables`:
const upsertQuoteVars: UpsertQuoteVariables = {
  id: ..., 
  quoteNumber: ..., // optional
  hospitalId: ..., 
  status: ..., 
  subtotal: ..., 
  tax: ..., 
  total: ..., 
};

// Call the `upsertQuote()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await upsertQuote(upsertQuoteVars);
// Variables can be defined inline as well.
const { data } = await upsertQuote({ id: ..., quoteNumber: ..., hospitalId: ..., status: ..., subtotal: ..., tax: ..., total: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await upsertQuote(dataConnect, upsertQuoteVars);

console.log(data.quote_upsert);

// Or, you can use the `Promise` API.
upsertQuote(upsertQuoteVars).then((response) => {
  const data = response.data;
  console.log(data.quote_upsert);
});
```

### Using `UpsertQuote`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, upsertQuoteRef, UpsertQuoteVariables } from '@dataconnect/generated';

// The `UpsertQuote` mutation requires an argument of type `UpsertQuoteVariables`:
const upsertQuoteVars: UpsertQuoteVariables = {
  id: ..., 
  quoteNumber: ..., // optional
  hospitalId: ..., 
  status: ..., 
  subtotal: ..., 
  tax: ..., 
  total: ..., 
};

// Call the `upsertQuoteRef()` function to get a reference to the mutation.
const ref = upsertQuoteRef(upsertQuoteVars);
// Variables can be defined inline as well.
const ref = upsertQuoteRef({ id: ..., quoteNumber: ..., hospitalId: ..., status: ..., subtotal: ..., tax: ..., total: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = upsertQuoteRef(dataConnect, upsertQuoteVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.quote_upsert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.quote_upsert);
});
```

## CreateQuote
You can execute the `CreateQuote` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
createQuote(vars: CreateQuoteVariables): MutationPromise<CreateQuoteData, CreateQuoteVariables>;

interface CreateQuoteRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateQuoteVariables): MutationRef<CreateQuoteData, CreateQuoteVariables>;
}
export const createQuoteRef: CreateQuoteRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
createQuote(dc: DataConnect, vars: CreateQuoteVariables): MutationPromise<CreateQuoteData, CreateQuoteVariables>;

interface CreateQuoteRef {
  ...
  (dc: DataConnect, vars: CreateQuoteVariables): MutationRef<CreateQuoteData, CreateQuoteVariables>;
}
export const createQuoteRef: CreateQuoteRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the createQuoteRef:
```typescript
const name = createQuoteRef.operationName;
console.log(name);
```

### Variables
The `CreateQuote` mutation requires an argument of type `CreateQuoteVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface CreateQuoteVariables {
  quoteNumber?: string | null;
  hospitalId: UUIDString;
  status: QuoteStatus;
  subtotal: number;
  tax: number;
  total: number;
}
```
### Return Type
Recall that executing the `CreateQuote` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `CreateQuoteData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface CreateQuoteData {
  quote_insert: Quote_Key;
}
```
### Using `CreateQuote`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, createQuote, CreateQuoteVariables } from '@dataconnect/generated';

// The `CreateQuote` mutation requires an argument of type `CreateQuoteVariables`:
const createQuoteVars: CreateQuoteVariables = {
  quoteNumber: ..., // optional
  hospitalId: ..., 
  status: ..., 
  subtotal: ..., 
  tax: ..., 
  total: ..., 
};

// Call the `createQuote()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await createQuote(createQuoteVars);
// Variables can be defined inline as well.
const { data } = await createQuote({ quoteNumber: ..., hospitalId: ..., status: ..., subtotal: ..., tax: ..., total: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await createQuote(dataConnect, createQuoteVars);

console.log(data.quote_insert);

// Or, you can use the `Promise` API.
createQuote(createQuoteVars).then((response) => {
  const data = response.data;
  console.log(data.quote_insert);
});
```

### Using `CreateQuote`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, createQuoteRef, CreateQuoteVariables } from '@dataconnect/generated';

// The `CreateQuote` mutation requires an argument of type `CreateQuoteVariables`:
const createQuoteVars: CreateQuoteVariables = {
  quoteNumber: ..., // optional
  hospitalId: ..., 
  status: ..., 
  subtotal: ..., 
  tax: ..., 
  total: ..., 
};

// Call the `createQuoteRef()` function to get a reference to the mutation.
const ref = createQuoteRef(createQuoteVars);
// Variables can be defined inline as well.
const ref = createQuoteRef({ quoteNumber: ..., hospitalId: ..., status: ..., subtotal: ..., tax: ..., total: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = createQuoteRef(dataConnect, createQuoteVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.quote_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.quote_insert);
});
```

## CreateQuoteItem
You can execute the `CreateQuoteItem` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
createQuoteItem(vars: CreateQuoteItemVariables): MutationPromise<CreateQuoteItemData, CreateQuoteItemVariables>;

interface CreateQuoteItemRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateQuoteItemVariables): MutationRef<CreateQuoteItemData, CreateQuoteItemVariables>;
}
export const createQuoteItemRef: CreateQuoteItemRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
createQuoteItem(dc: DataConnect, vars: CreateQuoteItemVariables): MutationPromise<CreateQuoteItemData, CreateQuoteItemVariables>;

interface CreateQuoteItemRef {
  ...
  (dc: DataConnect, vars: CreateQuoteItemVariables): MutationRef<CreateQuoteItemData, CreateQuoteItemVariables>;
}
export const createQuoteItemRef: CreateQuoteItemRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the createQuoteItemRef:
```typescript
const name = createQuoteItemRef.operationName;
console.log(name);
```

### Variables
The `CreateQuoteItem` mutation requires an argument of type `CreateQuoteItemVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface CreateQuoteItemVariables {
  quoteId: UUIDString;
  productId: UUIDString;
  quantity: number;
  unitPrice: number;
}
```
### Return Type
Recall that executing the `CreateQuoteItem` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `CreateQuoteItemData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface CreateQuoteItemData {
  quoteItem_insert: QuoteItem_Key;
}
```
### Using `CreateQuoteItem`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, createQuoteItem, CreateQuoteItemVariables } from '@dataconnect/generated';

// The `CreateQuoteItem` mutation requires an argument of type `CreateQuoteItemVariables`:
const createQuoteItemVars: CreateQuoteItemVariables = {
  quoteId: ..., 
  productId: ..., 
  quantity: ..., 
  unitPrice: ..., 
};

// Call the `createQuoteItem()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await createQuoteItem(createQuoteItemVars);
// Variables can be defined inline as well.
const { data } = await createQuoteItem({ quoteId: ..., productId: ..., quantity: ..., unitPrice: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await createQuoteItem(dataConnect, createQuoteItemVars);

console.log(data.quoteItem_insert);

// Or, you can use the `Promise` API.
createQuoteItem(createQuoteItemVars).then((response) => {
  const data = response.data;
  console.log(data.quoteItem_insert);
});
```

### Using `CreateQuoteItem`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, createQuoteItemRef, CreateQuoteItemVariables } from '@dataconnect/generated';

// The `CreateQuoteItem` mutation requires an argument of type `CreateQuoteItemVariables`:
const createQuoteItemVars: CreateQuoteItemVariables = {
  quoteId: ..., 
  productId: ..., 
  quantity: ..., 
  unitPrice: ..., 
};

// Call the `createQuoteItemRef()` function to get a reference to the mutation.
const ref = createQuoteItemRef(createQuoteItemVars);
// Variables can be defined inline as well.
const ref = createQuoteItemRef({ quoteId: ..., productId: ..., quantity: ..., unitPrice: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = createQuoteItemRef(dataConnect, createQuoteItemVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.quoteItem_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.quoteItem_insert);
});
```

## UpdateQuote
You can execute the `UpdateQuote` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
updateQuote(vars: UpdateQuoteVariables): MutationPromise<UpdateQuoteData, UpdateQuoteVariables>;

interface UpdateQuoteRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: UpdateQuoteVariables): MutationRef<UpdateQuoteData, UpdateQuoteVariables>;
}
export const updateQuoteRef: UpdateQuoteRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
updateQuote(dc: DataConnect, vars: UpdateQuoteVariables): MutationPromise<UpdateQuoteData, UpdateQuoteVariables>;

interface UpdateQuoteRef {
  ...
  (dc: DataConnect, vars: UpdateQuoteVariables): MutationRef<UpdateQuoteData, UpdateQuoteVariables>;
}
export const updateQuoteRef: UpdateQuoteRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the updateQuoteRef:
```typescript
const name = updateQuoteRef.operationName;
console.log(name);
```

### Variables
The `UpdateQuote` mutation requires an argument of type `UpdateQuoteVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface UpdateQuoteVariables {
  id: UUIDString;
  status: QuoteStatus;
}
```
### Return Type
Recall that executing the `UpdateQuote` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `UpdateQuoteData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface UpdateQuoteData {
  quote_update?: Quote_Key | null;
}
```
### Using `UpdateQuote`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, updateQuote, UpdateQuoteVariables } from '@dataconnect/generated';

// The `UpdateQuote` mutation requires an argument of type `UpdateQuoteVariables`:
const updateQuoteVars: UpdateQuoteVariables = {
  id: ..., 
  status: ..., 
};

// Call the `updateQuote()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await updateQuote(updateQuoteVars);
// Variables can be defined inline as well.
const { data } = await updateQuote({ id: ..., status: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await updateQuote(dataConnect, updateQuoteVars);

console.log(data.quote_update);

// Or, you can use the `Promise` API.
updateQuote(updateQuoteVars).then((response) => {
  const data = response.data;
  console.log(data.quote_update);
});
```

### Using `UpdateQuote`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, updateQuoteRef, UpdateQuoteVariables } from '@dataconnect/generated';

// The `UpdateQuote` mutation requires an argument of type `UpdateQuoteVariables`:
const updateQuoteVars: UpdateQuoteVariables = {
  id: ..., 
  status: ..., 
};

// Call the `updateQuoteRef()` function to get a reference to the mutation.
const ref = updateQuoteRef(updateQuoteVars);
// Variables can be defined inline as well.
const ref = updateQuoteRef({ id: ..., status: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = updateQuoteRef(dataConnect, updateQuoteVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.quote_update);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.quote_update);
});
```

## DeleteDraftQuote
You can execute the `DeleteDraftQuote` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
deleteDraftQuote(vars: DeleteDraftQuoteVariables): MutationPromise<DeleteDraftQuoteData, DeleteDraftQuoteVariables>;

interface DeleteDraftQuoteRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: DeleteDraftQuoteVariables): MutationRef<DeleteDraftQuoteData, DeleteDraftQuoteVariables>;
}
export const deleteDraftQuoteRef: DeleteDraftQuoteRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
deleteDraftQuote(dc: DataConnect, vars: DeleteDraftQuoteVariables): MutationPromise<DeleteDraftQuoteData, DeleteDraftQuoteVariables>;

interface DeleteDraftQuoteRef {
  ...
  (dc: DataConnect, vars: DeleteDraftQuoteVariables): MutationRef<DeleteDraftQuoteData, DeleteDraftQuoteVariables>;
}
export const deleteDraftQuoteRef: DeleteDraftQuoteRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the deleteDraftQuoteRef:
```typescript
const name = deleteDraftQuoteRef.operationName;
console.log(name);
```

### Variables
The `DeleteDraftQuote` mutation requires an argument of type `DeleteDraftQuoteVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface DeleteDraftQuoteVariables {
  id: UUIDString;
}
```
### Return Type
Recall that executing the `DeleteDraftQuote` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `DeleteDraftQuoteData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface DeleteDraftQuoteData {
  quoteItem_deleteMany: number;
  quote_deleteMany: number;
}
```
### Using `DeleteDraftQuote`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, deleteDraftQuote, DeleteDraftQuoteVariables } from '@dataconnect/generated';

// The `DeleteDraftQuote` mutation requires an argument of type `DeleteDraftQuoteVariables`:
const deleteDraftQuoteVars: DeleteDraftQuoteVariables = {
  id: ..., 
};

// Call the `deleteDraftQuote()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await deleteDraftQuote(deleteDraftQuoteVars);
// Variables can be defined inline as well.
const { data } = await deleteDraftQuote({ id: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await deleteDraftQuote(dataConnect, deleteDraftQuoteVars);

console.log(data.quoteItem_deleteMany);
console.log(data.quote_deleteMany);

// Or, you can use the `Promise` API.
deleteDraftQuote(deleteDraftQuoteVars).then((response) => {
  const data = response.data;
  console.log(data.quoteItem_deleteMany);
  console.log(data.quote_deleteMany);
});
```

### Using `DeleteDraftQuote`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, deleteDraftQuoteRef, DeleteDraftQuoteVariables } from '@dataconnect/generated';

// The `DeleteDraftQuote` mutation requires an argument of type `DeleteDraftQuoteVariables`:
const deleteDraftQuoteVars: DeleteDraftQuoteVariables = {
  id: ..., 
};

// Call the `deleteDraftQuoteRef()` function to get a reference to the mutation.
const ref = deleteDraftQuoteRef(deleteDraftQuoteVars);
// Variables can be defined inline as well.
const ref = deleteDraftQuoteRef({ id: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = deleteDraftQuoteRef(dataConnect, deleteDraftQuoteVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.quoteItem_deleteMany);
console.log(data.quote_deleteMany);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.quoteItem_deleteMany);
  console.log(data.quote_deleteMany);
});
```

