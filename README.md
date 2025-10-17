## Firebase Todo (Next.js App Router)

Frontend is fully built. You only need to wire Firebase logic inside API routes under `src/app/api/todos/*`.

### Prerequisites

- Node.js 18+

### Install and run

```bash
# 1) Install deps
npm install

# 2) Start dev server
npm run dev

# 3) Open app
# Visit http://localhost:3000
```

### Where to add Firebase

- `src/app/api/todos/route.ts`
  - `GET` should read all todos for the current user.
  - `POST` should create a todo with fields: `id`, `title`, `completed`, `createdAt`, `updatedAt`.
  - `DELETE` (collection) should delete multiple todos by `ids` array.
- `src/app/api/todos/[id]/route.ts`
  - `PATCH` should update `title` and/or `completed` by id and return the updated todo.
  - `DELETE` (item) should remove a single todo by id.

All endpoints currently return 501 for writes and an empty array for list. The UI is optimistic and calls these endpoints via `src/lib/todoApi.ts`.

### Types

See `src/lib/types.ts`.

```ts
export type Todo = {
  id: string;
  title: string;
  completed: boolean;
  createdAt: string; // ISO
  updatedAt: string; // ISO
};
```

### Suggested Firebase wiring (Firestore)

1. Install Firebase packages

```bash
npm install firebase
```

2. Create config `src/lib/firebase.ts`

```ts
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY!,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN!,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID!,
};

export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
```

3. Implement handlers

- In `GET` (collection):
  - Query collection (e.g., `collection(db, "todos")`), map docs to `Todo`.
- In `POST` (collection):
  - `addDoc` with `title`, `completed: false`, `createdAt/updatedAt: new Date().toISOString()`.
  - Return full `Todo` including `id`.
- In `PATCH` (item):
  - `updateDoc` with provided fields and `updatedAt`.
  - Return updated `Todo`.
- In `DELETE` (item/collection):
  - `deleteDoc` per id, or batched deletes for bulk.

4. Environment variables
   Create `.env.local`:

```ini
NEXT_PUBLIC_FIREBASE_API_KEY=...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=...
NEXT_PUBLIC_FIREBASE_PROJECT_ID=...
```

### API shapes used by the UI

- `GET /api/todos` -> `Todo[]`
- `POST /api/todos` body `{ title: string }` -> `Todo`
- `PATCH /api/todos/:id` body `{ title?: string; completed?: boolean }` -> `Todo`
- `DELETE /api/todos/:id` -> `{ id: string }`
- `DELETE /api/todos` body `{ ids: string[] }` -> `{ ids: string[] }`

### Commands explained

- `npm install`: installs dependencies listed in `package.json`.
- `npm run dev`: starts Next.js in development on port 3000.
- `npm run build`: builds for production.
- `npm start`: runs the built app.

### Notes

- The UI is optimistic: it updates immediately and rolls back on API errors.
- Keep the returned shapes exactly as above to avoid extra UI changes.
