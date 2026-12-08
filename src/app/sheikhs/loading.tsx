import React from "react";
import { CardGridSkeleton } from "@/components/Skeletons";

export default function SheikhsLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8 space-y-6">
      <div className="skeleton-shimmer h-40 w-full rounded-[2rem]" />
      <CardGridSkeleton count={6} />
    </div>
  );
}
