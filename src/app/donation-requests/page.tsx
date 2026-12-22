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
      <main className="flex-1">
        <section className="page-hero">
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-14 lg:px-8">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-2xl space-y-3">
                <span className="section-kicker w-fit">
                  <Droplet className="h-3.5 w-3.5" />
                  Urgent requests
                </span>
                <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
                  Pending blood <span className="text-primary">donation requests</span>
                </h1>
                <p className="text-base leading-relaxed text-muted-foreground">
                  Browse active requests from patients and families who need help now.
                </p>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                <div className="w-full sm:w-44">
                  <Select
                    value={bloodGroup}
                    onValueChange={(val) => {
                      setLoading(true);
                      setBloodGroup(val || 'all');
                      setPage(1);
                    }}
                  >
                    <SelectTrigger className="h-10 rounded-xl bg-white/80">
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
                    <Link href="/dashboard/create-donation-request" className={buttonVariants({ className: 'w-full rounded-full px-5 sm:w-auto' })}>
                      Create Request
                    </Link>
                  )}
              </div>
            </div>
          </div>
        </section>

        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          {user?.status === 'blocked' && (
            <div className="mb-6 flex items-center gap-3 rounded-2xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
              <AlertTriangle className="h-5 w-5 shrink-0" />
              <span>
                Your account is blocked. You can browse requests and pledge to help others,
                but you cannot create or manage requests.
              </span>
            </div>
          )}

          {loading ? (
            <div className="flex min-h-[300px] items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : requests.length === 0 ? (
            <Card className="rounded-3xl border-dashed border-primary/20 bg-white/70 p-8 text-center shadow-sm sm:p-14">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <Droplet className="h-6 w-6" />
              </div>
              <p className="text-lg font-semibold text-foreground">
                No pending donation requests right now
              </p>
              <p className="mt-2 text-sm text-muted-foreground">
                Check back soon or create a new blood donation request from your dashboard.
              </p>
            </Card>
          ) : (
            <>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {requests.map((req) => (
                  <Card
                    key={req.id}
                    className="group flex h-full flex-col justify-between rounded-3xl border-border/70 bg-white/85 shadow-[0_8px_30px_rgba(15,23,42,0.05)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_45px_rgba(15,23,42,0.10)]"
                  >
                    <CardHeader className="flex flex-row items-start justify-between gap-3 space-y-0 pb-4">
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                          Recipient
                        </p>
                        <CardTitle className="mt-1.5 text-lg font-bold tracking-tight">
                          {req.recipientName}
                        </CardTitle>
                      </div>
                      <Badge className="gap-1 rounded-full bg-primary px-2.5 py-1 text-sm text-primary-foreground shadow-sm">
                        <Droplet className="h-3.5 w-3.5" />
                        {req.bloodGroup}
                      </Badge>
                    </CardHeader>

                    <CardContent className="space-y-3 text-sm text-muted-foreground">
                      <div className="flex items-center gap-2.5 rounded-xl bg-muted/50 px-3 py-2">
                        <MapPin className="h-4 w-4 shrink-0 text-primary" />
                        <span className="truncate">
                          {req.recipientDistrict}, {req.recipientUpazila}
                        </span>
                      </div>
                      <div className="flex items-center gap-2.5 px-1">
                        <Calendar className="h-4 w-4 shrink-0 text-primary" />
                        <span>{req.donationDate}</span>
                      </div>
                      <div className="flex items-center gap-2.5 px-1">
                        <Clock className="h-4 w-4 shrink-0 text-primary" />
                        <span>{req.donationTime}</span>
                      </div>
                    </CardContent>

                    <CardFooter className="pt-2">
                      <Link
                        href={`/donation-requests/${req.id}`}
                        className={buttonVariants({ className: 'w-full gap-2 rounded-xl' })}
                      >
                        <Eye className="h-4 w-4" />
                        View Details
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
