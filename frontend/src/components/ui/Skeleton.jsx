import React from 'react';

export default function Skeleton({ className }) {
  return (
    <div className={`shimmer-pulse rounded-lg ${className}`} />
  );
}

export function MetricSkeleton() {
  return (
    <div className="premium-card p-6 flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <Skeleton className="w-24 h-4" />
        <Skeleton className="w-8 h-8 rounded-full" />
      </div>
      <div className="flex flex-col gap-2">
        <Skeleton className="w-16 h-8" />
        <Skeleton className="w-28 h-3.5" />
      </div>
    </div>
  );
}

export function ChartSkeleton() {
  return (
    <div className="premium-card p-6 flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Skeleton className="w-36 h-5" />
        <Skeleton className="w-48 h-3.5" />
      </div>
      <Skeleton className="w-full h-72 mt-4" />
    </div>
  );
}
