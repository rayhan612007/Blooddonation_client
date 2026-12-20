import React, { Suspense } from 'react';
import { Loader2 } from 'lucide-react';
import { FundingContent } from '@/components/funding/FundingContent';
import { PrivateRoute } from '@/components/auth/PrivateRoute';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';

export default function FundingPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1 bg-muted/25">
        <PrivateRoute>
          <Suspense
            fallback={
              <div className="flex min-h-[300px] items-center justify-center">
                <Loader2 className="h-7 w-7 animate-spin text-primary" />
              </div>
            }
          >
            <FundingContent />
          </Suspense>
        </PrivateRoute>
      </main>
      <Footer />
    </div>
  );
}
