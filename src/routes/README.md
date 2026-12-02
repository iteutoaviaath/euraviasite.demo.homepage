# Routes

TanStack Start uses **file-based routing**: every `.tsx` file in this directory
defines a URL. `routeTree.gen.ts` is auto-generated — don't edit it by hand.

## Κανόνας του project

Τα αρχεία εδώ είναι **μόνο "δείκτες"**: συνδέουν ένα URL με μια σελίδα από το
`src/pages/` και ορίζουν τα `<head>` meta. Δεν γράφουμε UI ή κείμενα εδώ.

```tsx
// routes/about.tsx
import { createFileRoute } from "@tanstack/react-router";
import { AboutPage } from "@/pages/AboutPage/AboutPage";

export const Route = createFileRoute("/about")({ component: AboutPage });
```

Μη βάζεις components μέσα στο `routes/` — κάθε αρχείο εδώ γίνεται σελίδα/URL.

## Conventions

| File | URL |
| --- | --- |
| `index.tsx` | `/` |
| `about.tsx` | `/about` |
| `users/index.tsx` | `/users` |
| `users/$id.tsx` | `/users/:id` (dynamic — bare `$`, no curly braces) |
| `posts/{-$category}.tsx` | `/posts/:category?` (optional segment) |
| `files/$.tsx` | `/files/*` (splat — read via `_splat` param, never `*`) |
| `_layout.tsx` | layout route (renders children via `<Outlet />`) |
| `__root.tsx` | app shell — wraps every page; preserve `<Outlet />` |
