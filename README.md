<div align="center">

# 🩸 RoktoSetu — Blood Donation Application (Client)

**A modern, responsive Next.js web application connecting voluntary blood donors, volunteers, and patients in urgent need across Bangladesh.**

[![Next.js](https://img.shields.io/badge/Next.js-App_Router-000000?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-Frontend-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-Styling-06B6D4?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Vercel](https://img.shields.io/badge/Vercel-Deployed-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://vercel.com/)

[**Live Client**](https://blooddonationclient-phi.vercel.app/) • [**Live Server API**](https://blooddonation-server-three.vercel.app/) • [**Server Repo**](https://github.com/rayhan612007/Blooddonation_server)

</div>

---

## 📖 Purpose

**RoktoSetu Client** is the frontend web application for the **RoktoSetu** blood donation platform. Built with **Next.js**, **React**, **TypeScript**, and **Tailwind CSS**, it enables donors, volunteers, and administrators to discover blood donation requests, search eligible donors by district and upazila across Bangladesh, manage role-based dashboards, fund the platform via Stripe, and chat with a Gemini AI assistant.

## 🌐 Live Deployments

| Service | URL |
| :--- | :--- |
| **Client Application** | [https://blooddonationclient-phi.vercel.app/](https://blooddonationclient-phi.vercel.app/) |
| **Server API** | [https://blooddonation-server-three.vercel.app/](https://blooddonation-server-three.vercel.app/) |
| **Client Repository** | [https://github.com/rayhan612007/Blooddonation_client](https://github.com/rayhan612007/Blooddonation_client) |
| **Server Repository** | [https://github.com/rayhan612007/Blooddonation_server](https://github.com/rayhan612007/Blooddonation_server) |

## ✨ Key Features

- **Public Landing Page:** Hero banner, featured capabilities, 24/7 emergency helpline & contact form, and responsive navigation.
- **Role-Based Dashboards (`Donor`, `Volunteer`, `Admin`):** Responsive sidebar-only dashboard layout featuring profile management, donation request CRUD, user management, and daily/weekly/monthly analytics charts.
- **Blood Donation Requests & Donor Search:** Public pending requests listing, private request details with a pledge-to-donate modal, and district/upazila donor search with PDF export.
- **Stripe Test Developer Funding:** Authenticated Stripe-hosted Checkout redirect flow with server-verified payment confirmation and a funding history table.
- **Gemini AI Blood Donation Chatbot:** Interactive assistant answering donor eligibility, preparation, process, and aftercare questions with a medical disclaimer.
- **Secure Authentication & Route Protection:** Backend-connected auth with ImgBB avatar uploads, JWT session hydration, and strict role/status route guards.

## 🛠️ Tech Stack & npm Packages

| Category | Packages |
| :--- | :--- |
| **Core Framework** | `next`, `react`, `react-dom`, `typescript` |
| **Styling & UI** | `tailwindcss`, `@tailwindcss/turbopack`, `shadcn`, `@base-ui/react`, `class-variance-authority`, `lucide-react`, `tw-animate-css` |
| **Data Viz & Motion** | `recharts`, `framer-motion` |
| **PDF Export & Toasts** | `jspdf`, `jspdf-autotable`, `sonner` |
| **Linting & Quality** | `eslint-config-next` |

## 🚀 Getting Started

### 1. Clone & Install

```bash
git clone [https://github.com/rayhan612007/Blooddonation_client.git](https://github.com/rayhan612007/Blooddonation_client.git)
cd Blooddonation_client
npm install
