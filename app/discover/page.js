import { Suspense } from 'react';
import DiscoverClient from '@/components/DiscoverClient';
import { GridSkeleton } from '@/components/Feedback';

export const metadata = { title: 'Discover — CINEVIBE' };

export default function DiscoverPage() {
  return (
    <Suspense fallback={<GridSkeleton />}>
      <DiscoverClient />
    </Suspense>
  );
}
