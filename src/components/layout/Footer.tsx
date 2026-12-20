import React from 'react';
import Link from 'next/link';
import { Mail, MapPin, Phone } from 'lucide-react';
import { BrandLogo } from './Navbar';

export function Footer() {
  return (
    <footer className="border-t bg-slate-950 text-slate-200">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="space-y-4">
            <div className="rounded-xl bg-white/95 p-2.5 w-fit">
              <BrandLogo />
            </div>
            <p className="text-sm leading-relaxed text-slate-400">
              Connecting verified blood donors with patients and hospitals across all 64
              districts of Bangladesh in real time.
            </p>
            <div className="flex items-center gap-3 pt-1">
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Follow us on X"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-800 bg-slate-900 text-slate-300 transition hover:border-primary hover:text-white"
              >
                {/* Modern X logo */}
                <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
            </div>
          </div>

          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-white">
              Quick Links
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li>
                <Link href="/" className="hover:text-white transition">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/donation-requests" className="hover:text-white transition">
                  Donation Requests
                </Link>
              </li>
              <li>
                <Link href="/search" className="hover:text-white transition">
                  Search Donors
                </Link>
              </li>
              <li>
                <Link href="/funding" className="hover:text-white transition">
                  Support & Funding
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-white">
              Donor Resources
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li>
                <Link href="/register" className="hover:text-white transition">
                  Become a Donor
                </Link>
              </li>
              <li>
                <Link href="/dashboard/create-donation-request" className="hover:text-white transition">
                  Request Blood
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-white transition">
                  Donor Dashboard
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-white transition">
                  Sign In
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-white">
              Emergency Desk
            </h3>
            <ul className="space-y-3 text-sm text-slate-400">
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-primary shrink-0" />
                <span>+880 1700-000999 (24/7 Helpline)</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-primary shrink-0" />
                <span>support@roktosetu.org</span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                <span>Dhanmondi 27, Dhaka 1209, Bangladesh</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-slate-800 pt-6 text-center text-xs text-slate-500">
          © 2026 RoktoSetu Blood Donation Network. Every drop saves a life.
        </div>
      </div>
    </footer>
  );
}
