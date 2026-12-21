'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Download, Droplet, Loader2, Mail, MapPin, Search } from 'lucide-react';
import { toast } from 'sonner';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { apiRequest, getApiErrorMessage } from '@/lib/api';
import { BLOOD_GROUPS } from '@/types/auth';
import { AuthUser } from '@/types';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
}

interface GeoUpazila {
  id: string;
  districtId: string;
  name: string;
}

interface DonorSearchResponse {
  donors: AuthUser[];
  total: number;
  page: number;
  totalPages: number;
}

export default function SearchDonorsPage() {
  const [bloodGroup, setBloodGroup] = useState('');
  const [districtId, setDistrictId] = useState('');
  const [upazilaId, setUpazilaId] = useState('');
  const [districts, setDistricts] = useState<GeoDistrict[]>([]);
  const [upazilas, setUpazilas] = useState<GeoUpazila[]>([]);
  const [geoLoading, setGeoLoading] = useState(true);
  const [geoError, setGeoError] = useState('');

  const [donors, setDonors] = useState<AuthUser[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [hasSearched, setHasSearched] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadGeo() {
      try {
        const [districtRes, upazilaRes] = await Promise.all([
          apiRequest<GeoDistrict[]>('/geo/districts', { skipAuth: true }),
          apiRequest<GeoUpazila[]>('/geo/upazilas', { skipAuth: true }),
        ]);
        if (active) {
          setDistricts(districtRes);
          setUpazilas(upazilaRes);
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

  const districtUpazilas = useMemo(
    () => upazilas.filter((u) => u.districtId === districtId),
    [districtId, upazilas]
  );

  const selectedDistrict = districts.find((d) => d.id === districtId)?.name || '';
  const selectedUpazila = districtUpazilas.find((u) => u.id === upazilaId)?.name || '';

  const runSearch = async (targetPage: number) => {
    if (!bloodGroup && !selectedDistrict && !selectedUpazila) {
      toast.error('Please select at least one search filter');
      return;
    }

    setLoading(true);
    setHasSearched(true);
    try {
      const params = new URLSearchParams({
        page: String(targetPage),
        limit: '9',
      });
      if (bloodGroup) params.set('bloodGroup', bloodGroup);
      if (selectedDistrict) params.set('district', selectedDistrict);
      if (selectedUpazila) params.set('upazila', selectedUpazila);

      const data = await apiRequest<DonorSearchResponse>(
        `/donors/search?${params.toString()}`,
        { skipAuth: true }
      );
      setDonors(data.donors);
      setTotal(data.total);
      setPage(data.page);
      setTotalPages(data.totalPages);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Search failed');
      setDonors([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    await runSearch(1);
  };

  const handleDownloadPdf = () => {
    if (donors.length === 0) return;
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text('RoktoSetu - Blood Donor Search Results', 14, 18);
    doc.setFontSize(10);
    doc.text(
      `Filters: Blood Group=${bloodGroup || 'All'} | District=${selectedDistrict || 'All'} | Upazila=${selectedUpazila || 'All'}`,
      14,
      26
    );

    autoTable(doc, {
      startY: 32,
      head: [['Name', 'Blood Group', 'Email', 'District', 'Upazila']],
      body: donors.map((d) => [
        d.name,
        d.bloodGroup || '-',
        d.email,
        d.district || '-',
        d.upazila || '-',
      ]),
    });

    doc.save('donor-search-results.pdf');
    toast.success('Donor list downloaded as PDF');
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <section className="page-hero">
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-14 lg:px-8">
            <div className="max-w-2xl space-y-3">
              <span className="section-kicker w-fit">
                <Search className="h-3.5 w-3.5" />
                Find a donor
              </span>
              <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
                Search blood donors <span className="text-primary">near you</span>
              </h1>
              <p className="text-base leading-relaxed text-muted-foreground">
                Filter by blood group and location to quickly connect with available donors across Bangladesh.
              </p>
            </div>
          </div>
        </section>

        <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
          <Card className="rounded-3xl border-border/70 bg-white/85 shadow-[0_10px_35px_rgba(15,23,42,0.05)] backdrop-blur">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg font-semibold tracking-tight">Donor Filter</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {geoError && (
                <Alert variant="destructive">
                  <AlertDescription>{geoError}</AlertDescription>
                </Alert>
              )}

              <form
                onSubmit={handleSearch}
                className="grid items-end gap-4 sm:grid-cols-2 lg:grid-cols-4"
              >
                <div className="space-y-2">
                  <Label>Blood Group</Label>
                  <Select value={bloodGroup} onValueChange={(val) => setBloodGroup(val || '')}>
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

                <div className="space-y-2">
                  <Label>District</Label>
                  <Select
                    value={districtId}
                    disabled={geoLoading}
                    onValueChange={(val) => {
                      setDistrictId(val || '');
                      setUpazilaId('');
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder={geoLoading ? 'Loading...' : 'Select district'} />
                    </SelectTrigger>
                    <SelectContent>
                      {districts.map((d) => (
                        <SelectItem key={d.id} value={d.id}>
                          {d.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Upazila</Label>
                  <Select
                    value={upazilaId}
                    onValueChange={(val) => setUpazilaId(val || '')}
                    disabled={geoLoading || !districtId}
                  >
                    <SelectTrigger>
                      <SelectValue
                        placeholder={districtId ? 'Select upazila' : 'Pick district first'}
                      />
                    </SelectTrigger>
                    <SelectContent>
                      {districtUpazilas.map((u) => (
                        <SelectItem key={u.id} value={u.id}>
                          {u.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <Button type="submit" className="h-10 w-full gap-2 rounded-xl" disabled={loading || geoLoading}>
                  {loading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Search className="h-4 w-4" />
                  )}
                  Search Donors
                </Button>
              </form>
            </CardContent>
          </Card>

          {!hasSearched ? (
            <Card className="rounded-3xl border-dashed border-primary/20 bg-white/60 p-12 text-center shadow-sm">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <Search className="h-6 w-6" />
              </div>
              <p className="text-lg font-semibold text-foreground">
                Ready to find a lifesaving match
              </p>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
                Choose a blood group, district, or upazila and we&apos;ll show available donors here.
              </p>
            </Card>
          ) : (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-xl font-bold text-foreground">
                  {loading
                    ? 'Searching donors...'
                    : `Found ${total} donor${total === 1 ? '' : 's'}`}
                </h2>
                {!loading && donors.length > 0 && (
                  <Button variant="outline" onClick={handleDownloadPdf} className="gap-2 rounded-full">
                    <Download className="h-4 w-4" />
                    Download PDF
                  </Button>
                )}
              </div>

              {loading ? (
                <div className="flex min-h-[200px] items-center justify-center">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : donors.length === 0 ? (
                <Card className="rounded-3xl p-12 text-center shadow-sm">
                  <p className="text-lg font-semibold text-foreground">
                    No matching donors found
                  </p>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Try broadening your upazila or district selection.
                  </p>
                </Card>
              ) : (
                <>
                  <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {donors.map((donor) => {
                      const avatarUrl = donor.avatar || donor.image;
                      return (
                        <Card
                          key={donor.id}
                          className="group flex h-full flex-col justify-between rounded-3xl border-border/70 bg-white/85 shadow-[0_8px_30px_rgba(15,23,42,0.05)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_45px_rgba(15,23,42,0.10)]"
                        >
                          <CardHeader className="flex flex-row items-center justify-between gap-3 pb-3">
                            <div className="flex items-center gap-3">
                              <Avatar className="h-12 w-12 ring-2 ring-primary/10">
                                {avatarUrl ? <AvatarImage src={avatarUrl} alt={donor.name} /> : null}
                                <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                                  {donor.name.slice(0, 2).toUpperCase()}
                                </AvatarFallback>
                              </Avatar>
                              <div>
                                <CardTitle className="text-base font-bold tracking-tight">
                                  {donor.name}
                                </CardTitle>
                                <p className="text-xs capitalize text-muted-foreground">
                                  {donor.role}
                                </p>
                              </div>
                            </div>
                            <Badge className="gap-1 rounded-full bg-primary px-2.5 py-1 text-primary-foreground shadow-sm">
                              <Droplet className="h-3 w-3" />
                              {donor.bloodGroup || 'N/A'}
                            </Badge>
                          </CardHeader>
                          <CardContent className="space-y-3 text-sm text-muted-foreground">
                            <div className="flex items-center gap-2.5 rounded-xl bg-muted/50 px-3 py-2">
                              <MapPin className="h-4 w-4 shrink-0 text-primary" />
                              <span className="truncate">
                                {donor.upazila || '-'}, {donor.district || '-'}
                              </span>
                            </div>
                            <div className="flex items-center gap-2.5 px-1">
                              <Mail className="h-4 w-4 shrink-0 text-primary" />
                              <span className="truncate">{donor.email}</span>
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>

                  {totalPages > 1 && (
                    <div className="mt-6 flex items-center justify-center gap-3">
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={page <= 1}
                        onClick={() => runSearch(page - 1)}
                      >
                        Previous
                      </Button>
                      <span className="text-xs font-medium text-muted-foreground">
                        Page {page} of {totalPages}
                      </span>
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={page >= totalPages}
                        onClick={() => runSearch(page + 1)}
                      >
                        Next
                      </Button>
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
