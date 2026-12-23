'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { AlertCircle, AlertTriangle, CreditCard, DollarSign, Heart, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/providers/AuthProvider';
import { apiRequest, getApiErrorMessage } from '@/lib/api';
import { FundingRecord } from '@/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

interface FundingListResponse {
  fundings: FundingRecord[];
  total: number;
  totalFunding: number;
  page: number;
  totalPages: number;
}

interface CheckoutSessionResponse {
  url: string;
  sessionId: string;
}

const PRESET_AMOUNTS = [5, 10, 25, 50, 100];

export function FundingContent({ dashboard = false }: { dashboard?: boolean }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const isBlocked = user?.status === 'blocked';

  const [data, setData] = useState<FundingListResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [amount, setAmount] = useState<number>(10);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');
  const [confirmingPayment, setConfirmingPayment] = useState(false);
  const processedPaymentRef = useRef<string | null>(null);

  const clearPaymentParams = useCallback(() => {
    router.replace(dashboard ? '/dashboard/funding' : '/funding', { scroll: false });
  }, [dashboard, router]);

  useEffect(() => {
    const paymentStatus = searchParams.get('payment');
    const sessionId = searchParams.get('session_id');
    if (!paymentStatus) return;

    const key = `${paymentStatus}:${sessionId ?? ''}`;
    if (processedPaymentRef.current === key) return;
    processedPaymentRef.current = key;

    if (paymentStatus === 'cancelled') {
      toast.info('Payment was cancelled. No funds were deducted.');
      clearPaymentParams();
      return;
    }

    if (paymentStatus !== 'success' || !sessionId) {
      toast.error('Invalid payment response.');
      clearPaymentParams();
      return;
    }

    async function confirmPayment() {
      setConfirmingPayment(true);
      try {
        await apiRequest<FundingRecord>('/funding/confirm-session', {
          method: 'POST',
          body: JSON.stringify({ sessionId }),
        });
        toast.success('Thank you for your funding contribution!');
        setLoading(true);
        setReloadKey((value) => value + 1);
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : 'Failed to verify your payment'
        );
      } finally {
        setConfirmingPayment(false);
        clearPaymentParams();
      }
    }

    confirmPayment();
  }, [searchParams, clearPaymentParams]);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoadError('');
      try {
        const res = await apiRequest<FundingListResponse>(
          `/funding?page=${page}&limit=10`
        );
        if (active) setData(res);
      } catch (error) {
        if (active) {
          setLoadError(getApiErrorMessage(error, 'Unable to load funding history'));
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [page, reloadKey]);

  const changePage = (nextPage: number) => {
    setLoading(true);
    setPage(nextPage);
  };

  const refreshFunding = () => {
    setLoading(true);
    setReloadKey((value) => value + 1);
  };

  const formatCurrency = (value: number, currency = 'USD') =>
    new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(value);

  const formatDate = (value: string) => {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? 'â€”' : date.toISOString().slice(0, 10);
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setCheckoutError('');

    if (!user) {
      toast.error('Please log in to give funds.');
      return;
    }
    if (isBlocked) {
      toast.error('Blocked accounts cannot give funds. Please contact an administrator.');
      return;
    }
    if (!Number.isFinite(amount) || amount < 1) {
      setCheckoutError('Minimum funding amount is $1');
      return;
    }
    if (amount > 50000) {
      setCheckoutError('Maximum funding amount is $50,000');
      return;
    }

    setCheckoutLoading(true);
    try {
      const origin = window.location.origin;
      const session = await apiRequest<CheckoutSessionResponse>(
        '/funding/create-checkout-session',
        {
          method: 'POST',
          body: JSON.stringify({
            amount,
            successUrl: `${origin}/funding/success`,
            cancelUrl: `${origin}/funding/cancel`,
          }),
        }
      );
      window.location.assign(session.url);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Failed to start Stripe checkout';
      setCheckoutError(message);
      toast.error(message);
      setCheckoutLoading(false);
    }
  };

  return (
    <div
      className={
        dashboard
          ? 'w-full space-y-7'
          : 'mx-auto max-w-6xl space-y-7 px-4 py-10 sm:px-6 lg:px-8'
      }
    >
      {isBlocked && (
        <div className="flex items-center gap-3 rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          <AlertTriangle className="h-5 w-5 shrink-0" />
          <span>
            Your account status is currently <strong>blocked</strong>. Funding is disabled
            until an administrator restores your access.
          </span>
        </div>
      )}

      {confirmingPayment && (
        <div className="flex items-center gap-3 rounded-lg border border-primary/30 bg-primary/10 px-4 py-3 text-sm text-primary">
          <Loader2 className="h-5 w-5 animate-spin" />
          Verifying your payment and updating funding history...
        </div>
      )}

      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-3">
          <span className="section-kicker w-fit">
            <Heart className="h-3.5 w-3.5" />
            Community support
          </span>
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              Fund the mission, <span className="text-primary">fuel the response</span>
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              Your contribution helps keep lifesaving coordination, outreach, and support moving across Bangladesh.
            </p>
          </div>
        </div>
        <Button
          size="lg"
          onClick={() => setModalOpen(true)}
          className="h-11 w-full gap-2 rounded-full px-6 shadow-[0_12px_28px_rgba(225,29,72,0.22)] sm:w-auto"
          disabled={isBlocked}
        >
          <Heart className="h-4 w-4" />
          Give a fund
        </Button>
      </div>

      <Card className="relative overflow-hidden rounded-3xl border-0 bg-slate-950 text-white shadow-[0_20px_50px_rgba(15,23,42,0.18)]">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(500px_220px_at_10%_10%,rgba(244,63,94,0.35),transparent_60%),radial-gradient(420px_220px_at_90%_20%,rgba(56,189,248,0.18),transparent_60%)]" />
        <CardContent className="relative flex flex-col gap-6 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-white/15 backdrop-blur">
              <DollarSign className="h-7 w-7 text-rose-200" />
            </div>
            <div>
              <p className="text-sm text-slate-300">
                Total community contributions (USD)
              </p>
              <p className="mt-1 text-3xl font-extrabold tracking-tight sm:text-4xl">
                {loadError
                  ? 'â€”'
                  : data
                    ? formatCurrency(data.totalFunding)
                    : loading
                      ? 'Loading...'
                      : formatCurrency(0)}
              </p>
            </div>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-200 backdrop-blur">
            Raised by people like you <span aria-hidden="true" className="text-rose-300">â™¥</span>
            <p className="mt-1 text-xs text-slate-400">Secure payments powered by Stripe</p>
          </div>
        </CardContent>
      </Card>

      <section className="space-y-3">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              Community generosity
            </p>
            <h2 className="mt-1 text-xl font-semibold tracking-tight">
              Recent contributions
            </h2>
          </div>
          <p className="shrink-0 text-xs text-muted-foreground">
            {data ? `${data.total} ${data.total === 1 ? 'contribution' : 'contributions'}` : ''}
          </p>
        </div>

        <Card className="overflow-hidden rounded-3xl border-border/70 bg-card/80 shadow-[0_10px_35px_rgba(15,23,42,0.05)] backdrop-blur">
          <CardContent className="p-0">
            {loading ? (
              <div className="flex min-h-56 items-center justify-center">
                <Loader2 className="h-7 w-7 animate-spin text-primary" />
              </div>
            ) : loadError ? (
              <div className="flex min-h-56 flex-col items-center justify-center gap-3 px-5 text-center">
                <p className="text-sm text-destructive">{loadError}</p>
                <Button variant="outline" onClick={refreshFunding} className="rounded-full">
                  Try again
                </Button>
              </div>
            ) : !data?.fundings.length ? (
              <div className="flex min-h-56 flex-col items-center justify-center gap-2 px-5 text-center">
                <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                  <Heart className="h-5 w-5" />
                </div>
                <p className="font-medium">No contributions yet</p>
                <p className="text-sm text-muted-foreground">
                  Be the first to support the blood donation community.
                </p>
              </div>
            ) : (
              <>
                <div className="space-y-3 p-4 md:hidden">
                  {data.fundings.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center gap-3 rounded-2xl border bg-card/80 p-3.5 shadow-xs"
                    >
                      <Avatar className="h-10 w-10 shrink-0 border border-primary/10 bg-primary/5">
                        <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
                          {item.userName
                            .trim()
                            .split(/\s+/)
                            .slice(0, 2)
                            .map((part) => part[0] ?? '')
                            .join('')
                            .toUpperCase() || '?'}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium">{item.userName}</p>
                        <p className="text-xs text-muted-foreground">{formatDate(item.createdAt)}</p>
                      </div>
                      <p className="shrink-0 font-semibold text-primary">
                        {formatCurrency(item.amount, item.currency)}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="hidden overflow-x-auto md:block">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Contributor</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead>Date</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {data.fundings.map((item) => (
                        <TableRow key={item.id}>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <Avatar className="h-9 w-9 border border-primary/10 bg-primary/5">
                                <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
                                  {item.userName
                                    .trim()
                                    .split(/\s+/)
                                    .slice(0, 2)
                                    .map((part) => part[0] ?? '')
                                    .join('')
                                    .toUpperCase() || '?'}
                                </AvatarFallback>
                              </Avatar>
                              <span className="font-medium">{item.userName}</span>
                            </div>
                          </TableCell>
                          <TableCell className="font-semibold">
                            {formatCurrency(item.amount, item.currency)}
                          </TableCell>
                          <TableCell className="text-muted-foreground">
                            {formatDate(item.createdAt)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>

                {data.totalPages > 1 && (
                  <div className="flex items-center justify-center gap-3 border-t px-4 py-4">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={page <= 1}
                      onClick={() => changePage(page - 1)}
                    >
                      Previous
                    </Button>
                    <span className="text-xs font-medium text-muted-foreground">
                      Page {page} of {data.totalPages}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={page >= data.totalPages}
                      onClick={() => changePage(page + 1)}
                    >
                      Next
                    </Button>
                  </div>
                )}
              </>
            )}
          </CardContent>
        </Card>
      </section>

      <Dialog open={modalOpen} onOpenChange={setModalOpen} modal={false}>
        <DialogContent className="rounded-3xl p-5 sm:max-w-md sm:p-6">
          <DialogHeader>
            <DialogTitle className="text-xl">Give Fund to RoktoSetu</DialogTitle>
            <DialogDescription>
              You will be redirected to secure Stripe checkout to complete your payment.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCheckout} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="funding-amount">Select Amount (USD)</Label>
              <div className="grid grid-cols-5 gap-2">
                {PRESET_AMOUNTS.map((preset) => (
                  <Button
                    key={preset}
                    type="button"
                    size="sm"
                    variant={amount === preset ? 'default' : 'outline'}
                    className="h-9 px-1"
                    onClick={() => setAmount(preset)}
                  >
                    ${preset}
                  </Button>
                ))}
              </div>
              <Input
                id="funding-amount"
                type="number"
                min={1}
                max={50000}
                step="0.01"
                value={Number.isNaN(amount) ? '' : amount}
                onChange={(e) => setAmount(e.target.value === '' ? 0 : Number(e.target.value))}
                placeholder="Custom amount"
              />
            </div>

            {checkoutError && (
              <div className="flex items-center gap-2 rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{checkoutError}</span>
              </div>
            )}

            <Button
              type="submit"
              className="w-full gap-2"
              disabled={checkoutLoading || isBlocked}
            >
              {checkoutLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <CreditCard className="h-4 w-4" />
              )}
              {checkoutLoading ? 'Redirecting to Stripe...' : `Pay $${amount || 0}`}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

