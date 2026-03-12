import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import ApiConfig from "@/components/ApiConfig.jsx";
import ChatWindow from "@/components/ChatWindow.jsx";
import { Button } from "@/components/ui/button.jsx";

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <div className="min-h-full bg-background text-foreground">
      <header className="sticky top-0 z-10 border-b border-white/10 bg-black/40 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2">
            <div className="h-7 w-7 rounded-md bg-white/10 ring-1 ring-white/15" />
            <span className="text-sm font-semibold tracking-wide">
              SavageBot AI
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              className="md:hidden"
              onClick={() => setSidebarOpen((v) => !v)}
            >
              {sidebarOpen ? "Hide" : "Show"} Sidebar
            </Button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-6xl gap-4 px-4 py-6">
        <main className="flex-1">
          <div className="mx-auto w-full max-w-4xl">
            <ChatWindow />
          </div>
        </main>

        <AnimatePresence initial={false}>
          {sidebarOpen ? (
            <motion.aside
              key="sidebar"
              initial={{ x: 24, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 24, opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="hidden w-[360px] shrink-0 md:block"
            >
              <ApiConfig />
            </motion.aside>
          ) : null}
        </AnimatePresence>
      </div>
    </div>
  );
}

