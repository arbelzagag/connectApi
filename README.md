# Items & Categories API — Setup & Run Guide

A small REST API Node.js + Express + SQLite.

---

Prerequisites

- Node.js **18+** and npm
- Using Postman in VS Code

---
Install dependencies

```bash
# install runtime deps
npm install

#install hot reload in development
npm install --save-dev nodemon
```
---
Environment variables

Add the .env file that was sent to you by email to the project root.

> Ensure your middleware expects headers named `x-api-key` and `x-api-password`
> if you enabled API key/password protection.

---
Initialize the database

This will create tables (`categories`, `items`, `items_volumes`) and seed sample data.

```bash
npm 
npm run db:init
```

---
Run the server

```bash
npm run dev
# or
npx nodemon start
```

The API will be available at **http://localhost:8000** (or the `PORT` you set).

---

## Test with Postman

> **First-time setup:** add **both** headers (API key + password) once and **save** the request or set them at the **collection** level so they’ll be reused automatically.

Required headers (if auth is enabled):

```
Content-Type: application/json
x-api-key: dev-secret-key
x-api-password: dev-secret-pass
```

### Add a Category
- **POST** `http://localhost:8000/api/category`
- **Body (JSON)**:
```json
{ "name": "Crossfit10" }
```

### Create or Update an Item
- **POST** (create) `http://localhost:8000/api/items`
- **PUT**  (update)  `http://localhost:8000/api/items/:id`
- **Body (JSON)**:
```json template:
{
  "name": "Crossfit10",
  "categoryId": 2,
  "volumes": [
    { "value": 6,  "price": 180 },
    { "value": 12, "price": 400 }
  ]
}
```

### Search Items
- **GET** `http://localhost:8000/api/items/search?q=Membership`

### Quick GET checks
- **GET** `http://localhost:8000/api/items`
- **GET** `http://localhost:8000/api/items/1`
- **GET** `http://localhost:8000/api/category/1`

---
### Delete
- **DELETE** `http://localhost:8000/api/items/:id`


