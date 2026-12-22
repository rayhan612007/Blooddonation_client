'use client';

import React, { Suspense, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { CheckCircle2, Loader2, XCircle } from 'lucide-react';
import { apiRequest } from '@/lib/api';
import { FundingRecord } from '@/types';
import { PrivateRoute } from '@/components/auth/PrivateRoute';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

function FundingSuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get('session_id');

  const [status, setStatus] = useState<'verifying' | 'success' | 'error'>(
    sessionId ? 'verifying' : 'error'
  );
  const [record, setRecord] = useState<FundingRecord | null>(null);
  const [errorMessage, setErrorMessage] = useState(
    sessionId ? '' : 'Missing Stripe checkout session ID.'
  );
  const verifiedRef = useRef(false);

  useEffect(() => {
    if (!sessionId || verifiedRef.current) return;
    verifiedRef.current = true;

    async function confirm() {
      try {
        const res = await apiRequest<FundingRecord>('/funding/confirm-session', {
          method: 'POST',
          body: JSON.stringify({ sessionId }),
        });
        setRecord(res);
        setStatus('success');
      } catch (error) {
        setErrorMessage(
          error instanceof Error ? error.message : 'Unable to verify Stripe payment.'
        );
        setStatus('error');
      }
    }

    confirm();
  }, [sessionId]);

  return (
    <div className="mx-auto w-full max-w-lg px-4 py-10 sm:py-16">
      <Card className="surface-card p-1 sm:p-2">
        <CardHeader className="text-center space-y-2">
          {status === 'verifying' ? (
            <Loader2 className="mx-auto h-10 w-10 animate-spin text-primary" />
          ) : status === 'success' ? (
            <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
          ) : (
            <XCircle className="mx-auto h-12 w-12 text-destructive" />
          )}
          <CardTitle className="text-2xl font-bold">
            {status === 'verifying'
              ? 'Verifying Your Payment...'
              : status === 'success'
                ? 'Funding Contribution Confirmed!'
                : 'Payment Verification Issue'}
          </CardTitle>
          <CardDescription>
            {status === 'verifying'
              ? 'Please wait while we confirm your Stripe session.'
              : status === 'success' && record
                ? `Thank you, ${record.userName}! Your $${record.amount.toFixed(2)} ${record.currency} contribution is recorded.`
                : errorMessage}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col justify-center gap-3 px-5 pt-2 pb-5 sm:flex-row sm:px-6">
          <Link href="/dashboard/funding" className={buttonVariants({ className: 'h-10 w-full sm:w-auto' })}>
            View Funding History
          </Link>
          <Link href="/dashboard" className={buttonVariants({ variant: 'outline', className: 'h-10 w-full sm:w-auto' })}>
            Go to Dashboard
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}

export default function FundingSuccessPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1 bg-muted/25">
        <PrivateRoute>
          <Suspense
            fallback={
              <div className="flex min-h-[300px] items-center justify-center">
                <Loader2 className="h-7 w-7 animate-spin text-primary" />
              </div>
            }
          >
            <FundingSuccessContent />
          </Suspense>
        </PrivateRoute>
      </main>
      <Footer />
    </div>
  );
}
