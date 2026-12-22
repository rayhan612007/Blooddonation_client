'use client';

import React, { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AlertTriangle, Loader2, Send } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/providers/AuthProvider';
import { apiRequest } from '@/lib/api';
import { PrivateRoute } from '@/components/auth/PrivateRoute';
import { BLOOD_GROUPS, DISTRICTS, getUpazilasByDistrictName } from '@/lib/bangladeshGeo';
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

export default function CreateDonationRequestPage() {
  const { user } = useAuth();
  const router = useRouter();

  const [recipientName, setRecipientName] = useState('');
  const [recipientDistrict, setRecipientDistrict] = useState('');
  const [recipientUpazila, setRecipientUpazila] = useState('');
  const [hospitalName, setHospitalName] = useState('');
  const [fullAddress, setFullAddress] = useState('');
  const [bloodGroup, setBloodGroup] = useState('');
  const [donationDate, setDonationDate] = useState('');
  const [donationTime, setDonationTime] = useState('');
  const [requestMessage, setRequestMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const upazilas = useMemo(() => {
    return recipientDistrict ? getUpazilasByDistrictName(recipientDistrict) : [];
  }, [recipientDistrict]);

  const isBlocked = user?.status === 'blocked';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isBlocked) {
      toast.error('Blocked users cannot create donation requests');
      return;
    }

    if (
      !recipientName.trim() ||
      !recipientDistrict ||
      !recipientUpazila ||
      !hospitalName.trim() ||
      !fullAddress.trim() ||
      !bloodGroup ||
      !donationDate ||
      !donationTime ||
      !requestMessage.trim()
    ) {
      toast.error('Please fill in all fields');
      return;
    }

    setSubmitting(true);
    try {
      await apiRequest('/donation-requests', {
        method: 'POST',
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
      toast.success('Blood donation request created!');
      router.push('/dashboard/my-donation-requests');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to create request');
    } finally {
      setSubmitting(false);
    }
  };

  if (!user) return null;

  return (
    <PrivateRoute allowedRoles={['donor', 'admin']}>
      <div className="mx-auto w-full max-w-3xl space-y-6">
      {isBlocked && (
        <div className="flex items-start gap-3 rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
          <span>
            Your account status is currently <strong>blocked</strong>. Only active users
            can create blood donation requests.
          </span>
        </div>
      )}

      <Card className="surface-card overflow-hidden">
        <CardHeader className="border-b bg-gradient-to-r from-rose-50/70 to-white p-5 sm:p-6">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
            Donation request
          </p>
          <CardTitle className="text-2xl font-bold tracking-tight">Create Donation Request</CardTitle>
          <CardDescription>
            Submit patient and hospital details to notify eligible donors nearby.
          </CardDescription>
        </CardHeader>

        <CardContent className="p-5 sm:p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-4">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                Requester
              </p>
              <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Requester Name</Label>
                <Input value={user.name} readOnly className="bg-muted" />
              </div>
                <div className="space-y-2">
                  <Label>Requester Email</Label>
                  <Input value={user.email} readOnly className="bg-muted" />
                </div>
              </div>
            </div>

            <div className="space-y-4 border-t pt-6">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                Patient &amp; location
              </p>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="recipientName">Recipient Name</Label>
                <Input
                  id="recipientName"
                  placeholder="Patient full name"
                  value={recipientName}
                  onChange={(e) => setRecipientName(e.target.value)}
                  disabled={isBlocked}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label>Blood Group</Label>
                <Select
                  value={bloodGroup}
                  onValueChange={(val) => setBloodGroup(val || '')}
                  disabled={isBlocked}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select blood group" />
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
                  disabled={isBlocked}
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
                  disabled={isBlocked || !recipientDistrict}
                >
                  <SelectTrigger>
                    <SelectValue
                      placeholder={
                        recipientDistrict ? 'Select upazila' : 'Select district first'
                      }
                    />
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
                  placeholder="e.g., Dhaka Medical College Hospital"
                  value={hospitalName}
                  onChange={(e) => setHospitalName(e.target.value)}
                  disabled={isBlocked}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="fullAddress">Full Address Line</Label>
                <Input
                  id="fullAddress"
                  placeholder="e.g., Zahir Raihan Rd, Dhaka"
                  value={fullAddress}
                  onChange={(e) => setFullAddress(e.target.value)}
                  disabled={isBlocked}
                  required
                />
              </div>
            </div>
            </div>

            <div className="space-y-4 border-t pt-6">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                Schedule &amp; message
              </p>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="donationDate">Donation Date</Label>
                <Input
                  id="donationDate"
                  type="date"
                  value={donationDate}
                  onChange={(e) => setDonationDate(e.target.value)}
                  disabled={isBlocked}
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
                  disabled={isBlocked}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="requestMessage">Request Message</Label>
              <Textarea
                id="requestMessage"
                rows={4}
                placeholder="Explain why the patient needs blood (e.g., surgery, emergency transfusion, bags needed)..."
                value={requestMessage}
                onChange={(e) => setRequestMessage(e.target.value)}
                disabled={isBlocked}
                required
              />
            </div>
            </div>

            <Button
              type="submit"
              disabled={submitting || isBlocked}
              className="h-11 w-full gap-2 rounded-full sm:w-auto sm:px-8"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              {submitting ? 'Submitting Request...' : 'Request'}
            </Button>
          </form>
        </CardContent>
      </Card>
      </div>
    </PrivateRoute>
  );
}
