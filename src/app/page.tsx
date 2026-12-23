'use client';

import React, { useState } from 'react';
import Link from 'next/link';

import {
  Activity,
  ArrowRight,
  CheckCircle2,
  Clock,
  Droplets,
  HandHeart,
  HeartHandshake,
  HeartPulse,
  MapPin,
  PhoneCall,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  UserPlus,
} from 'lucide-react';
import { toast } from 'sonner';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

const FEATURE_CARDS = [
  {
    icon: ShieldCheck,
    title: 'Verified Donor Network',
    description:
      'Trusted donor profiles with blood group and local location details so responders can act with confidence.',
  },
  {
    icon: Clock,
    title: 'Real-Time Request Tracking',
    description:
      'Follow every request from pending to in-progress to done, keeping families and volunteers aligned.',
  },
  {
    icon: MapPin,
    title: 'Nationwide Local Matching',
    description:
      'Search by district and upazila across Bangladesh to connect the right donor at the right moment.',
  },
  {
    icon: HeartHandshake,
    title: 'Community-Powered Support',
    description:
      'Fund lifesaving coordination and outreach through a transparent, secure contribution experience.',
  },
];

const STATS = [
  { value: '8', label: 'Blood groups', note: 'Full ABO & Rh coverage' },
  { value: '64', label: 'Districts', note: 'Local search across Bangladesh' },
  { value: '24/7', label: 'Coordination', note: 'Built for urgent moments' },
];

const DONATION_FACTS = [
  { icon: Clock, title: 'A few minutes to give', text: 'A whole blood donation usually takes around 8-10 minutes, plus a short rest.' },
  { icon: HeartPulse, title: 'One gift, many lives', text: 'A single donation can help patients in surgery, accidents, childbirth, and cancer care.' },
  { icon: ShieldCheck, title: 'Safe and guided', text: 'Healthy adults can donate periodically with proper screening and recovery time.' },
];

const IMPACT_STEPS = [
  {
    icon: UserPlus,
    step: '01',
    title: 'Join the network',
    text: 'Create a donor profile with your blood group and location so help can find you fast.',
  },
  {
    icon: Search,
    step: '02',
    title: 'Match in real time',
    text: 'Patients and volunteers search by district and upazila to reach the right donor nearby.',
  },
  {
    icon: HandHeart,
    step: '03',
    title: 'Save a life together',
    text: 'Confirm donation, track request status, and turn urgent moments into hopeful outcomes.',
  },
];

export default function HomePage() {
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactMessage, setContactMessage] = useState('');

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName.trim() || !contactEmail.trim() || !contactMessage.trim()) {
      toast.error('Please fill in all fields');
      return;
    }
    toast.success('Thank you for reaching out! Our coordinator team will respond shortly.');
    setContactName('');
    setContactEmail('');
    setContactMessage('');
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="flex-1">
        <section className="relative overflow-hidden border-b">
          <div className="absolute inset-0 bg-[radial-gradient(900px_500px_at_15%_10%,color-mix(in_oklab,var(--primary)_18%,transparent),transparent_60%),radial-gradient(700px_420px_at_85%_15%,rgba(56,189,248,0.12),transparent_60%),linear-gradient(180deg,color-mix(in_oklab,var(--primary)_8%,var(--background)),var(--background)_45%,var(--background))]" />
          <div className="absolute -left-24 top-24 h-72 w-72 rounded-full bg-primary/10 blur-3xl" />
          <div className="absolute right-0 top-0 h-80 w-80 rounded-full bg-sky-300/20 blur-3xl dark:bg-sky-500/10" />
          <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
            <div className="grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-14">
              <div data-aos="fade-up" className="space-y-7">
                <span className="section-kicker w-fit">
                  <Activity className="h-3.5 w-3.5" />
                  Bangladesh Blood Donation Platform
                </span>
                <div className="space-y-5">
                  <h1 className="max-w-3xl text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
                    Every drop matters.
                    <span className="block text-primary">Every second counts.</span>
                  </h1>
                  <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                    RoktoSetu connects donors, volunteers, and families across Bangladesh with a
                    fast, trusted way to find help when blood is needed most.
                  </p>
                </div>
                <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:flex-wrap sm:items-center">
                  <Link
                    href="/register"
                    className={buttonVariants({
                      size: 'lg',
                      className: 'h-12 w-full gap-2 rounded-full px-7 shadow-[0_14px_30px_rgba(225,29,72,0.24)] sm:w-auto',
                    })}
                  >
                    <UserPlus className="h-4 w-4" />
                    Join as a Donor
                  </Link>
                  <Link
                    href="/search"
                    className={buttonVariants({
                      size: 'lg',
                      variant: 'outline',
                      className: 'h-12 w-full gap-2 rounded-full bg-background/70 px-7 backdrop-blur hover:bg-background sm:w-auto',
                    })}
                  >
                    <Search className="h-4 w-4" />
                    Search Donors
                  </Link>
                </div>
                <div className="grid grid-cols-3 gap-2.5 pt-4 sm:gap-4">
                  {STATS.map((stat) => (
                    <div key={stat.label} data-aos="fade-up" data-aos-delay="150" className="rounded-2xl border border-border/70 bg-card/70 p-3 shadow-sm backdrop-blur sm:p-4">
                      <p className="text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">{stat.value}</p>
                      <p className="mt-1 text-xs font-semibold text-foreground sm:text-sm">{stat.label}</p>
                      <p className="mt-1 hidden text-xs text-muted-foreground sm:block">{stat.note}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div data-aos="zoom-in" data-aos-delay="100" className="relative">
                <div className="absolute -inset-4 rounded-[2rem] bg-gradient-to-br from-primary/15 via-transparent to-sky-300/20 blur-2xl" />
                <Card className="relative overflow-hidden rounded-[2rem] border-border/70 bg-card/85 shadow-[0_20px_60px_rgba(15,23,42,0.10)] backdrop-blur-xl">
                  <CardHeader className="space-y-4 border-b bg-gradient-to-r from-primary/10 to-background p-6 sm:p-7">
                    <div className="flex items-center justify-between gap-4">
                      <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                        <Sparkles className="h-3.5 w-3.5" />
                        Trusted response network
                      </span>
                      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-md">
                        <Droplets className="h-5 w-5" />
                      </div>
                    </div>
                    <div>
                      <CardTitle className="text-2xl font-bold tracking-tight sm:text-3xl">
                        Find help. Give hope.
                      </CardTitle>
                      <CardDescription className="mt-2 text-sm leading-relaxed sm:text-base">
                        A modern platform built for urgent blood needs, local donor discovery, and community action.
                      </CardDescription>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4 p-6 sm:p-7">
                    <div className="grid gap-3 sm:grid-cols-2">
                      {[
                        { icon: ShieldCheck, title: 'Verified profiles', text: 'Role-based access and safe coordination.' },
                        { icon: MapPin, title: 'Local matching', text: 'District and upazila level search.' },
                        { icon: Clock, title: 'Live status', text: 'Track requests from start to finish.' },
                        { icon: HeartHandshake, title: 'Community care', text: 'Support drives through funding.' },
                      ].map((item) => {
                        const Icon = item.icon;
                        return (
                          <div key={item.title} className="rounded-2xl border border-border/70 bg-background/60 p-4">
                            <div className="flex items-center gap-3">
                              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                                <Icon className="h-4 w-4" />
                              </div>
                              <p className="text-sm font-semibold text-foreground">{item.title}</p>
                            </div>
                            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{item.text}</p>
                          </div>
                        );
                      })}
                    </div>
                    <div className="flex flex-col gap-3 rounded-2xl bg-slate-950 p-5 text-white ring-1 ring-white/10 sm:flex-row sm:items-center sm:justify-between dark:bg-slate-900/90">
                      <div>
                        <p className="text-sm text-slate-300">Need blood urgently?</p>
                        <p className="mt-1 text-lg font-semibold">Browse active pending requests now</p>
                      </div>
                      <Link href="/donation-requests" className={buttonVariants({ variant: 'secondary', className: 'w-full shrink-0 gap-1.5 rounded-full sm:w-auto' })}>
                        View Requests <ArrowRight className="h-4 w-4" />
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </section>

        <section className="relative py-18 sm:py-24">
          <div className="absolute inset-x-0 top-0 -z-10 h-full bg-[linear-gradient(180deg,transparent,color-mix(in_oklab,var(--primary)_6%,transparent),transparent)]" />
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div data-aos="fade-up" className="mx-auto mb-14 max-w-2xl text-center">
              <span className="section-kicker mb-4">
                <Sparkles className="h-3.5 w-3.5" />
                Why RoktoSetu
              </span>
              <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                Designed for trust when it matters most
              </h2>
              <p className="mt-4 text-base leading-relaxed text-muted-foreground">
                A calm, clear experience for donors, volunteers, and families during urgent situations.
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
              {FEATURE_CARDS.map((feature, index) => {
                const Icon = feature.icon;
                return (
                  <div key={feature.title} data-aos="fade-up" data-aos-delay={String(index * 80)} className="flex">
                    <Card className="group relative flex w-full flex-col overflow-hidden rounded-3xl border-border/70 bg-card/85 shadow-[0_8px_30px_rgba(15,23,42,0.05)] backdrop-blur transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_45px_rgba(15,23,42,0.10)]">
                      <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-primary/70 via-rose-300 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                      <CardHeader className="space-y-4 p-6">
                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/10">
                          <Icon className="h-5 w-5" />
                        </div>
                        <CardTitle className="text-xl font-semibold leading-snug tracking-tight">
                          {feature.title}
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="px-6 pb-6 pt-0">
                        <p className="text-sm leading-relaxed text-muted-foreground">
                          {feature.description}
                        </p>
                      </CardContent>
                    </Card>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section className="border-y bg-muted/30 py-18 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid items-center gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:gap-14">
              <div data-aos="fade-right" className="space-y-5">
                <span className="section-kicker">
                  <HeartPulse className="h-3.5 w-3.5" />
                  Why Donate Blood
                </span>
                <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                  A small act of kindness, a lifetime of impact
                </h2>
                <p className="max-w-xl text-base leading-relaxed text-muted-foreground">
                  Blood cannot be manufactured. It comes only from generous people. Your donation can be the reason a mother, a child, or an accident victim gets a second chance.
                </p>
                <div className="rounded-3xl border border-primary/15 bg-primary/5 p-5">
                  <p className="text-sm font-semibold text-foreground">Did you know?</p>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    Regular donors help keep a ready supply for emergencies. When you join RoktoSetu, you become part of a trusted local network that can respond when every minute matters.
                  </p>
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1">
                {DONATION_FACTS.map((fact, index) => {
                  const Icon = fact.icon;
                  return (
                    <div key={fact.title} data-aos="fade-up" data-aos-delay={String(index * 80)}>
                      <Card className="rounded-3xl border-border/70 bg-card/85 shadow-sm backdrop-blur">
                        <CardContent className="flex items-start gap-4 p-5 sm:p-6">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/10">
                            <Icon className="h-5 w-5" />
                          </div>
                          <div>
                            <p className="text-base font-semibold text-foreground">{fact.title}</p>
                            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{fact.text}</p>
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        <section className="relative overflow-hidden py-18 sm:py-24">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(700px_320px_at_50%_0%,color-mix(in_oklab,var(--primary)_10%,transparent),transparent_65%)]" />
          <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-end">
              <div data-aos="fade-up" className="max-w-2xl">
                <span className="section-kicker mb-4">
                  <HandHeart className="h-3.5 w-3.5" />
                  How RoktoSetu Works
                </span>
                <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                  Simple steps. Real human impact.
                </h2>
                <p className="mt-4 text-base leading-relaxed text-muted-foreground">
                  Built to remove friction in emergencies—so the right donor and the right patient can connect with confidence.
                </p>
              </div>
              <div data-aos="fade-up" data-aos-delay="80" className="grid grid-cols-3 gap-3">
                {[
                  { value: '3', label: 'Simple steps' },
                  { value: '1', label: 'Shared mission' },
                  { value: '∞', label: 'Lives touched' },
                ].map((item) => (
                  <div key={item.label} className="rounded-2xl border border-border/70 bg-card/70 p-4 text-center shadow-sm backdrop-blur">
                    <p className="text-2xl font-extrabold tracking-tight text-primary">{item.value}</p>
                    <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">{item.label}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-10 grid gap-5 lg:grid-cols-3">
              {IMPACT_STEPS.map((item, index) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} data-aos="fade-up" data-aos-delay={String(index * 90)} className="relative">
                    <Card className="group h-full overflow-hidden rounded-3xl border-border/70 bg-card/85 shadow-[0_10px_35px_rgba(15,23,42,0.06)] backdrop-blur transition duration-300 hover:-translate-y-1 hover:shadow-[0_20px_45px_rgba(15,23,42,0.10)]">
                      <div className="absolute right-4 top-4 text-4xl font-black tracking-tight text-primary/10">{item.step}</div>
                      <CardContent className="p-6 sm:p-7">
                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/10">
                          <Icon className="h-5 w-5" />
                        </div>
                        <p className="mt-5 text-xl font-semibold tracking-tight text-foreground">{item.title}</p>
                        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.text}</p>
                        <div className="mt-5 inline-flex items-center gap-2 text-xs font-semibold text-primary">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Built for urgent, real-world use
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                );
              })}
            </div>

            <div data-aos="fade-up" className="mt-10 flex flex-col items-start justify-between gap-4 rounded-3xl border border-primary/15 bg-gradient-to-r from-primary/10 via-background to-background p-6 sm:flex-row sm:items-center sm:p-7">
              <div>
                <p className="text-lg font-semibold tracking-tight text-foreground">Ready to be someone&apos;s hero today?</p>
                <p className="mt-1 text-sm text-muted-foreground">Join as a donor or find a match in minutes.</p>
              </div>
              <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
                <Link href="/register" className={buttonVariants({ className: 'w-full rounded-full px-6 sm:w-auto' })}>Become a Donor</Link>
                <Link href="/search" className={buttonVariants({ variant: 'outline', className: 'w-full rounded-full px-6 sm:w-auto' })}>Find Donors</Link>
              </div>
            </div>
          </div>
        </section>

        <section id="contact" className="relative overflow-hidden border-t bg-muted/20 py-18 sm:py-24">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(500px_260px_at_0%_20%,color-mix(in_oklab,var(--primary)_10%,transparent),transparent_65%),radial-gradient(500px_260px_at_100%_80%,rgba(56,189,248,0.08),transparent_65%)]" />
          <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid items-start gap-10 lg:grid-cols-5">
              <div data-aos="fade-right" className="space-y-6 lg:col-span-2">
                <div>
                  <span className="section-kicker mb-4">
                    <HeartHandshake className="h-3.5 w-3.5" />
                    We&apos;re here to help
                  </span>
                  <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                    Contact our coordination team
                  </h2>
                  <p className="mt-4 leading-relaxed text-muted-foreground">
                    Questions about donations, urgent requests, or volunteering? Send a message and we&apos;ll get back to you.
                  </p>
                </div>
                <Card className="overflow-hidden rounded-3xl border-primary/15 bg-card/85 shadow-sm backdrop-blur">
                  <CardContent className="flex items-center gap-4 p-6">
                    <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-[0_10px_25px_rgba(225,29,72,0.25)]">
                      <PhoneCall className="h-6 w-6" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                        24/7 Emergency Helpline
                      </p>
                      <p className="mt-1 text-xl font-bold tracking-tight text-foreground">
                        +880 1700-000999
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">Available for urgent coordination support</p>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <Card data-aos="fade-left" className="rounded-3xl border-border/70 bg-card/85 shadow-[0_16px_45px_rgba(15,23,42,0.08)] backdrop-blur lg:col-span-3">
                <CardHeader className="space-y-2 p-6 sm:p-7">
                  <CardTitle className="text-2xl font-bold tracking-tight">Send us a message</CardTitle>
                  <CardDescription className="text-sm leading-relaxed">
                    Share your details and our team will respond as soon as possible.
                  </CardDescription>
                </CardHeader>
                <CardContent className="p-6 pt-0 sm:p-7 sm:pt-0">
                  <form onSubmit={handleContactSubmit} className="space-y-5">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="contact-name">Your Name</Label>
                        <Input
                          id="contact-name"
                          placeholder="Enter your name"
                          value={contactName}
                          onChange={(e) => setContactName(e.target.value)}
                          className="h-11 rounded-xl bg-background/70"
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="contact-email">Email Address</Label>
                        <Input
                          id="contact-email"
                          type="email"
                          placeholder="you@example.com"
                          value={contactEmail}
                          onChange={(e) => setContactEmail(e.target.value)}
                          className="h-11 rounded-xl bg-background/70"
                          required
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="contact-message">Message</Label>
                      <Textarea
                        id="contact-message"
                        rows={5}
                        placeholder="How can we help you?"
                        value={contactMessage}
                        onChange={(e) => setContactMessage(e.target.value)}
                        className="rounded-xl bg-background/70"
                        required
                      />
                    </div>
                    <Button type="submit" className="h-11 w-full gap-2 rounded-full px-6 sm:w-auto">
                      <Send className="h-4 w-4" />
                      Send Message
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}


