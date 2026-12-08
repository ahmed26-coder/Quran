import React from "react";
import { AyahListSkeleton } from "@/components/Skeletons";

export default function QuranLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[300px_minmax(0,1fr)]">
        <div className="hidden lg:block skeleton-shimmer h-[72vh] rounded-3xl" />
        <AyahListSkeleton count={5} />
      </div>
    </div>
  );
}
