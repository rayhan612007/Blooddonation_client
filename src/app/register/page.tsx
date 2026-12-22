'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, ImagePlus, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { apiRequest, getApiErrorMessage } from '@/lib/api';
import { useAvatarUpload } from '@/lib/imgbb';
import { useAuth } from '@/providers/AuthProvider';
import { BLOOD_GROUPS } from '@/types/auth';
import { AuthShell } from '@/components/auth/AuthShell';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface GeoDistrict {
  id: string;
  name: string;
  bnName: string;
}

interface GeoUpazila {
  id: string;
  districtId: string;
  name: string;
  bnName: string;
}

function geoLabel(name: string, bnName?: string): string {
  return bnName ? `${name} (${bnName.trim()})` : name;
}

export default function RegisterPage() {
  const { register, user, isLoading } = useAuth();
  const router = useRouter();
  const { isUploading, error: uploadError, preview, upload } = useAvatarUpload();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [avatar, setAvatar] = useState('');
  const [bloodGroup, setBloodGroup] = useState('');
  const [districtId, setDistrictId] = useState('');
  const [upazilaId, setUpazilaId] = useState('');
  const [districts, setDistricts] = useState<GeoDistrict[]>([]);
  const [upazilas, setUpazilas] = useState<GeoUpazila[]>([]);
  const [geoLoading, setGeoLoading] = useState(true);
  const [geoError, setGeoError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadGeo() {
      try {
        const [districtResult, upazilaResult] = await Promise.all([
          apiRequest<GeoDistrict[]>('/geo/districts', { skipAuth: true }),
          apiRequest<GeoUpazila[]>('/geo/upazilas', { skipAuth: true }),
        ]);
        if (active) {
          setDistricts(districtResult);
          setUpazilas(upazilaResult);
        }
      } catch (error) {
        if (active) setGeoError(getApiErrorMessage(error, 'Unable to load location data'));
      } finally {
        if (active) setGeoLoading(false);
      }
    }

    loadGeo();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!isLoading && user && user.status === 'active') {
      router.replace('/dashboard');
    }
  }, [isLoading, user, router]);

  const districtUpazilas = useMemo(
    () => upazilas.filter((item) => item.districtId === districtId),
    [districtId, upazilas]
  );

  const selectedDistrictData = districts.find((item) => item.id === districtId);
  const selectedUpazilaData = districtUpazilas.find((item) => item.id === upazilaId);
  const selectedDistrict = selectedDistrictData?.name || '';
  const selectedUpazila = selectedUpazilaData?.name || '';
  const selectedLocation = [selectedDistrictData?.name, selectedUpazilaData?.name]
    .filter(Boolean)
    .join(', ');
  const displayImage = preview || avatar;

  const handleAvatarChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      const url = await upload(file);
      setAvatar(url);
    } catch {
      toast.error('Avatar upload failed');
    }
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setFormError('');

    if (password !== confirmPassword) {
      setFormError('Passwords do not match');
      return;
    }

    if (!selectedDistrict || !selectedUpazila) {
      setFormError('Please select a district and upazila');
      return;
    }

    setSubmitting(true);
    try {
      await register({
        name: name.trim(),
        email: email.trim(),
        password,
        avatar,
        bloodGroup,
        district: selectedDistrict,
        upazila: selectedUpazila,
      });
      toast.success('Account created successfully');
      router.replace('/dashboard');
    } catch (error) {
      const message = getApiErrorMessage(error, 'Unable to create account');
      setFormError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell>
      <Card className="w-full max-w-2xl rounded-3xl border-border/70 p-1 shadow-xl sm:p-2">
        <CardHeader className="space-y-1 px-5 pt-5 sm:px-6 sm:pt-6">
          <CardTitle className="text-2xl font-bold">Create an account</CardTitle>
          <CardDescription>Join the blood donation network</CardDescription>
        </CardHeader>

        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-6">
            {(formError || uploadError || geoError) && (
              <Alert variant="destructive">
                <AlertDescription>{formError || uploadError || geoError}</AlertDescription>
              </Alert>
            )}

            <div className="flex items-center gap-4">
              <Avatar className="h-16 w-16 border">
                {displayImage ? <AvatarImage src={displayImage} alt="Avatar preview" /> : null}
                <AvatarFallback className="bg-primary/10 text-primary text-lg font-semibold">
                  {name.trim().slice(0, 2).toUpperCase() || 'BD'}
                </AvatarFallback>
              </Avatar>
              <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-primary/40 bg-secondary/40 px-4 py-2 text-sm font-medium text-primary hover:bg-secondary">
                {isUploading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <ImagePlus className="h-4 w-4" />
                )}
                <span>{isUploading ? 'Uploading...' : 'Upload Avatar'}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  className="hidden"
                  disabled={isUploading}
                  onChange={handleAvatarChange}
                />
              </label>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="register-name">Full Name</Label>
                <Input
                  id="register-name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Your full name"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="register-email">Email</Label>
                <Input
                  id="register-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="register-password">Password</Label>
                <div className="relative">
                  <Input
                    id="register-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    minLength={8}
                    className="pr-10"
                    required
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    aria-pressed={showPassword}
                    onClick={() => setShowPassword((value) => !value)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-sm p-1 text-muted-foreground hover:text-foreground"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="register-confirm-password">Confirm Password</Label>
                <div className="relative">
                  <Input
                    id="register-confirm-password"
                    type={showConfirmPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    minLength={8}
                    className="pr-10"
                    required
                  />
                  <button
                    type="button"
                    aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                    aria-pressed={showConfirmPassword}
                    onClick={() => setShowConfirmPassword((value) => !value)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-sm p-1 text-muted-foreground hover:text-foreground"
                  >
                    {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-2">
                <Label>Blood Group</Label>
                <Select value={bloodGroup} onValueChange={(value) => setBloodGroup(value ?? '')} required>
                  <SelectTrigger>
                    <SelectValue placeholder="Select group" />
                  </SelectTrigger>
                  <SelectContent>
                    {BLOOD_GROUPS.map((group) => (
                      <SelectItem key={group} value={group}>
                        {group}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>District</Label>
                <Select
                  value={districtId}
                  disabled={geoLoading}
                  onValueChange={(value) => {
                    setDistrictId(value ?? '');
                    setUpazilaId('');
                  }}
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder={geoLoading ? 'Loading...' : 'Select district'}>
                      {(value: string | null) => {
                        if (!value) {
                          return (
                            <span className="text-muted-foreground">
                              {geoLoading ? 'Loading...' : 'Select district'}
                            </span>
                          );
                        }
                        const district = districts.find((item) => item.id === value);
                        return district ? geoLabel(district.name, district.bnName) : '';
                      }}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {districts.map((district) => (
                      <SelectItem key={district.id} value={district.id}>
                        {geoLabel(district.name, district.bnName)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Upazila</Label>
                <Select
                  value={upazilaId}
                  disabled={geoLoading || !districtId}
                  onValueChange={(value) => setUpazilaId(value ?? '')}
                  required
                >
                  <SelectTrigger>
                    <SelectValue
                      placeholder={!districtId ? 'Select district first' : 'Select upazila'}
                    >
                      {(value: string | null) => {
                        if (!value) {
                          return (
                            <span className="text-muted-foreground">
                              {!districtId ? 'Select district first' : 'Select upazila'}
                            </span>
                          );
                        }
                        const upazila = districtUpazilas.find((item) => item.id === value);
                        return upazila ? geoLabel(upazila.name, upazila.bnName) : '';
                      }}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {districtUpazilas.map((upazila) => (
                      <SelectItem key={upazila.id} value={upazila.id}>
                        {geoLabel(upazila.name, upazila.bnName)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <p className="text-sm text-muted-foreground">
              {selectedLocation ? (
                <>
                  Selected location: <span className="font-medium text-foreground">{selectedLocation}</span>
                </>
              ) : (
                'Select your district and upazila to see the location name here.'
              )}
            </p>
          </CardContent>

          <CardFooter className="mt-6 flex flex-col gap-4">
            <Button
              type="submit"
              className="w-full"
              disabled={submitting || isUploading || geoLoading || isLoading}
            >
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {submitting ? 'Creating account...' : 'Create account'}
            </Button>
            <p className="text-sm text-muted-foreground">
              Already registered?{' '}
              <Link href="/login" className="font-medium text-primary hover:underline">
                Log in
              </Link>
            </p>
          </CardFooter>
        </form>
      </Card>
    </AuthShell>
  );
}
