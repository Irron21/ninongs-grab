import { useEffect, useMemo, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { ChevronsLeft, ChevronsRight, Fuel, LogOut, Menu, Upload, UserCircle2, X } from 'lucide-react';
import logo from '@assets/ninongs-icon.jpg';
import { NAV_ITEMS, ROLE_LABEL, type NavItem } from './navigation';
import { useSettings } from './SettingsContext';
import { FLEET } from '@/lib/thresholds';
import { ShiftLogUploadDialog } from './ShiftLogUploadDialog';

const COLLAPSE_KEY = 'ninongs_rail_collapsed';

/** Rail sections make the Hub-and-Spoke structure visible in the navigation itself. */
const SECTIONS: { title: string; items: NavItem['id'][] }[] = [
  { title: 'Summary', items: ['overview'] },
  { title: 'Detection Hub', items: ['auditor'] },
  { title: 'Diagnostic Spokes', items: ['drivers', 'vehicles', 'routes'] },
  { title: 'Administration', items: ['registry'] },
];

export default function AppShell() {
  const { pathname } = useLocation();
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem(COLLAPSE_KEY) === '1');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);

  const active = useMemo(() => NAV_ITEMS.find((n) => pathname.startsWith(n.path)) ?? NAV_ITEMS[0], [pathname]);

  useEffect(() => { localStorage.setItem(COLLAPSE_KEY, collapsed ? '1' : '0'); }, [collapsed]);
  useEffect(() => { setMobileOpen(false); }, [pathname]);
  useEffect(() => { document.title = `${active.label} · ${FLEET.name}`; }, [active]);

  return (
    <div className="flex h-full overflow-hidden">
      {/* Desktop rail */}
      <aside
        className={`hidden shrink-0 border-r border-line bg-surface transition-[width] duration-200 lg:flex lg:flex-col ${collapsed ? 'w-[76px]' : 'w-64'}`}
        aria-label="Primary navigation"
      >
        <RailContent collapsed={collapsed} />
        <button
          type="button"
          onClick={() => setCollapsed((c) => !c)}
          className="flex items-center gap-2 border-t border-line px-5 py-3 text-xs font-medium text-ink-muted hover:bg-canvas"
          aria-label={collapsed ? 'Expand navigation' : 'Collapse navigation'}
        >
          {collapsed ? <ChevronsRight size={16} /> : <><ChevronsLeft size={16} /> Collapse</>}
        </button>
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
          <div className="absolute inset-0 bg-ink/40" onClick={() => setMobileOpen(false)} />
          <aside className="absolute inset-y-0 left-0 flex w-72 flex-col bg-surface shadow-xl">
            <button type="button" onClick={() => setMobileOpen(false)} className="absolute right-3 top-3 rounded p-1 text-ink-muted hover:bg-canvas" aria-label="Close navigation">
              <X size={20} />
            </button>
            <RailContent collapsed={false} />
          </aside>
        </div>
      )}

      {/* Main column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center gap-3 border-b border-line bg-surface px-4 py-3 lg:px-6">
          <button type="button" className="rounded p-1.5 text-ink-muted hover:bg-canvas lg:hidden" onClick={() => setMobileOpen(true)} aria-label="Open navigation">
            <Menu size={20} />
          </button>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="hidden text-[11px] font-semibold uppercase tracking-wider text-ink-subtle sm:inline">{ROLE_LABEL[active.role]}</span>
              <span className="hidden text-ink-subtle sm:inline">·</span>
              <h1 className="truncate text-base font-semibold text-ink lg:text-lg">{active.label}</h1>
            </div>
            <p className="hidden truncate text-xs text-ink-muted md:block">{active.question}</p>
          </div>
          <FuelPriceInput />
          <button
            type="button"
            onClick={() => setUploadOpen(true)}
            className="hidden items-center gap-1.5 rounded-md bg-ink px-3 py-1.5 text-sm font-medium text-white hover:bg-ink/90 sm:flex"
          >
            <Upload size={15} /> Upload Shift Log
          </button>
          <Clock />
          <ProfileMenu />
        </header>

        <main className="min-h-0 flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>

      <ShiftLogUploadDialog open={uploadOpen} onClose={() => setUploadOpen(false)} />
    </div>
  );
}

function RailContent({ collapsed }: { collapsed: boolean }) {
  return (
    <>
      <div className={`flex items-center gap-3 px-4 py-4 ${collapsed ? 'justify-center' : ''}`}>
        <img src={logo} alt="" className="h-10 w-10 rounded-lg object-cover" />
        {!collapsed && (
          <div className="leading-tight">
            <div className="text-sm font-semibold text-ink">Ninong&rsquo;s Calamba Grab</div>
            <div className="text-[11px] text-ink-muted">15 × Toyota Vios · ₱800 boundary</div>
          </div>
        )}
      </div>
      <nav className="flex-1 overflow-y-auto px-3 pb-4">
        {SECTIONS.map((section, si) => (
          <div key={section.title} className={si ? 'mt-4' : ''}>
            {collapsed ? (
              si > 0 && <div className="mx-3 mb-3 border-t border-line" />
            ) : (
              <div className="px-3 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-ink-subtle">{section.title}</div>
            )}
            <ul className="space-y-1">
              {section.items.map((id) => {
                const item = NAV_ITEMS.find((n) => n.id === id)!;
                const Icon = item.icon;
                return (
                  <li key={id}>
                    <NavLink
                      to={item.path}
                      title={collapsed ? item.label : undefined}
                      className={({ isActive }) =>
                        `group flex items-center rounded-lg text-sm font-medium transition-colors ${
                          collapsed ? 'flex-col gap-1 px-1 py-2 text-[10px]' : 'gap-3 px-3 py-2'
                        } ${isActive ? 'bg-accent-bg text-accent' : 'text-ink-muted hover:bg-canvas hover:text-ink'}`
                      }
                    >
                      <Icon size={collapsed ? 22 : 18} strokeWidth={1.8} />
                      <span className={collapsed ? 'leading-none' : 'truncate'}>{collapsed ? item.shortLabel : item.label}</span>
                      {!collapsed && item.role === 'hub' && (
                        <span className="ml-auto rounded bg-ink px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-white">Hub</span>
                      )}
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
    </>
  );
}

function FuelPriceInput() {
  const { fuelPricePhp, setFuelPricePhp } = useSettings();
  return (
    <label
      className="hidden items-center gap-1.5 rounded-md border border-line bg-canvas px-2.5 py-1.5 text-sm md:flex"
      title="Fleet gasoline price — grounds every fuel-cost estimate (PHP)"
    >
      <Fuel size={15} className="text-ink-muted" />
      <span className="text-ink-muted">₱</span>
      <input
        type="number"
        step={0.5}
        min={30}
        max={200}
        value={fuelPricePhp}
        onChange={(e) => setFuelPricePhp(Number(e.target.value))}
        className="w-14 bg-transparent font-medium tabular-nums text-ink outline-none"
        aria-label="Fuel price per liter in PHP"
      />
      <span className="text-ink-muted">/L</span>
    </label>
  );
}

/** Isolated so the per-second tick never re-renders the shell or the active view. */
function Clock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(id);
  }, []);
  return (
    <div className="hidden text-right leading-tight xl:block">
      <div className="text-xs font-medium text-ink">{now.toLocaleTimeString('en-PH', { hour: '2-digit', minute: '2-digit' })}</div>
      <div className="text-[11px] text-ink-muted">{now.toLocaleDateString('en-PH', { weekday: 'short', month: 'short', day: 'numeric' })}</div>
    </div>
  );
}

function ProfileMenu() {
  const { user, onLogout } = useSettings();
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const close = () => setOpen(false);
    window.addEventListener('click', close);
    return () => window.removeEventListener('click', close);
  }, [open]);
  return (
    <div className="relative">
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); setOpen((o) => !o); }}
        className="rounded-full p-1 text-ink-muted hover:bg-canvas"
        aria-label="User menu"
        aria-expanded={open}
      >
        <UserCircle2 size={26} strokeWidth={1.5} />
      </button>
      {open && (
        <div className="absolute right-0 z-40 mt-2 w-60 rounded-lg border border-line bg-surface p-3 shadow-lg" onClick={(e) => e.stopPropagation()}>
          <div className="text-sm font-semibold text-ink">{user?.fullName ?? user?.firstName ?? 'Operations Manager'}</div>
          <div className="text-xs text-ink-muted">{user?.role ?? 'Operations Manager'}</div>
          <div className="my-3 border-t border-line" />
          <button type="button" onClick={onLogout} className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm text-ink hover:bg-canvas">
            <LogOut size={15} /> Log out
          </button>
        </div>
      )}
    </div>
  );
}
