'use client';

import React from 'react';
import Link from 'next/link';
import { Ban } from 'lucide-react';
import { PrivateRoute } from '@/components/auth/PrivateRoute';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function FundingCancelPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1 bg-muted/25">
        <PrivateRoute>
          <div className="mx-auto w-full max-w-lg px-4 py-10 sm:py-16">
            <Card className="surface-card p-1 sm:p-2">
              <CardHeader className="text-center space-y-2">
                <Ban className="mx-auto h-12 w-12 text-amber-600" />
                <CardTitle className="text-2xl font-bold">Payment Cancelled</CardTitle>
                <CardDescription>
                  Your Stripe checkout session was cancelled. No funds were charged.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col justify-center gap-3 px-5 pt-2 pb-5 sm:flex-row sm:px-6">
                <Link href="/dashboard/funding" className={buttonVariants({ className: 'h-10 w-full sm:w-auto' })}>
                  Back to Funding
                </Link>
                <Link href="/dashboard" className={buttonVariants({ variant: 'outline', className: 'h-10 w-full sm:w-auto' })}>
                  Go to Dashboard
                </Link>
              </CardContent>
            </Card>
          </div>
        </PrivateRoute>
      </main>
      <Footer />
    </div>
  );
}
