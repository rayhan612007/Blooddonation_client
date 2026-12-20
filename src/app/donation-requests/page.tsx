'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { AlertTriangle, Calendar, Clock, Droplet, Eye, Loader2, MapPin } from 'lucide-react';
import { apiRequest } from '@/lib/api';
import { BLOOD_GROUPS } from '@/lib/bangladeshGeo';
import { useAuth } from '@/providers/AuthProvider';
import { DonationRequest } from '@/types';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface PublicRequestsResponse {
  requests: DonationRequest[];
  total: number;
  page: number;
  totalPages: number;
}

export default function PublicDonationRequestsPage() {
  const { user } = useAuth();
  const [requests, setRequests] = useState<DonationRequest[]>([]);
  const [bloodGroup, setBloodGroup] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const params = new URLSearchParams({
          page: String(page),
          limit: '9',
        });
        if (bloodGroup !== 'all') {
          params.set('bloodGroup', bloodGroup);
        }

        const data = await apiRequest<PublicRequestsResponse>(
          `/donation-requests/public?${params.toString()}`,
          { skipAuth: true }
        );
        if (active) {
          setRequests(data.requests);
          setTotalPages(data.totalPages);
        }
      } catch {
        if (active) setRequests([]);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [page, bloodGroup]);

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1 bg-muted/25 py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {user?.status === 'blocked' && (
            <div className="mb-6 flex items-center gap-3 rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
              <AlertTriangle className="h-5 w-5 shrink-0" />
              <span>
                Your account is blocked. You can browse requests and pledge to help others,
                but you cannot create or manage requests.
              </span>
            </div>
          )}
          <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                Pending Blood Donation Requests
              </h1>
              <p className="mt-2 text-muted-foreground">
                Browse active patient requests needing urgent blood donations.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <div className="w-40">
                <Select
                  value={bloodGroup}
                  onValueChange={(val) => {
                    setLoading(true);
                    setBloodGroup(val || 'all');
                    setPage(1);
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Blood Group" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Groups</SelectItem>
                    {BLOOD_GROUPS.map((bg) => (
                      <SelectItem key={bg} value={bg}>
                        {bg}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              {user &&
                user.status !== 'blocked' &&
                (user.role === 'donor' || user.role === 'admin') && (
                  <Link href="/dashboard/create-donation-request" className={buttonVariants()}>
                    Create Request
                  </Link>
                )}
            </div>
          </div>

          {loading ? (
            <div className="flex min-h-[300px] items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : requests.length === 0 ? (
            <Card className="p-12 text-center">
              <p className="text-lg font-semibold text-foreground">
                No pending donation requests right now
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                Check back soon or create a new blood donation request from your dashboard.
              </p>
            </Card>
          ) : (
            <>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {requests.map((req) => (
                  <Card
                    key={req.id}
                    className="flex h-full flex-col justify-between border-border/80 shadow-xs transition hover:border-primary/40 hover:shadow-md"
                  >
                    <CardHeader className="flex flex-row items-start justify-between gap-3 space-y-0">
                      <div>
                        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                          Recipient
                        </p>
                        <CardTitle className="mt-1 text-lg font-bold">
                          {req.recipientName}
                        </CardTitle>
                      </div>
                      <Badge className="gap-1 bg-primary text-primary-foreground text-sm px-2.5 py-1">
                        <Droplet className="h-3.5 w-3.5" />
                        {req.bloodGroup}
                      </Badge>
                    </CardHeader>

                    <CardContent className="space-y-2.5 text-sm text-muted-foreground">
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-primary shrink-0" />
                        <span>
                          {req.recipientDistrict}, {req.recipientUpazila}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-primary shrink-0" />
                        <span>{req.donationDate}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-primary shrink-0" />
                        <span>{req.donationTime}</span>
                      </div>
                    </CardContent>

                    <CardFooter className="pt-2">
                      <Link
                        href={`/donation-requests/${req.id}`}
                        className={buttonVariants({ className: 'w-full gap-2' })}
                      >
                        <Eye className="h-4 w-4" />
                        View
                      </Link>
                    </CardFooter>
                  </Card>
                ))}
              </div>

              {totalPages > 1 && (
                <div className="mt-8 flex items-center justify-center gap-3">
                  <Button
                    variant="outline"
                    disabled={page <= 1}
                    onClick={() => {
                      setLoading(true);
                      setPage((p) => p - 1);
                    }}
                  >
                    Previous
                  </Button>
                  <span className="text-sm font-medium text-muted-foreground">
                    Page {page} of {totalPages}
                  </span>
                  <Button
                    variant="outline"
                    disabled={page >= totalPages}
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
        </div>
      </main>
      <Footer />
    </div>
  );
}
