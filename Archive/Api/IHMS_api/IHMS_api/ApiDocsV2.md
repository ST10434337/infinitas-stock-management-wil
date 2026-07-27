

# Infinitas Health Management System (IHMS) API

**Version:** 1.0  
**API Type:** REST API  
**Authentication:** Firebase Authentication (Bearer Token)

---

# Table of Contents

- [Overview](#overview)
- [Authentication](#authentication)
- [Authorization](#authorization)
- [Error Responses](#error-responses)
- [Authentication Endpoints](#authentication-endpoints)
- [Entity Endpoints](#entity-endpoints)
- [Models](#models)

---

# Overview

The Infinitas Health Management System (IHMS) API provides endpoints for managing hospitals, products, inventory, quotations, sales orders, invoices, warehouses, users, and authentication.

All endpoints return and accept **JSON** unless otherwise specified.

Base Route

```
/api
```

---

# Authentication

The API authenticates users using **Firebase Authentication**.

After a successful login, Firebase returns an **ID Token** and a **Refresh Token**.

The ID Token is required for all protected endpoints.

Example:

```http
Authorization: Bearer {token}
```

---

## Token Lifetime

| Token | Lifetime |
|---------|-----------|
| ID Token | 1 Hour |
| Refresh Token | Until Revoked |

When the ID Token expires, the API returns

```json
{
    "error": "token_expired"
}
```

Use the **Refresh Token** endpoint to obtain a new ID Token.

---

# Authorization

The following endpoints do **not** require authentication.

| Endpoint | Description |
|------------|----------------|
| POST /api/Auth/login | Login |
| POST /api/Auth/register | Register |
| POST /api/Auth/refresh | Refresh Access Token |

Every other endpoint requires

```http
Authorization: Bearer {token}
```

---

# Error Responses

| HTTP Code | Description |
|------------|------------------------|
|200|Success|
|201|Resource Created|
|204|Resource Deleted|
|400|Bad Request|
|401|Unauthorized|
|404|Resource Not Found|
|409|Conflict|
|422|Validation Error|
|500|Internal Server Error|

---

# Authentication Endpoints

---

## Login

**POST** `/api/Auth/login`

Authenticates a user using their email address and password.

### Request

```json
{
    "email":"user@example.com",
    "password":"password"
}
```

### Response

```json
{
    "idToken":"...",
    "refreshToken":"...",
    "expiresIn":"3600",
    "localId":"abc123"
}
```

---

## Register

**POST** `/api/Auth/register`

Creates a Firebase account and stores the user profile in Firestore.

### Request

```json
{
    "email":"",
    "password":"",
    "name":"",
    "roleId":"",
    "status":""
}
```

### Notes

- Passwords are stored only by Firebase Authentication.
- User information is stored in Firestore.
- RoleId defaults to **Standard** if omitted.
- Status defaults to **Inactive** if omitted.

### Response

```json
{
    "uid":"",
    "email":""
}
```

---

## Refresh Token

**POST** `/api/Auth/refresh`

Obtains a new access token using a valid Refresh Token.

### Request

```json
{
    "refreshToken":"..."
}
```

### Response

```json
{
    "success": true,
    "token":
    {
        "idToken":"",
        "refreshToken":"",
        "expiresIn":"3600",
        "localId":""
    },
    "error":""
}
```

---

## Current User

**GET** `/api/Auth/me`

Returns the currently authenticated user's information.

### Headers

```http
Authorization: Bearer {token}
```

### Response

```json
{
    "id":"",
    "email":"",
    "name":"",
    "roleId":"",
    "status":""
}
```

---

# Entity Endpoints

Every entity controller exposes standard CRUD endpoints.

## Standard Routes

| Method | Route | Description |
|----------|----------------|------------------------------|
|GET|`/api/{Entity}`|Retrieve all records|
|GET|`/api/{Entity}/{id}`|Retrieve a single record|
|POST|`/api/{Entity}`|Create a new record|
|PUT|`/api/{Entity}/{id}`|Update an existing record|
|DELETE|`/api/{Entity}/{id}`|Delete a record|

---

## Available Entities

The following resources expose CRUD operations.

### Batch Inventory

```
/api/BatchInventory
```

Stores product batch quantities within warehouses.

---

### Hospitals

```
/api/Hospital
```

Stores customer hospital information.

---

### Invoices

```
/api/Invoice
```

Stores invoices generated from sales orders.

---

### Manufacturers

```
/api/Manufacturer
```

Stores product manufacturer information.

---

### Product Batches

```
/api/ProductBatch
```

Stores manufacturing batches for products.

---

### Products

```
/api/Products
```

Stores product information.

---

### Product Movement

```
/api/ProductMovement
```

Tracks movement of inventory between locations.

---

### Quotations

```
/api/Quotation
```

Stores quotations supplied to hospitals.

---

### Quotation Items

```
/api/QuotationItem
```

Stores products included within quotations.

---

### Roles

```
/api/Roles
```

Stores application user roles.

---

### Sales Orders

```
/api/SalesOrder
```

Stores confirmed customer orders.

---

### Users

```
/api/User
```

Stores application user information.

---

### Warehouses

```
/api/Warehouse
```

Stores warehouse information.

---

# Models

---

## User

| Property | Type | Description |
|------------|---------|-------------------------------|
|Id|string|Unique user identifier|
|Email|string|User email address|
|Name|string|Display name|
|RoleId|string|Assigned role|
|Status|string|Current account status|

---

## Product

| Property | Type | Description |
|------------|---------|-------------------------------|
|Id|string|Unique product identifier|
|ManufacturerId|string|Manufacturer reference|
|ProductName|string|Product name|
|SerialNumber|string|Manufacturer serial number|
|NAPPI|string|NAPPI code|
|Category|string|Product category|
|DesiredShelfQuantity|decimal|Desired inventory quantity|
|QuantityOnHand|decimal|Current stock quantity|
|PurchasePrice|decimal|Purchase price|
|ExchangeRateAtPurch|decimal|Exchange rate at purchase|
|Currency|string|Currency code|

---

## Product Batch

| Property | Type |
|------------|---------|
|Id|string|
|ProductId|string|
|BatchCode|string|
|Barcode|string|
|ManufactureDate|DateOnly|
|ExpiryDate|DateOnly|

---

## Batch Inventory

| Property | Type |
|------------|---------|
|Id|string|
|BatchId|string|
|WarehouseId|string|
|Quantity|decimal|
|StorageLocation|string|

---

## Warehouse

| Property | Type |
|------------|---------|
|Id|string|
|Name|string|
|Location|string|

---

## Hospital

| Property | Type |
|------------|---------|
|Id|string|
|Name|string|
|Address|string|
|ContactPerson|string|
|ContactDetails|string|

---

## Manufacturer

| Property | Type |
|------------|---------|
|Id|string|
|Name|string|
|Country|string|
|ContactDetails|string|

---

## Sales Order

| Property | Type |
|------------|---------|
|Id|string|
|HospitalId|string|
|SalesRepId|string|
|OrderDate|DateOnly|
|Status|string|
|TotalAmount|decimal|

---

## Invoice

| Property | Type |
|------------|---------|
|Id|string|
|OrderId|string|
|Amount|decimal|
|PaymentStatus|string|
|InvoiceDate|DateOnly|

---

## Quotation

| Property | Type |
|------------|---------|
|Id|string|
|Hospital|string|
|DateCreated|DateOnly|
|Status|string|

---

## Quotation Item

| Property | Type |
|------------|---------|
|Id|string|
|QuotationId|string|
|ProductId|string|
|Quantity|int|
|QuotedPrice|decimal|

---

## Product Movement

| Property | Type |
|------------|---------|
|Id|string|
|BatchId|string|
|From|string|
|To|string|
|MovementDate|DateOnly|
|Status|string|

---

## Role

| Property | Type |
|------------|---------|
|Id|string|
|Name|string|

---

# Notes

- All identifiers are GUID strings unless otherwise specified.
- All requests and responses use JSON.
- Foreign key fields reference existing entities and are validated before creation or update.
- Standard REST response codes are used throughout the API.
- Firebase Authentication manages user passwords and access tokens.
- Firestore stores all application data except authentication credentials.