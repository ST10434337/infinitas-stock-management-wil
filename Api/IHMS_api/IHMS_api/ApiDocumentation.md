# Infinitas Health Api Documentation

# Authentication

The API uses **Bearer Tokens** for authentication.

- Tokens expire after **1 hour**.
- Tokens are **not automatically refreshed**.
- Once a token expires, the user must log in again to obtain a new token.

## Authorization

All endpoints **except** `/api/Auth/login` and `/api/Auth/register` require authentication.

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
  "token": "your_jwt_token"
}
```

---

## Register

**POST** `/api/Auth/register`

### Request Body

```json
{
  "email": "user@example.com",
  "password": "your_password",
  "name": "John Doe"
}
```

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
  "userId": "user_id",
  "email": "user@example.com",
  "name": "John Doe",
  "emailVerified": true
}
```