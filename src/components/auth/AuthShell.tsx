'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, Droplets, HeartHandshake, Home, ShieldCheck } from 'lucide-react';
import { BrandLogo } from '@/components/layout/Navbar';
import { buttonVariants } from '@/components/ui/button';

const HIGHLIGHTS = [
  { icon: Droplets, label: '8 blood groups' },
  { icon: ShieldCheck, label: 'Verified donors' },
  { icon: HeartHandshake, label: '64 districts' },
];

export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <main className="min-h-screen bg-[linear-gradient(180deg,color-mix(in_oklab,var(--primary)_6%,var(--background))_0%,var(--background)_35%,color-mix(in_oklab,var(--muted)_60%,var(--background))_100%)]">
      <div className="mx-auto flex min-h-screen w-full max-w-[1600px] flex-col lg:flex-row">
        <aside className="relative min-h-[220px] w-full overflow-hidden bg-slate-950 sm:min-h-[280px] lg:min-h-screen lg:w-[46%]">
          <Image
            src="/blood-donation-side.svg"
            alt="Blood donation illustration"
            fill
            priority
            unoptimized
            sizes="(min-width: 1024px) 46vw, 100vw"
            className="object-cover opacity-90"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-rose-950/45 to-slate-950/20 lg:bg-gradient-to-r lg:from-slate-950/35 lg:via-rose-950/35 lg:to-slate-950/70" />
          <div className="absolute -left-16 top-20 h-56 w-56 rounded-full bg-primary/25 blur-3xl" />

          <div className="relative z-10 flex h-full flex-col justify-between gap-6 p-5 sm:p-8 lg:p-12">
            <Link
              href="/"
              className={buttonVariants({
                variant: 'secondary',
                size: 'sm',
                className: 'w-fit gap-2 rounded-full bg-background/90 text-foreground shadow-sm hover:bg-background',
              })}
            >
              <ArrowLeft className="h-4 w-4" />
              Back to home
            </Link>

            <div className="max-w-md space-y-5 text-white">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-[11px] font-semibold tracking-[0.18em] uppercase backdrop-blur">
                <Droplets className="h-3.5 w-3.5 text-rose-200" />
                RoktoSetu Network
              </span>
              <div className="space-y-3">
                <h2 className="text-2xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
                  One donation can save up to three lives.
                </h2>
                <p className="hidden max-w-sm text-sm leading-relaxed text-slate-200/90 sm:block lg:text-base">
                  Join a trusted community connecting donors, volunteers, and patients across Bangladesh.
                </p>
              </div>
              <div className="hidden flex-wrap gap-2 pt-1 sm:flex">
                {HIGHLIGHTS.map(({ icon: Icon, label }) => (
                  <span
                    key={label}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-medium text-white/95 backdrop-blur"
                  >
                    <Icon className="h-3.5 w-3.5 text-rose-200" />
                    {label}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </aside>

        <section className="relative flex flex-1 flex-col">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(500px_260px_at_80%_10%,rgba(244,63,94,0.10),transparent_65%)]" />
          <header className="relative flex items-center justify-between gap-4 px-5 py-5 sm:px-8 lg:justify-end">
            <div className="lg:hidden">
              <BrandLogo />
            </div>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full border bg-card/70 px-3 py-1.5 text-sm font-medium text-muted-foreground shadow-sm transition hover:text-primary"
            >
              <Home className="h-4 w-4" />
              Home
            </Link>
          </header>

          <div className="relative flex flex-1 items-center justify-center px-4 pb-12 sm:px-8">
            <div className="w-full max-w-2xl">{children}</div>
          </div>
        </section>
      </div>
    </main>
  );
}

