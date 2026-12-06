'use client';

import { ErrorBox } from '@/components/Feedback';

export default function Error({ error, reset }) {
  return (
    <div className="mx-auto max-w-md py-16">
      <ErrorBox message={error?.message || 'Something went wrong while loading this page.'} onRetry={reset} />
    </div>
  );
}
