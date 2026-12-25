# ShareCircle Backend

Express + MongoDB backend organized using the same separation-of-concerns style as `Nutrify-copy`.

## Architecture

```text
ShareCircle/
├── config/
│   └── db.js
├── controllers/
│   ├── userController.js
│   ├── itemController.js
│   └── requestController.js
├── middleware/
│   ├── AuthMiddleware.js
│   └── rateLimiter.js
├── models/
│   ├── userSchema.js
│   ├── itemSchema.js
│   └── borrowRequestSchema.js
├── routes/
│   ├── userRoutes.js
│   ├── itemRoutes.js
│   └── requestRoutes.js
├── app.js
├── server.js
├── index.js
├── .env.example
└── package.json
```

## Setup

1. Install Node.js and MongoDB.
2. Copy `.env.example` to `.env`.
3. Set `MONGO_URI`, `SECRET_KEY`, and `PORT` in `.env`.
4. Run `npm install`.
5. Run `npm run dev` (development) or `npm start`.

The server listens on port 3000 by default. `GET /health` checks whether the API process is responding.

## Authentication

For protected routes, send:

`Authorization: Bearer <token>`

Login returns `token`. Roles are `owner` and `borrower`. The role is assigned during registration and checked by route middleware. Never accept an owner/borrower ID from the request body for ownership decisions; the authenticated token is used.

## API routes

### Users
| Method | Route | Access |
|---|---|---|
| POST | `/register` | Public |
| POST | `/login` | Public |
| GET | `/profile` | Logged-in user |

### Items
| Method | Route | Access |
|---|---|---|
| GET | `/items` | Public; available items |
| GET | `/items/:id` | Public |
| GET | `/search/:name` | Public |
| POST | `/additem` | Owner |
| GET | `/myitems` | Owner |
| DELETE | `/deleteitem/:id` | Owner; own item only |
| GET | `/items/category/:category` | Public |

### Borrow requests
| Method | Route | Access |
|---|---|---|
| POST | `/request` | Borrower |
| GET | `/requests` | Owner; own received requests |
| PUT | `/approve/:id` | Owner; own pending request |
| PUT | `/reject/:id` | Owner; own pending request |
| GET | `/myrequests` | Borrower; own requests |
| DELETE | `/cancelrequest/:id` | Borrower; own pending request |

The request body for `POST /request` must contain:
```json
{
  "item": "ITEM_OBJECT_ID",
  "borrowDate": "2026-12-12T00:00:00.000Z",
  "returnDate": "2026-12-15T00:00:00.000Z"
}
```

### Returns and history
| Method | Route | Access |
|---|---|---|
| PUT | `/requestreturn/:id` | Borrower; extra lifecycle route |
| GET | `/returns` | Owner; returns requested for their items |
| PUT | `/return/:id` | Owner; confirm return of own item |
| GET | `/history` | Logged-in user; completed requests involving them |

## Borrowing lifecycle

`Pending → Approved → Return Requested → Completed`

A rejected request becomes `Rejected`; a borrower may cancel only a `Pending` request. Approval makes the item unavailable. Owner confirmation of a requested return marks the request completed and makes the item available again.

`/requestreturn/:id` is an additional endpoint needed to move a request into `Return Requested`, so `/returns` has records to display. It is not in the supplied route list but completes the return workflow.

## Notes

- Existing `Schemas/` models were moved to `models/` and their model references were made consistent (`User`, `Item`, `BorrowRequest`) so Mongoose populate works.
- `borrowDate` and `returnDate` were already required by the original borrow-request schema; the request endpoint now validates and saves both.
- The original route URLs are kept at the root (no `/api` prefix).
- Do not commit `.env`; use `.env.example` as a template.
