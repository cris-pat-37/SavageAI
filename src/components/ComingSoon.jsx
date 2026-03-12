export default function ComingSoon({ title = "Coming Soon" }) {
  return (
    <div className="glass rounded-xl p-4">
      <div className="text-sm font-medium">{title}</div>
      <div className="mt-1 text-xs text-white/60">
        This section will be implemented next.
      </div>
    </div>
  );
}

