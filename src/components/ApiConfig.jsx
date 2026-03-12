import ModelSelector from "@/components/ModelSelector.jsx";
import ComingSoon from "@/components/ComingSoon.jsx";
import { Input } from "@/components/ui/input.jsx";
import { Separator } from "@/components/ui/separator.jsx";

export default function ApiConfig() {
  return (
    <div className="glass rounded-2xl p-4">
      <div className="flex items-center justify-between">
        <div className="text-sm font-semibold">Settings</div>
        <div className="text-[10px] tracking-wide text-white/50">BETA</div>
      </div>

      <Separator className="my-3" />

      <div className="space-y-4">
        <div className="space-y-2">
          <div className="text-xs font-medium text-white/80">API Key</div>
          <Input type="password" placeholder="sk-..." />
          <div className="text-[11px] text-white/50">
            Stored locally (implementation coming next).
          </div>
        </div>

        <div className="space-y-2">
          <div className="text-xs font-medium text-white/80">Model</div>
          <ModelSelector />
        </div>

        <Separator className="my-2" />

        <div className="grid gap-3">
          <ComingSoon title="System Prompt" />
          <ComingSoon title="Streaming Controls" />
          <ComingSoon title="Conversation Memory" />
        </div>
      </div>
    </div>
  );
}

