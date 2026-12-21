import React from 'react';
import Link from 'next/link';
import { Heart, Mail, MapPin, Phone } from 'lucide-react';
import { BrandLogo } from './Navbar';

export function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-slate-800 bg-slate-950 text-slate-200">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(600px_300px_at_10%_0%,rgba(244,63,94,0.18),transparent_60%),radial-gradient(500px_260px_at_90%_10%,rgba(56,189,248,0.12),transparent_60%)]" />
      <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-5">
            <BrandLogo light />
            <p className="max-w-sm text-sm leading-relaxed text-slate-400">
              Connecting verified blood donors with patients and hospitals across all 64
              districts of Bangladesh in real time.
            </p>
            <div className="flex items-center gap-3 pt-1">
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Follow us on X"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-800 bg-slate-900/80 text-slate-300 transition hover:-translate-y-0.5 hover:border-primary/60 hover:bg-primary/10 hover:text-white"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
            </div>
          </div>

          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-[0.18em] text-white">
              Quick Links
            </h3>
            <ul className="space-y-3 text-sm text-slate-400">
              {[
                { href: '/', label: 'Home' },
                { href: '/donation-requests', label: 'Donation Requests' },
                { href: '/search', label: 'Search Donors' },
                { href: '/funding', label: 'Support & Funding' },
              ].map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="transition hover:text-white hover:translate-x-0.5 inline-block">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-[0.18em] text-white">
              Donor Resources
            </h3>
            <ul className="space-y-3 text-sm text-slate-400">
              {[
                { href: '/register', label: 'Become a Donor' },
                { href: '/dashboard/create-donation-request', label: 'Request Blood' },
                { href: '/dashboard', label: 'Donor Dashboard' },
                { href: '/login', label: 'Sign In' },
              ].map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="transition hover:text-white hover:translate-x-0.5 inline-block">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-[0.18em] text-white">
              Emergency Desk
            </h3>
            <ul className="space-y-3.5 text-sm text-slate-400">
              <li className="flex items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary ring-1 ring-primary/20">
                  <Phone className="h-4 w-4" />
                </span>
                <span>+880 1700-000999 <span className="text-slate-500">(24/7)</span></span>
              </li>
              <li className="flex items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary ring-1 ring-primary/20">
                  <Mail className="h-4 w-4" />
                </span>
                <span>support@roktosetu.org</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary ring-1 ring-primary/20">
                  <MapPin className="h-4 w-4" />
                </span>
                <span>Dhanmondi 27, Dhaka 1209, Bangladesh</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-slate-800/80 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>&copy; 2026 RoktoSetu Blood Donation Network. Every drop saves a life.</p>
          <p className="inline-flex items-center gap-1.5 text-slate-400">
            Made with <Heart className="h-3.5 w-3.5 fill-primary text-primary" /> for Bangladesh
          </p>
        </div>
      </div>
    </footer>
  );
}
