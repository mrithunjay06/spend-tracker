import { useMemo } from 'react';
import {
  BarChart3,
  Home,
  ListOrdered,
  TrendingUp,
  User,
} from 'lucide-react';
import { NavLink, useLocation } from 'react-router-dom';

const PILL_ITEMS = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/transactions', label: 'Transactions', icon: ListOrdered, end: false },
  { to: '/analysis', label: 'Analysis', icon: BarChart3, end: false },
  { to: '/investments', label: 'Investments', icon: TrendingUp, end: false },
  { to: '/profile', label: 'Profile', icon: User, end: false },
] as const;

export function BottomPillNav() {
  const { pathname } = useLocation();

  const activeIndex = useMemo(() => {
    if (pathname === '/') return 0;
    if (pathname.startsWith('/transactions')) return 1;
    if (pathname.startsWith('/analysis')) return 2;
    if (pathname.startsWith('/investments')) return 3;
    if (pathname.startsWith('/profile') || pathname.startsWith('/settings')) {
      return 4;
    }
    return 0;
  }, [pathname]);

  return (
    <nav
      aria-label="Bottom pill navigation"
      className="fixed bottom-3 left-1/2 -translate-x-1/2 z-30 w-[calc(100%-1.5rem)] max-w-md pb-[env(safe-area-inset-bottom)] pointer-events-none"
    >
      <div className="pointer-events-auto relative grid grid-cols-5 items-center rounded-full p-1.5 bg-white dark:bg-slate-900 shadow-[0_10px_30px_rgba(0,0,0,0.26)]">
        {/* Fluid sliding active indicator */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-1.5 left-1.5 w-[calc((100%-0.75rem)/5)] rounded-full bg-emerald-500/15 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
          style={{
            transform: `translate3d(${activeIndex * 100}%, 0, 0)`,
          }}
        />

        {PILL_ITEMS.map(({ to, label, icon: Icon, end }, idx) => {
          const isActive = idx === activeIndex;
          return (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={`relative z-10 flex flex-col items-center justify-center gap-0.5 py-2 px-0.5 rounded-full transition-[transform,color] duration-200 active:scale-95 whitespace-nowrap ${
                isActive
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <Icon
                size={18}
                strokeWidth={isActive ? 2.3 : 1.9}
                className={`transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] will-change-transform ${
                  isActive ? 'scale-110 -translate-y-[1px]' : 'scale-100'
                }`}
              />
              <span
                className={`text-[9.5px] sm:text-[10.5px] leading-tight tracking-tight transition-opacity duration-200 whitespace-nowrap ${
                  isActive ? 'font-bold opacity-100' : 'font-medium opacity-85'
                }`}
              >
                {label}
              </span>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}
