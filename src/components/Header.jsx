// src/components/Header.jsx - REPLACE with this:
import { Button } from './ui/button.jsx'
import { Menu, Sparkles } from 'lucide-react'

export function Header({ sidebarOpen, setSidebarOpen }) {
  return (
    <header className="border-b border-white/10 bg-black/70 backdrop-blur-md sticky top-0 z-40">
      <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-r from-orange-500 to-red-600 rounded-xl flex items-center justify-center shadow-lg">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-orange-500 to-red-500 bg-clip-text text-transparent">
              SavageBot AI
            </h1>
            <p className="text-xs text-gray-400">Roast or Teach 🔥</p>
          </div>
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="lg:hidden"
          onClick={() => setSidebarOpen(true)}
        >
          <Menu className="w-5 h-5" />
        </Button>
      </div>
    </header>
  )
}
