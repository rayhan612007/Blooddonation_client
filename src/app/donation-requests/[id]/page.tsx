'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  AlertTriangle,
  ArrowLeft,
  Building2,
  Calendar,
  Clock,
  Droplet,
  HeartHandshake,
  Loader2,
  Mail,
  MapPin,
  User,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/providers/AuthProvider';
import { apiRequest } from '@/lib/api';
import { DonationRequest } from '@/types';
import { PrivateRoute } from '@/components/auth/PrivateRoute';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

function RequestDetailsContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();

  const [request, setRequest] = useState<DonationRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const data = await apiRequest<DonationRequest>(
          `/donation-requests/${params.id}`
        );
        if (active) setRequest(data);
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : 'Failed to load request details'
        );
      } finally {
        if (active) setLoading(false);
      }
    }
    if (params.id) load();
    return () => {
      active = false;
    };
  }, [params.id]);

  const handleConfirmDonation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!request) return;

    setConfirming(true);
    try {
      const updated = await apiRequest<DonationRequest>(
        `/donation-requests/${request.id}/donate`,
        { method: 'POST' }
      );
      setRequest(updated);
      setModalOpen(false);
      toast.success('Thank you! Donation status updated to inprogress.');
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Could not confirm donation'
      );
    } finally {
      setConfirming(false);
    }
  };

  const isOwnRequest = Boolean(
    request &&
      user &&
      (request.requesterId === user.id ||
        request.requesterEmail.trim().toLowerCase() === user.email.trim().toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!request) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <p className="text-lg font-semibold">Donation request not found.</p>
        <Button variant="outline" className="mt-4" onClick={() => router.back()}>
          Go Back
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-4xl space-y-5 px-4 py-6 sm:space-y-6 sm:px-6 sm:py-10 lg:px-8">
      <Button variant="ghost" onClick={() => router.back()} className="gap-2 pl-0">
        <ArrowLeft className="h-4 w-4" />
        Back
      </Button>

      {user?.status === 'blocked' && (
        <div className="flex items-center gap-3 rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          <AlertTriangle className="h-5 w-5 shrink-0" />
          <span>
            Your account is blocked. Creating and managing requests is disabled, but you can
            still pledge on another donor&apos;s pending request.
          </span>
        </div>
      )}

      <Card className="shadow-md border-border/80">
        <CardHeader className="flex flex-col gap-4 border-b sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Recipient Details
            </p>
            <CardTitle className="mt-1 text-2xl font-bold">
              {request.recipientName}
            </CardTitle>
          </div>
          <div className="flex items-center gap-2.5">
            <Badge className="gap-1 bg-primary text-primary-foreground px-3 py-1 text-sm">
              <Droplet className="h-3.5 w-3.5" />
              {request.bloodGroup}
            </Badge>
            <Badge variant="outline" className="capitalize px-3 py-1 text-sm">
              {request.status}
            </Badge>
          </div>
        </CardHeader>

        <CardContent className="grid gap-6 pt-6 sm:grid-cols-2">
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <Building2 className="h-5 w-5 text-primary mt-0.5 shrink-0" />
              <div>
                <p className="text-xs font-medium text-muted-foreground">Hospital Name</p>
                <p className="font-semibold text-foreground">{request.hospitalName}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <MapPin className="h-5 w-5 text-primary mt-0.5 shrink-0" />
              <div>
                <p className="text-xs font-medium text-muted-foreground">Location</p>
                <p className="font-semibold text-foreground">
                  {request.recipientDistrict}, {request.recipientUpazila}
                </p>
                <p className="text-sm text-muted-foreground">{request.fullAddress}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Calendar className="h-5 w-5 text-primary mt-0.5 shrink-0" />
              <div>
                <p className="text-xs font-medium text-muted-foreground">Donation Date</p>
                <p className="font-semibold text-foreground">{request.donationDate}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Clock className="h-5 w-5 text-primary mt-0.5 shrink-0" />
              <div>
                <p className="text-xs font-medium text-muted-foreground">Donation Time</p>
                <p className="font-semibold text-foreground">{request.donationTime}</p>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <User className="h-5 w-5 text-primary mt-0.5 shrink-0" />
              <div>
                <p className="text-xs font-medium text-muted-foreground">Requested By</p>
                <p className="font-semibold text-foreground">{request.requesterName}</p>
                <p className="text-sm text-muted-foreground">{request.requesterEmail}</p>
              </div>
            </div>

            {request.donorInfo && (
              <div className="flex items-start gap-3 rounded-xl border bg-secondary/50 p-3.5">
                <Mail className="h-5 w-5 text-primary mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs font-semibold uppercase text-primary">
                    Assigned Donor
                  </p>
                  <p className="font-semibold text-foreground">{request.donorInfo.name}</p>
                  <p className="text-sm text-muted-foreground">{request.donorInfo.email}</p>
                </div>
              </div>
            )}

            <div className="rounded-xl border bg-muted/40 p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Request Message
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-foreground">
                {request.requestMessage}
              </p>
            </div>
          </div>
        </CardContent>

        {request.status === 'pending' && (
          <div className="border-t bg-muted/20 px-6 py-4 flex items-center justify-between gap-4 flex-wrap">
            {isOwnRequest ? (
              <p className="text-sm text-muted-foreground">
                You created this request and can&apos;t donate to your own request.
              </p>
            ) : (
              <>
                <p className="text-sm text-muted-foreground">
                  {user?.status === 'blocked'
                    ? 'Your account cannot create donation requests, but you can still pledge to help.'
                    : 'Ready to help this patient? Confirm your donation pledge below.'}
                </p>
                <Button
                  size="lg"
                  onClick={() => setModalOpen(true)}
                  className="h-10 w-full gap-2 sm:w-auto"
                >
                  <HeartHandshake className="h-4 w-4" />
                  Donate
                </Button>
              </>
            )}
          </div>
        )}
      </Card>

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Blood Donation</DialogTitle>
            <DialogDescription>
              Review your donor details below. Confirming will change the request status
              from pending to inprogress.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleConfirmDonation} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="donorName">Donor Name</Label>
              <Input id="donorName" value={user?.name || ''} readOnly className="bg-muted" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="donorEmail">Donor Email</Label>
              <Input id="donorEmail" value={user?.email || ''} readOnly className="bg-muted" />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setModalOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={confirming} className="gap-2">
                {confirming && <Loader2 className="h-4 w-4 animate-spin" />}
                Confirm
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function DonationRequestDetailsPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1 bg-muted/25">
        <PrivateRoute allowBlockedDonor>
          <RequestDetailsContent />
        </PrivateRoute>
      </main>
      <Footer />
    </div>
  );
}
