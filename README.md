# RoktoSetu â€” Blood Donation Application (Client)

## Project Purpose
RoktoSetu is a full-stack blood donation platform built for Bangladesh to connect voluntary blood donors, volunteers, and patients in urgent need across all 64 districts and upazilas.

## Live URL
- Client Live URL: https://blooddonationclient-phi.vercel.app/
- Server API URL: https://blooddonation-server-three.vercel.app/

## Key Features
- **Public Landing Page:** Hero banner, featured capabilities, 24/7 emergency helpline & contact form, and responsive navigation.
- **Role-Based Dashboards (`Donor`, `Volunteer`, `Admin`):** Responsive sidebar-only dashboard layout with profile management, request CRUD, user management, and daily/weekly/monthly analytics charts.
- **Blood Donation Requests & Donor Search:** Public pending requests listing, private request details with pledge-to-donate modal, and district/upazila donor search with PDF export.
- **Stripe Test Developer Funding:** Authenticated Stripe-hosted Checkout redirect flow with server-verified payment confirmation and funding history table.
- **Gemini AI Blood Donation Chatbot:** Interactive assistant answering donor eligibility, preparation, process, and aftercare questions with medical disclaimer.

## Key NPM Packages Used
- `next`, `react`, `react-dom`, `typescript`
- `tailwindcss`, `shadcn`, `@base-ui/react`, `class-variance-authority`, `lucide-react`, `tw-animate-css`
- `recharts`, `framer-motion`, `jspdf`, `jspdf-autotable`, `sonner`

## Scripts
- `npm run dev` â€” start Next.js development server
- `npm run build` â€” compile and build production bundle (includes TypeScript checking)
- `npm run start` â€” run production build
- `npm run lint` â€” run ESLint (`eslint-config-next`)

## Environment
Copy `.env.example` to `.env.local` and set:

- `NEXT_PUBLIC_API_URL` â€” backend base URL, including `/api` (default: `http://localhost:5000/api`)
- `NEXT_PUBLIC_BETTER_AUTH_URL` â€” Next.js auth server base URL (default: `http://localhost:3000`)
- `NEXT_PUBLIC_IMGBB_API_KEY` â€” ImgBB API key used for avatar uploads
- `MONGODB_URI`, `MONGODB_DB_NAME`, `BETTER_AUTH_SECRET`, and `BETTER_AUTH_URL` â€” private values used by the Next.js server-side Better Auth route. Configure the same MongoDB database for Express.

The client origin must also be included in the backend `CLIENT_URLS` allowlist. Keep MongoDB credentials and `BETTER_AUTH_SECRET` out of `NEXT_PUBLIC_*` variables. `next.config.ts` allows ImgBB-hosted avatar images (`i.ibb.co`, `i.imgbb.com`, `**.imgbb.com`) and configures `@tailwindcss/turbopack`.

## Auth Phase
- `/register` and `/login` use Better Auth email/password endpoints served by the Next.js `/api/auth` route.
- Registration loads district/upazila options from the backend geo endpoints (`/api/geo/districts`, `/api/geo/upazilas`) and uploads avatars to ImgBB with client-side type/size validation.
- `AuthProvider` (`src/providers/AuthProvider.tsx`) hydrates Better Auth sessions and requests JWT-plugin bearer tokens for Express API calls. Express verifies them through Better Auth's JWKS endpoint; roles/status are read from MongoDB on the server.
- Dashboard routes are protected by the sidebar-only dashboard layout (`src/app/dashboard/layout.tsx`) and `PrivateRoute` (`src/components/auth/PrivateRoute.tsx`). Unauthenticated users go to `/login?next=<path>` only after hydration.
- Blocked users see a clear notice and cannot access protected dashboard content or edit profiles.
- Email verification, password reset, and social login are intentionally out of scope.



