# RoktoSetu — Blood Donation Application (Client)

## Project Purpose
RoktoSetu is a full-stack blood donation platform built for Bangladesh to connect voluntary blood donors, volunteers, and patients in urgent need across all 64 districts and upazilas.

## Live URL
- Client Live URL: *(Add deployed Vercel/production URL here)*
- Server API URL: *(Add deployed backend URL here)*

## Key Features
- **Public Landing Page:** Hero banner, featured capabilities, 24/7 emergency helpline & contact form, and responsive navigation.
- **Role-Based Dashboards (`Donor`, `Volunteer`, `Admin`):** Responsive sidebar-only dashboard layout with profile management, request CRUD, user management, and daily/weekly/monthly analytics charts.
- **Blood Donation Requests & Donor Search:** Public pending requests listing, private request details with pledge-to-donate modal, and district/upazila donor search with PDF export.
- **Stripe Test Developer Funding:** Authenticated Stripe-hosted Checkout redirect flow with server-verified payment confirmation and funding history table.
- **Gemini AI Blood Donation Chatbot:** Interactive assistant answering donor eligibility, preparation, process, and aftercare questions with medical disclaimer.

## Key NPM Packages Used
- `next`, `react`, `react-dom`, `typescript`
- `tailwindcss`, `shadcn`, `@base-ui/react`, `class-variance-authority`, `lucide-react`, `tw-animate-css`
- `better-auth`
- `recharts`, `framer-motion`, `jspdf`, `jspdf-autotable`, `sonner`

## Scripts
- `npm run dev` — start Next.js development server
- `npm run build` — compile and build production bundle (includes TypeScript checking)
- `npm run start` — run production build
- `npm run lint` — run ESLint (`eslint-config-next`)

## Environment
Copy `.env.example` to `.env.local` and set:

- `NEXT_PUBLIC_API_URL` — backend base URL, including `/api` (default: `http://localhost:5000/api`)
- `NEXT_PUBLIC_BETTER_AUTH_URL` — BetterAuth server origin (default: `http://localhost:5000`)
- `NEXT_PUBLIC_IMGBB_API_KEY` — ImgBB API key used for avatar uploads

The client origin must also be included in the backend `CLIENT_URLS` allowlist so cookie-backed auth works. `next.config.ts` allows ImgBB-hosted avatar images (`i.ibb.co`, `i.imgbb.com`, `**.imgbb.com`) and configures `@tailwindcss/turbopack`.

## Auth Phase
- `/register` and `/login` call the backend auth API directly (`/api/auth/register` and `/api/auth/login`) and show inline errors.
- Registration loads district/upazila options from the backend geo endpoints (`/api/geo/districts`, `/api/geo/upazilas`) and uploads avatars to ImgBB with client-side type/size validation.
- `AuthProvider` (`src/providers/AuthProvider.tsx`) hydrates from `/api/auth/me`, stores the access JWT in `localStorage` (`bd_blood_jwt`), exposes role/status state, and clears invalid sessions.
- Dashboard routes are protected by the sidebar-only dashboard layout (`src/app/dashboard/layout.tsx`) and `PrivateRoute` (`src/components/auth/PrivateRoute.tsx`). Unauthenticated users go to `/login?next=<path>` only after hydration.
- Blocked users see a clear notice and cannot access protected dashboard content or edit profiles.
- Email verification, password reset, and social login are intentionally out of scope.
