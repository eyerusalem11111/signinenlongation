import React from 'react';

interface DashboardSkeletonProps {
  variant?: 'admin' | 'parent' | 'tutor' | 'website' | 'desk';
}

export const DashboardSkeleton: React.FC<DashboardSkeletonProps> = ({ variant = 'admin' }) => {
  if (variant === 'desk') {
    return (
      <div className="space-y-4 animate-pulse w-full" aria-busy="true" aria-label="Loading desk">
        <div className="rounded-2xl bg-[#004AAD] p-4 sm:p-5 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white/25 shrink-0" />
          <div className="space-y-2 flex-1 min-w-0">
            <div className="h-4 w-56 max-w-full rounded bg-white/30" />
            <div className="h-3 w-72 max-w-full rounded bg-white/20" />
          </div>
        </div>
        <div className="rounded-2xl border-2 border-[#004AAD]/20 bg-white p-4 space-y-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-16 rounded-xl border border-[#004AAD]/15 p-3 flex items-center justify-between gap-3">
              <div className="space-y-2 flex-1 min-w-0">
                <div className="h-3.5 w-1/2 rounded bg-[#004AAD]/20" />
                <div className="h-2.5 w-2/3 rounded bg-[#004AAD]/10" />
              </div>
              <div className="h-7 w-20 rounded-full bg-[#004AAD]/15 shrink-0" />
            </div>
          ))}
        </div>
      </div>
    );
  }
  if (variant === 'website') {
    return (
      <div className="space-y-6 animate-pulse" aria-busy="true" aria-label="Loading page content">
        <div className="rounded-3xl border-2 border-[#004AAD]/20 bg-white p-6 sm:p-10 space-y-4">
          <div className="h-5 w-44 rounded-lg bg-[#004AAD]/15" />
          <div className="h-10 w-3/4 rounded-xl bg-[#004AAD]/20" />
          <div className="h-4 w-2/3 rounded-lg bg-[#004AAD]/10" />
          <div className="flex gap-3 pt-2">
            <div className="h-11 w-40 rounded-xl bg-[#004AAD]/25" />
            <div className="h-11 w-40 rounded-xl border-2 border-[#004AAD]/25 bg-white" />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-40 rounded-2xl border border-[#004AAD]/15 bg-white p-5 space-y-3">
              <div className="h-4 w-28 rounded bg-[#004AAD]/15" />
              <div className="h-3 w-full rounded bg-[#004AAD]/10" />
              <div className="h-3 w-4/5 rounded bg-[#004AAD]/10" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-pulse" aria-busy="true" aria-label={`Loading ${variant} dashboard`}>
      {/* Top Profile & Role Header Shell */}
      <div className="rounded-2xl bg-[#004AAD] text-white p-5 sm:p-6 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-white/20 shrink-0" />
          <div className="space-y-2">
            <div className="h-5 w-48 rounded-lg bg-white/30" />
            <div className="h-3.5 w-32 rounded bg-white/20" />
          </div>
        </div>
        <div className="flex gap-2">
          <div className="h-9 w-28 rounded-xl bg-white/20" />
          <div className="h-9 w-28 rounded-xl bg-white/20" />
        </div>
      </div>

      {/* KPI Summary Cards Shell */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {[0, 1, 2, 3].map((idx) => (
          <div
            key={idx}
            className="rounded-2xl border-2 border-[#004AAD]/20 bg-white dark:bg-[#004AAD] p-4 space-y-2.5"
          >
            <div className="h-3 w-24 rounded bg-[#004AAD]/15 dark:bg-white/20" />
            <div className="h-7 w-16 rounded-lg bg-[#004AAD]/25 dark:bg-white/30" />
            <div className="h-2.5 w-32 rounded bg-[#004AAD]/10 dark:bg-white/15" />
          </div>
        ))}
      </div>

      {/* Desk Navigation Tabs & Table Shell */}
      <div className="rounded-2xl border-2 border-[#004AAD]/20 bg-white dark:bg-[#004AAD] p-4 sm:p-6 space-y-4">
        <div className="flex flex-wrap gap-2 pb-3 border-b border-[#004AAD]/15 dark:border-white/20">
          {[0, 1, 2, 3, 4].map((tIdx) => (
            <div key={tIdx} className="h-9 w-28 rounded-xl bg-[#004AAD]/15 dark:bg-white/20" />
          ))}
        </div>
        <div className="space-y-3">
          {[0, 1, 2, 3].map((rIdx) => (
            <div
              key={rIdx}
              className="h-16 rounded-xl border border-[#004AAD]/15 dark:border-white/20 bg-white dark:bg-[#004AAD]/60 p-3 flex items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3 flex-1">
                <div className="w-10 h-10 rounded-xl bg-[#004AAD]/15 dark:bg-white/20 shrink-0" />
                <div className="space-y-2 flex-1 max-w-md">
                  <div className="h-3.5 w-2/3 rounded bg-[#004AAD]/20 dark:bg-white/25" />
                  <div className="h-2.5 w-1/2 rounded bg-[#004AAD]/10 dark:bg-white/15" />
                </div>
              </div>
              <div className="h-8 w-24 rounded-lg bg-[#004AAD]/15 dark:bg-white/20 shrink-0" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
