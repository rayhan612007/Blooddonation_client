'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Loader2, Save, ShieldAlert } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/providers/AuthProvider';
import { apiRequest } from '@/lib/api';
import { PrivateRoute } from '@/components/auth/PrivateRoute';
import { BLOOD_GROUPS, DISTRICTS, getUpazilasByDistrictName } from '@/lib/bangladeshGeo';
import { DonationRequest } from '@/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';

function EditDonationRequestContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [recipientName, setRecipientName] = useState('');
  const [recipientDistrict, setRecipientDistrict] = useState('');
  const [recipientUpazila, setRecipientUpazila] = useState('');
  const [hospitalName, setHospitalName] = useState('');
  const [fullAddress, setFullAddress] = useState('');
  const [bloodGroup, setBloodGroup] = useState('');
  const [donationDate, setDonationDate] = useState('');
  const [donationTime, setDonationTime] = useState('');
  const [requestMessage, setRequestMessage] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const req = await apiRequest<DonationRequest>(
          `/donation-requests/${params.id}`
        );
        if (active) {
          setRecipientName(req.recipientName);
          setRecipientDistrict(req.recipientDistrict);
          setRecipientUpazila(req.recipientUpazila);
          setHospitalName(req.hospitalName);
          setFullAddress(req.fullAddress);
          setBloodGroup(req.bloodGroup);
          setDonationDate(req.donationDate);
          setDonationTime(req.donationTime);
          setRequestMessage(req.requestMessage);
        }
      } catch (error) {
        toast.error(error instanceof Error ? error.message : 'Failed to load request');
      } finally {
        if (active) setLoading(false);
      }
    }
    if (params.id) load();
    return () => {
      active = false;
    };
  }, [params.id]);

  const upazilas = useMemo(() => {
    return recipientDistrict ? getUpazilasByDistrictName(recipientDistrict) : [];
  }, [recipientDistrict]);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiRequest(`/donation-requests/${params.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          recipientName: recipientName.trim(),
          recipientDistrict,
          recipientUpazila,
          hospitalName: hospitalName.trim(),
          fullAddress: fullAddress.trim(),
          bloodGroup,
          donationDate,
          donationTime,
          requestMessage: requestMessage.trim(),
        }),
      });
      toast.success('Donation request updated');
      router.back();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  if (user?.role === 'volunteer') {
    return (
      <div className="mx-auto max-w-2xl space-y-4">
        <Card className="border-destructive/30">
          <CardContent className="flex flex-col items-center gap-3 p-8 text-center">
            <ShieldAlert className="h-8 w-8 text-destructive" />
            <h1 className="text-lg font-semibold">Access Restricted</h1>
            <p className="text-sm text-muted-foreground">
              Volunteers can view all requests and update donation status only. Editing
              request fields is limited to the requester or an admin.
            </p>
            <Button variant="outline" onClick={() => router.back()}>
              Go Back
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex min-h-[300px] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6">
      <Button variant="ghost" onClick={() => router.back()} className="gap-2 pl-0">
        <ArrowLeft className="h-4 w-4" />
        Back
      </Button>

      <Card className="surface-card overflow-hidden">
        <CardHeader className="border-b bg-gradient-to-r from-rose-50/70 to-white p-5 sm:p-6">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
            Donation request
          </p>
          <CardTitle className="text-2xl font-bold tracking-tight">Edit Donation Request</CardTitle>
          <CardDescription>
            Update recipient, hospital, or schedule information.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-5 sm:p-6">
          <form onSubmit={handleUpdate} className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="recipientName">Recipient Name</Label>
                <Input
                  id="recipientName"
                  value={recipientName}
                  onChange={(e) => setRecipientName(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Blood Group</Label>
                <Select value={bloodGroup} onValueChange={(val) => setBloodGroup(val || '')}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select group" />
                  </SelectTrigger>
                  <SelectContent>
                    {BLOOD_GROUPS.map((bg) => (
                      <SelectItem key={bg} value={bg}>
                        {bg}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Recipient District</Label>
                <Select
                  value={recipientDistrict}
                  onValueChange={(val) => {
                    setRecipientDistrict(val || '');
                    setRecipientUpazila('');
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select district" />
                  </SelectTrigger>
                  <SelectContent>
                    {DISTRICTS.map((d) => (
                      <SelectItem key={d.id} value={d.name}>
                        {d.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Recipient Upazila</Label>
                <Select
                  value={recipientUpazila}
                  onValueChange={(val) => setRecipientUpazila(val || '')}
                  disabled={!recipientDistrict}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select upazila" />
                  </SelectTrigger>
                  <SelectContent>
                    {upazilas.map((u) => (
                      <SelectItem key={u.id} value={u.name}>
                        {u.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="hospitalName">Hospital Name</Label>
                <Input
                  id="hospitalName"
                  value={hospitalName}
                  onChange={(e) => setHospitalName(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="fullAddress">Full Address Line</Label>
                <Input
                  id="fullAddress"
                  value={fullAddress}
                  onChange={(e) => setFullAddress(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="donationDate">Donation Date</Label>
                <Input
                  id="donationDate"
                  type="date"
                  value={donationDate}
                  onChange={(e) => setDonationDate(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="donationTime">Donation Time</Label>
                <Input
                  id="donationTime"
                  type="time"
                  value={donationTime}
                  onChange={(e) => setDonationTime(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="requestMessage">Request Message</Label>
              <Textarea
                id="requestMessage"
                rows={4}
                value={requestMessage}
                onChange={(e) => setRequestMessage(e.target.value)}
                required
              />
            </div>

            <Button
              type="submit"
              disabled={saving}
              className="h-11 w-full gap-2 rounded-full sm:w-auto sm:px-8"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              {saving ? 'Updating...' : 'Update Donation Request'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

export default function EditDonationRequestPage() {
  return (
    <PrivateRoute allowedRoles={['donor', 'admin']}>
      <EditDonationRequestContent />
    </PrivateRoute>
  );
}
