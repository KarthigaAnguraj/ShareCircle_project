# ShareCircle Frontend

React + Vite frontend built to work with the uploaded ShareCircle Express backend.

## Setup
1. Open this `ShareCircle-Frontend` folder in VS Code.
2. Run `npm install`.
3. Copy `.env.example` to `.env` (optional if backend runs at http://localhost:3000).
4. Run `npm run dev`.

## Backend connection
The frontend uses `VITE_API_URL` and the backend's root-level routes (no `/api` prefix).
Set `VITE_API_URL=http://localhost:3000` in `.env` if needed.

## Included
- Register and login with owner / borrower roles
- Browse available items, category filters and name search
- Owner: add item, view/delete own listings, approve/reject requests, confirm returns
- Borrower: send borrow requests, cancel pending requests, request item returns
- Completed borrowing history
- Responsive layout and shared global CSS

## Important
The backend requires an item image URL when adding an item. This frontend accepts an image URL (not file upload), matching the current backend model.
