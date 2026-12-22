'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Loader2, PlusCircle } from 'lucide-react';
import { apiRequest, getApiErrorMessage } from '@/lib/api';
import { DonationRequest, DonationStatus } from '@/types';
import { PrivateRoute } from '@/components/auth/PrivateRoute';
import { DonationRequestsTable } from '@/components/dashboard/DonationRequestsTable';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';

interface RequestsResponse {
  requests: DonationRequest[];
  total: number;
  page: number;
  totalPages: number;
}

const statusTabs: Array<{ value: 'all' | DonationStatus; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'inprogress', label: 'In progress' },
  { value: 'done', label: 'Done' },
  { value: 'canceled', label: 'Canceled' },
];

function MyDonationRequestsContent() {
  const [statusFilter, setStatusFilter] = useState<'all' | DonationStatus>('all');
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);
  const [data, setData] = useState<RequestsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    let active = true;

    async function load() {
      setLoadError('');
      try {
        const params = new URLSearchParams({
          page: String(page),
          limit: '10',
        });
        if (statusFilter !== 'all') {
          params.set('status', statusFilter);
        }

        const result = await apiRequest<RequestsResponse>(
          `/donation-requests/my-requests?${params.toString()}`
        );
        if (active) setData(result);
      } catch (error) {
        if (active) {
          setLoadError(getApiErrorMessage(error, 'Unable to load your donation requests'));
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [page, statusFilter, reloadKey]);

  const refreshRequests = () => {
    setLoading(true);
    setReloadKey((key) => key + 1);
  };

  const activeStatusLabel = statusTabs.find((tab) => tab.value === statusFilter)?.label;

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            Your activity
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
            My donation requests
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Track and manage the requests you&apos;ve created.
          </p>
        </div>
        <Link
          href="/dashboard/create-donation-request"
          className={buttonVariants({ className: 'w-full shrink-0 gap-2 sm:w-auto' })}
        >
          <PlusCircle className="h-4 w-4" />
          New request
        </Link>
      </div>

      <Card className="overflow-hidden shadow-xs">
        <CardHeader className="border-b p-4 sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div
              className="no-scrollbar flex min-w-0 items-center gap-1 overflow-x-auto"
              role="tablist"
              aria-label="Filter donation requests by status"
            >
              {statusTabs.map((tab) => {
                const selected = statusFilter === tab.value;
                return (
                  <button
                    key={tab.value}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => {
                      if (selected) return;
                      setLoading(true);
                      setStatusFilter(tab.value);
                      setPage(1);
                    }}
                    className={`shrink-0 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                      selected
                        ? 'bg-primary/10 text-primary'
                        : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
            <p className="shrink-0 text-xs text-muted-foreground">
              {data?.total ?? 0} {(data?.total ?? 0) === 1 ? 'request' : 'requests'}
            </p>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          {loading ? (
            <div className="flex min-h-56 items-center justify-center">
              <Loader2 className="h-7 w-7 animate-spin text-primary" />
            </div>
          ) : loadError ? (
            <div className="flex min-h-56 flex-col items-center justify-center gap-3 px-5 text-center">
              <p className="text-sm text-destructive">{loadError}</p>
              <Button variant="outline" onClick={refreshRequests}>
                Try again
              </Button>
            </div>
          ) : data?.requests.length ? (
            <>
              <DonationRequestsTable
                requests={data.requests}
                mode="donor"
                compact
                onUpdated={refreshRequests}
              />
              {data.totalPages > 1 && (
                <div className="flex items-center justify-center gap-3 border-t px-4 py-4">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page <= 1}
                    onClick={() => {
                      setLoading(true);
                      setPage((currentPage) => currentPage - 1);
                    }}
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
                    onClick={() => {
                      setLoading(true);
                      setPage((currentPage) => currentPage + 1);
                    }}
                  >
                    Next
                  </Button>
                </div>
              )}
            </>
          ) : (
            <div className="flex min-h-56 flex-col items-center justify-center gap-3 px-5 text-center">
              <p className="font-medium">
                {statusFilter === 'all'
                  ? 'You have no donation requests yet.'
                  : `No ${activeStatusLabel?.toLowerCase()} requests found.`}
              </p>
              <p className="max-w-md text-sm text-muted-foreground">
                {statusFilter === 'all'
                  ? 'Your requests will appear here after you create one.'
                  : 'Try another status filter to find your requests.'}
              </p>
              {statusFilter === 'all' && (
                <Link
                  href="/dashboard/create-donation-request"
                  className={buttonVariants({ variant: 'outline', className: 'mt-1 gap-2' })}
                >
                  <PlusCircle className="h-4 w-4" />
                  Create your first request
                </Link>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default function MyDonationRequestsPage() {
  return (
    <PrivateRoute allowedRoles={['donor', 'admin']}>
      <MyDonationRequestsContent />
    </PrivateRoute>
  );
}
