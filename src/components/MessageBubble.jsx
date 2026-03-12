import { cn } from "@/lib/utils.js";

export default function MessageBubble({ role = "assistant", children }) {
  const isUser = role === "user";
  return (
    <div
      className={cn(
        "glass w-fit max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed",
        isUser ? "ml-auto" : "mr-auto",
        isUser ? "border-white/25" : "border-white/15"
      )}
    >
      {children}
    </div>
  );
}

