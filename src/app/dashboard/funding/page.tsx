import React, { Suspense } from 'react';
import { Loader2 } from 'lucide-react';
import { FundingContent } from '@/components/funding/FundingContent';

export default function DashboardFundingPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[300px] items-center justify-center">
          <Loader2 className="h-7 w-7 animate-spin text-primary" />
        </div>
      }
    >
      <FundingContent dashboard />
    </Suspense>
  );
}
