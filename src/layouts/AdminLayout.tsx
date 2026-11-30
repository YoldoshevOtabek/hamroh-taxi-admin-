import { useState, type ReactNode } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  Bus,
  LayoutDashboard,
  LogOut,
  Menu,
  Users,
  X,
  ClipboardList,
  MessageSquarePlus,
  MapPinned,
} from 'lucide-react'
import { useAuthStore } from '../store/authStore'

const nav = [
  { to: '/', label: 'Boshqaruv', icon: LayoutDashboard, end: true },
  { to: '/users', label: 'Foydalanuvchilar', icon: Users },
  { to: '/trips', label: 'E’lonlar', icon: Bus },
  { to: '/requests', label: 'Talablar', icon: ClipboardList },
  { to: '/feedback', label: 'Talab va takliflar', icon: MessageSquarePlus },
  { to: '/popular-routes', label: 'Ommabop yo‘nalishlar', icon: MapPinned },
] as const

const titles: Record<string, string> = {
  '/': 'Boshqaruv',
  '/users': 'Foydalanuvchilar',
  '/trips': 'E’lonlar',
  '/requests': 'Talablar',
  '/feedback': 'Talab va takliflar',
  '/popular-routes': 'Ommabop yo‘nalishlar',
}

export function AdminLayout() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const logout = useAuthStore((s) => s.logout)
  const navigate = useNavigate()
  const location = useLocation()
  const pageTitle = titles[location.pathname] ?? 'Admin'

  const onLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="flex min-h-screen">
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-[272px] flex-col bg-sidebar text-white shadow-2xl shadow-slate-900/20 transition-transform lg:static lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <SidebarInner onClose={() => setMobileOpen(false)}>
          <div className="px-4 pt-5">
            <div className="flex items-center rounded-2xl bg-white px-3 py-2">
              <img
                src="/hamrohtaxi-logo.png"
                alt="HamrohTaxi"
                className="h-8 w-auto object-contain object-left"
              />
            </div>
            <div className="mt-4 px-1">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                Admin console
              </p>
              <p className="mt-0.5 text-sm text-slate-300">Haydovchi va yo‘lovchilar</p>
            </div>
          </div>

          <nav className="mt-6 flex-1 space-y-1 px-3">
            {nav.map(({ to, label, icon: Icon, ...rest }) => (
              <NavLink
                key={to}
                to={to}
                end={'end' in rest ? rest.end : false}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? 'bg-primary text-white shadow-lg shadow-primary/25'
                      : 'text-slate-300 hover:bg-sidebar-hover hover:text-white'
                  }`
                }
              >
                <Icon className="h-[18px] w-[18px] shrink-0 opacity-90" />
                {label}
              </NavLink>
            ))}
          </nav>

          <div className="mt-auto border-t border-white/10 p-3">
            <div className="mb-2 rounded-xl bg-white/5 px-3 py-2.5">
              <p className="text-sm font-semibold text-white">Administrator</p>
              <p className="text-xs text-slate-400">HamrohTaxi boshqaruvi</p>
            </div>
            <button
              type="button"
              onClick={onLogout}
              className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-sm text-slate-300 transition hover:bg-white/5 hover:text-white"
            >
              <LogOut className="h-4 w-4" /> Chiqish
            </button>
          </div>
        </SidebarInner>
      </aside>

      {mobileOpen ? (
        <button
          type="button"
          aria-label="Yopish"
          className="fixed inset-0 z-30 bg-slate-950/50 backdrop-blur-[1px] lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-slate-200/80 bg-white/80 px-4 backdrop-blur-md lg:px-8">
          <button
            type="button"
            className="rounded-xl p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
            onClick={() => setMobileOpen(true)}
            aria-label="Menyu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <img
            src="/hamrohtaxi-logo.png"
            alt="HamrohTaxi"
            className="h-8 w-auto object-contain object-left lg:hidden"
          />
          <div className="hidden min-w-0 lg:block">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">
              HamrohTaxi
            </p>
            <p className="truncate text-sm font-semibold text-slate-800">{pageTitle}</p>
          </div>
          <span className="ml-auto inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-100">
            Live
          </span>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 p-4 pb-10 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

function SidebarInner({
  children,
  onClose,
}: {
  children: ReactNode
  onClose: () => void
}) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-end px-3 pt-3 lg:hidden">
        <button type="button" className="rounded-lg p-2 hover:bg-sidebar-hover" onClick={onClose}>
          <X className="h-5 w-5" />
        </button>
      </div>
      {children}
    </div>
  )
}
