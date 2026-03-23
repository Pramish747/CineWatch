const SkeletonCard = () => (
  <div className="rounded-xl overflow-hidden" style={{ background: "var(--bg-card)" }}>
    <div className="skeleton h-44 w-full" />
    <div className="p-3 space-y-2">
      <div className="skeleton h-4 w-3/4" />
      <div className="skeleton h-3 w-1/3" />
    </div>
  </div>
);

export const SkeletonRow = ({ count = 5 }) => (
  <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mt-4">
    {Array.from({ length: count }).map((_, i) => (
      <SkeletonCard key={i} />
    ))}
  </div>
);

export default SkeletonCard;
