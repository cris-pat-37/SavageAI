export default function TypingIndicator() {
  return (
    <div className="flex items-center gap-1 text-xs text-white/60">
      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white/60" />
      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white/60 [animation-delay:120ms]" />
      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white/60 [animation-delay:240ms]" />
    </div>
  );
}

