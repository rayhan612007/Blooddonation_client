'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Activity,
  ArrowRight,
  Clock,
  HeartHandshake,
  MapPin,
  PhoneCall,
  Search,
  Send,
  ShieldCheck,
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
      'Every registered donor profile includes verified blood group and district-upazila location across Bangladesh.',
  },
  {
    icon: Clock,
    title: 'Real-Time Request Tracking',
    description:
      'Track requests from pending to in-progress and completed so hospitals and families stay informed every minute.',
  },
  {
    icon: MapPin,
    title: '64 Districts Coverage',
    description:
      'Filter donors and urgent requests seamlessly down to the exact upazila for faster emergency response.',
  },
  {
    icon: HeartHandshake,
    title: 'Transparent Community Funding',
    description:
      'Support blood drives, emergency transport, and awareness camps securely through Stripe-powered contributions.',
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
        {/* Hero Banner */}
        <section className="relative overflow-hidden border-b bg-gradient-to-br from-rose-50 via-background to-slate-50 py-16 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid items-center gap-12 lg:grid-cols-2">
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45 }}
                className="space-y-6"
              >
                <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3.5 py-1 text-xs font-semibold tracking-wide text-primary uppercase">
                  <Activity className="h-3.5 w-3.5" />
                  Bangladesh Blood Donation Platform
                </span>
                <h1 className="text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
                  Donate Blood, <span className="text-primary">Save a Life</span> Today
                </h1>
                <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                  RoktoSetu bridges voluntary blood donors, volunteers, and patients in
                  urgent need across all 64 districts of Bangladesh. One donation can
                  rescue up to three lives.
                </p>
                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <Link href="/register" className={buttonVariants({ size: 'lg', className: 'gap-2 shadow-sm' })}>
                    <UserPlus className="h-4 w-4" />
                    Join as a donor
                  </Link>
                  <Link href="/search" className={buttonVariants({ size: 'lg', variant: 'outline', className: 'gap-2' })}>
                    <Search className="h-4 w-4" />
                    Search Donors
                  </Link>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="grid grid-cols-2 gap-4"
              >
                <Card className="border-primary/15 bg-card/90 shadow-md">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-3xl font-extrabold text-primary">8</CardTitle>
                    <CardDescription className="font-medium text-foreground">
                      Blood Groups Supported
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="text-xs text-muted-foreground">
                    A+, A-, B+, B-, AB+, AB-, O+, and O- matching across hospitals.
                  </CardContent>
                </Card>
                <Card className="border-primary/15 bg-card/90 shadow-md">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-3xl font-extrabold text-primary">64</CardTitle>
                    <CardDescription className="font-medium text-foreground">
                      Districts & Upazilas
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="text-xs text-muted-foreground">
                    Granular local search powered by complete Bangladesh geocode data.
                  </CardContent>
                </Card>
                <Card className="col-span-2 border-primary/20 bg-primary text-primary-foreground shadow-lg">
                  <CardContent className="flex items-center justify-between gap-4 p-6">
                    <div>
                      <p className="text-sm font-medium opacity-90">Need blood urgently?</p>
                      <p className="text-xl font-bold">Browse active pending requests</p>
                    </div>
                    <Link href="/donation-requests" className={buttonVariants({ variant: 'secondary', className: 'shrink-0 gap-1.5' })}>
                      View Requests <ArrowRight className="h-4 w-4" />
                    </Link>
                  </CardContent>
                </Card>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Featured Section */}
        <section className="py-16 sm:py-20 bg-background">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center space-y-3 mb-12">
              <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                Why Choose RoktoSetu
              </h2>
              <p className="text-muted-foreground">
                Built for speed, trust, and coordination when every minute matters.
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {FEATURE_CARDS.map((feature, index) => {
                const Icon = feature.icon;
                return (
                  <motion.div
                    key={feature.title}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.35, delay: index * 0.08 }}
                    className="flex"
                  >
                    <Card className="flex w-full flex-col justify-between border-border/80 shadow-xs transition hover:border-primary/40 hover:shadow-md">
                      <CardHeader className="space-y-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                          <Icon className="h-5 w-5" />
                        </div>
                        <CardTitle className="text-lg font-semibold leading-snug">
                          {feature.title}
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="pt-0">
                        <p className="text-sm leading-relaxed text-muted-foreground">
                          {feature.description}
                        </p>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Contact Us Section */}
        <section id="contact" className="border-t bg-muted/35 py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-10 lg:grid-cols-5 items-start">
              <div className="lg:col-span-2 space-y-5">
                <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                  Contact Us
                </h2>
                <p className="text-muted-foreground leading-relaxed">
                  Have questions about blood donation camps, urgent coordination, or
                  volunteering? Reach our support desk anytime.
                </p>
                <Card className="border-primary/20 bg-card">
                  <CardContent className="flex items-center gap-4 p-5">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary shrink-0">
                      <PhoneCall className="h-6 w-6" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        24/7 Emergency Helpline
                      </p>
                      <p className="text-lg font-bold text-foreground">
                        +880 1700-000999
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <Card className="lg:col-span-3 shadow-sm">
                <CardHeader>
                  <CardTitle className="text-xl font-bold">Send Us a Message</CardTitle>
                  <CardDescription>
                    Fill out the form below and our volunteer team will get back to you.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleContactSubmit} className="space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="contact-name">Your Name</Label>
                        <Input
                          id="contact-name"
                          placeholder="Enter your name"
                          value={contactName}
                          onChange={(e) => setContactName(e.target.value)}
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
                          required
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="contact-message">Message</Label>
                      <Textarea
                        id="contact-message"
                        rows={4}
                        placeholder="How can we help you?"
                        value={contactMessage}
                        onChange={(e) => setContactMessage(e.target.value)}
                        required
                      />
                    </div>
                    <Button type="submit" className="gap-2">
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
