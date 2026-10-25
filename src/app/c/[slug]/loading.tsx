// Only shown on a true first load/deep link/hard refresh of this route —
// filter/sort changes are client-driven (CategoryPageBody.tsx) and never
// re-trigger this segment's Suspense boundary. Same skeleton shape as the
// old catalog's collections/[handle]/loading.tsx.
export default function CategoryLoading() {
  return (
    <div aria-busy="true" aria-label="Loading category">
      <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6">
        <div className="h-9 w-48 animate-pulse bg-neutral-200" />
        <div className="mt-3 h-3 w-32 animate-pulse bg-neutral-100" />
      </div>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="flex flex-col gap-10 lg:flex-row">
          <div className="w-full space-y-4 lg:w-56 lg:shrink-0">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-5 animate-pulse bg-neutral-100" />
            ))}
          </div>
          <div className="grid flex-1 grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="space-y-3">
                <div className="aspect-square animate-pulse bg-neutral-100" />
                <div className="h-3 w-2/3 animate-pulse bg-neutral-100" />
                <div className="h-3 w-1/3 animate-pulse bg-neutral-100" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
