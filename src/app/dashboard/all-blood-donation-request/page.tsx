'use client';

import React, { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/providers/AuthProvider';
import { apiRequest } from '@/lib/api';
import { DonationRequest } from '@/types';
import { PrivateRoute } from '@/components/auth/PrivateRoute';
import { DonationRequestsTable } from '@/components/dashboard/DonationRequestsTable';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface RequestsResponse {
  requests: DonationRequest[];
  total: number;
  page: number;
  totalPages: number;
}

function AllDonationRequestsContent() {
  const { user } = useAuth();
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);
  const [data, setData] = useState<RequestsResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const params = new URLSearchParams({
          page: String(page),
          limit: '10',
        });
        if (statusFilter !== 'all') {
          params.set('status', statusFilter);
        }

        const res = await apiRequest<RequestsResponse>(
          `/donation-requests?${params.toString()}`
        );
        if (active) setData(res);
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : 'Failed to load donation requests'
        );
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [page, statusFilter, reloadKey]);

  const tableMode = user?.role === 'admin' ? 'admin' : 'volunteer';

  return (
    <div className="w-full space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
          Coordination
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
          All Blood Donation Requests
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {user?.role === 'admin'
            ? 'View, filter, edit, update status, or remove any blood donation request.'
            : 'View and filter all blood donation requests and update their donation status.'}
        </p>
      </div>

      <Card className="surface-card shadow-xs">
        <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="text-lg">All Requests</CardTitle>
            <CardDescription>Total requests: {data?.total ?? 0}</CardDescription>
          </div>
          <div className="w-full sm:w-48">
            <Select
              value={statusFilter}
              onValueChange={(val) => {
                setLoading(true);
                setStatusFilter(val || 'all');
                setPage(1);
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="inprogress">In Progress</SelectItem>
                <SelectItem value="done">Done</SelectItem>
                <SelectItem value="canceled">Canceled</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>

        <CardContent>
          {loading ? (
            <div className="flex min-h-[200px] items-center justify-center">
              <Loader2 className="h-7 w-7 animate-spin text-primary" />
            </div>
          ) : (
            <>
              <DonationRequestsTable
                requests={data?.requests || []}
                mode={tableMode}
                onUpdated={() => {
                  setLoading(true);
                  setReloadKey((k) => k + 1);
                }}
              />

              {data && data.totalPages > 1 && (
                <div className="mt-6 flex items-center justify-center gap-3">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page <= 1}
                    onClick={() => {
                      setLoading(true);
                      setPage((p) => p - 1);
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
                      setPage((p) => p + 1);
                    }}
                  >
                    Next
                  </Button>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default function AllBloodDonationRequestsPage() {
  return (
    <PrivateRoute allowedRoles={['admin', 'volunteer']}>
      <AllDonationRequestsContent />
    </PrivateRoute>
  );
}
