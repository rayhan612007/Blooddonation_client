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
    <main className="min-h-screen bg-muted/30">
      <div className="mx-auto flex min-h-screen w-full max-w-[1600px] flex-col lg:flex-row">
        <aside className="relative h-64 w-full overflow-hidden bg-primary lg:h-auto lg:w-[46%]">
          <Image
            src="/blood-donation-side.svg"
            alt="Blood donation illustration"
            fill
            priority
            unoptimized
            sizes="(min-width: 1024px) 46vw, 100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-primary/90 via-primary/40 to-transparent lg:bg-gradient-to-r" />

          <div className="relative z-10 flex h-full flex-col justify-between p-6 lg:p-10">
            <Link
              href="/"
              className={buttonVariants({
                variant: 'secondary',
                size: 'sm',
                className: 'w-fit gap-2 bg-background/90 text-foreground hover:bg-background',
              })}
            >
              <ArrowLeft className="h-4 w-4" />
              Back to home
            </Link>

            <div className="max-w-md space-y-3 text-primary-foreground">
              <span className="inline-flex items-center gap-2 rounded-full border border-primary-foreground/30 bg-primary-foreground/10 px-3 py-1 text-xs font-semibold tracking-wide uppercase backdrop-blur">
                <Droplets className="h-3.5 w-3.5" />
                RoktoSetu
              </span>
              <h2 className="text-3xl font-bold leading-tight sm:text-4xl lg:text-5xl">
                One donation can save up to three lives.
              </h2>
              <p className="text-sm leading-relaxed text-primary-foreground/85 lg:text-base">
                Connect with verified donors and urgent requests across Bangladesh.
              </p>
              <div className="flex flex-wrap gap-2 pt-2">
                {HIGHLIGHTS.map(({ icon: Icon, label }) => (
                  <span
                    key={label}
                    className="inline-flex items-center gap-1.5 rounded-full border border-primary-foreground/25 bg-primary-foreground/10 px-3 py-1.5 text-xs font-medium backdrop-blur"
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {label}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </aside>

        <section className="flex flex-1 flex-col">
          <header className="flex items-center justify-between gap-4 px-5 py-5 sm:px-8 lg:justify-end">
            <div className="lg:hidden">
              <BrandLogo />
            </div>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-sm font-medium text-muted-foreground transition hover:text-primary"
            >
              <Home className="h-4 w-4" />
              Home
            </Link>
          </header>

          <div className="flex flex-1 items-center justify-center px-4 pb-12 sm:px-8">
            <div className="w-full max-w-2xl">{children}</div>
          </div>
        </section>
      </div>
    </main>
  );
}
