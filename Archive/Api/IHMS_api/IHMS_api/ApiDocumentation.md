# Infinitas Health Api Documentation

# Authentication

The API uses **Bearer Tokens** for authentication.

- Tokens expire after **1 hour**.
- Expired Tokens will send a **token_exprired** error responce.
- Once a token expires, call the refresh endpoint.

## Authorization

All endpoints **except** `/api/Auth/login`, `/api/Auth/register` and `/api/Auth/refresh` require authentication.

Include the following header with every authenticated request:

```http
Authorization: Bearer {token}
```

The token is returned by the **Login** endpoint.

---

# Endpoints

## Login

**POST** `/api/Auth/login`

### Request Body

```json
{
  "email": "user@example.com",
  "password": "your_password"
}
```

### Response

```json
{ 
  "idToken": "...",
  "refreshToken": "...",
  "expiresIn": "3600",
  "localId": "abc123"
}
```

---

## Refresh

**POST** `/api/Auth/refresh`

### Request Body

```json
{
  "refreshToken": "refreshToken"  
}
```

### Response

```json
{
  "success": true,
  "token": {
    "idToken": "",
    "refreshToken": "",
    "expiresIn": "3600",
    "localId": ""
  },
  "error": ""
}
```

---

## Register

**POST** `/api/Auth/register`

### Request Body

```json
{
  "email": "",
  "password": "",
  "name": "",
  "roleId": "",
  "status": ""
}
```
- Saves user information into users table (Except Password)
- Role Id defaults to Standard if empty
- Status defaults to inactive if empty

### Response

```json
{
  "uid": "user_id",
  "email": "user@example.com"
}
```

---

## Current User

**GET** `/api/Auth/me`

> Requires authentication.

### Headers

```http
Authorization: Bearer {token}
```

### Response

```json
{
  "uid": "user_id",
  "email": "user@example.com",
  "name": "John Doe",
  "role": "standard",
  "status": "Active"
}
```
