import { Menu } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BrandLogo } from '../ui/BrandLogo';

interface NavbarProps {
  onOpenDrawer: () => void;
}

export function Navbar({ onOpenDrawer }: NavbarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/85 dark:bg-slate-950/85 backdrop-blur-md">
      <div className="max-w-3xl mx-auto px-4 h-14 flex items-center gap-2.5">
        <button
          type="button"
          onClick={onOpenDrawer}
          aria-label="Open navigation menu"
          className="p-2 -ml-2 rounded-xl text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-colors"
        >
          <Menu size={22} />
        </button>

        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="group-hover:scale-105 transition-transform">
            <BrandLogo size="sm" />
          </div>
          <span className="font-bold text-base tracking-tight text-slate-900 dark:text-slate-100">
            SpendPulse
          </span>
        </Link>
      </div>
    </header>
  );
}
