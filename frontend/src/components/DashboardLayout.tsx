import { useEffect, useMemo, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { navItems } from '../config/navigation'
import { useAuth } from '../contexts/AuthContext'
import { LayoutSidebarProvider } from '../contexts/LayoutSidebarContext'
import {
  SimulationQuizProvider,
  useSimulationQuizSidebarState,
} from '../contexts/SimulationQuizContext'
import { ChevronRight, ChevronsLeft, ChevronsRight, LogOut } from 'lucide-react'
import { BrandMark } from './ui/BrandMark'
import { Button } from './ui/Button'
import { ThemeToggle } from './ui/ThemeToggle'
import {
  breadcrumbFromPathname,
  buildSimuladoBreadcrumbDetail,
  formatAttemptBreadcrumbTitle,
  parseSimuladoBreadcrumb,
} from '../lib/breadcrumb'
import { cn } from '../lib/cn'
import { fetchSimulation } from '../lib/simulations-api'

const SIDEBAR_COLLAPSED_KEY = 'enem-prep-sidebar-collapsed'

function readSidebarCollapsed(): boolean {
  try {
    return localStorage.getItem(SIDEBAR_COLLAPSED_KEY) === 'true'
  } catch {
    return false
  }
}

function navLinkClass(isActive: boolean, collapsed: boolean) {
  return cn(
    'rounded-md transition motion-reduce:transition-none',
    collapsed
      ? 'flex items-center justify-center p-2'
      : 'flex flex-col px-3 py-2.5',
    isActive
      ? 'bg-surface-overlay text-foreground'
      : 'text-muted hover:bg-surface-overlay hover:text-foreground',
    isActive && collapsed && 'ring-1 ring-border',
  )
}

/** Fixed sidebar + scrollable main (Dashboard, Simulados, Redação, active quiz). */
function isScrollLockedRoute(pathname: string): boolean {
  if (pathname === '/' || pathname === '/redacao' || pathname === '/tutor') return true
  return pathname.startsWith('/simulados')
}

function DashboardLayoutContent() {
  const { profile, session, signOut } = useAuth()
  const { pathname } = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(readSidebarCollapsed)
  const [attemptTitle, setAttemptTitle] = useState<string | null>(null)
  const quizSidebar = useSimulationQuizSidebarState()
  const scrollLockedShell = Boolean(quizSidebar) || isScrollLockedRoute(pathname)

  const simContext = useMemo(() => parseSimuladoBreadcrumb(pathname), [pathname])
  const baseBreadcrumb = useMemo(() => breadcrumbFromPathname(pathname), [pathname])

  const breadcrumb = useMemo(() => {
    if (simContext) {
      return {
        section: baseBreadcrumb.section,
        detail: buildSimuladoBreadcrumbDetail(simContext.page, attemptTitle),
      }
    }
    return baseBreadcrumb
  }, [baseBreadcrumb, simContext, attemptTitle])

  useEffect(() => {
    const attemptId = simContext?.attemptId
    const token = session?.access_token
    if (!attemptId || !token) {
      setAttemptTitle(null)
      return
    }

    let cancelled = false

    fetchSimulation(token, attemptId)
      .then((data) => {
        if (!cancelled) {
          setAttemptTitle(formatAttemptBreadcrumbTitle(data.attempt))
        }
      })
      .catch(() => {
        if (!cancelled) {
          setAttemptTitle(null)
        }
      })

    return () => {
      cancelled = true
    }
  }, [simContext?.attemptId, session?.access_token])

  useEffect(() => {
    try {
      localStorage.setItem(SIDEBAR_COLLAPSED_KEY, String(sidebarCollapsed))
    } catch {
      /* ignore quota / private mode */
    }
  }, [sidebarCollapsed])

  return (
    <LayoutSidebarProvider value={{ collapsed: sidebarCollapsed, setCollapsed: setSidebarCollapsed }}>
      <div
        className={cn(
          'relative flex min-h-dvh flex-col overflow-x-hidden bg-surface text-foreground',
          scrollLockedShell && 'lg:h-dvh lg:overflow-hidden',
        )}
      >
        {/* Desktop top bar */}
        <header className="hidden h-12 shrink-0 items-center justify-between gap-4 border-b border-border-subtle bg-surface-raised px-4 md:flex">
          <div className="flex min-w-0 items-center gap-2 text-sm text-muted">
            <span className="truncate font-medium text-foreground">ENEM Prep</span>
            <ChevronRight className="h-3.5 w-3.5 shrink-0 opacity-50" aria-hidden />
            <span className="truncate">{breadcrumb.section}</span>
            {breadcrumb.detail && (
              <>
                <ChevronRight className="h-3.5 w-3.5 shrink-0 opacity-50" aria-hidden />
                <span className="truncate">{breadcrumb.detail}</span>
              </>
            )}
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <ThemeToggle compact className="!p-1.5" />
            {profile && (
              <span className="max-w-[10rem] truncate text-sm text-muted-foreground">{profile.name}</span>
            )}
            <Button
              variant="ghost"
              size="sm"
              className="px-2"
              onClick={() => signOut()}
              aria-label="Sair"
              title="Sair"
            >
              <LogOut className="h-4 w-4" strokeWidth={2} aria-hidden />
            </Button>
          </div>
        </header>

        <div
          className={cn(
            'flex min-h-0 w-full flex-1',
            scrollLockedShell ? 'min-h-0 lg:overflow-hidden' : 'min-h-0',
          )}
        >
          <aside
            className={cn(
              'hidden shrink-0 flex-col overflow-hidden border-r border-border-subtle bg-surface-raised md:flex md:min-h-0 md:self-stretch',
              'transition-[width] duration-200 ease-out motion-reduce:transition-none',
              sidebarCollapsed ? 'w-14' : 'w-64',
              scrollLockedShell && 'lg:max-h-[calc(100dvh-3rem)]',
            )}
          >
            <div
              className={cn(
                'flex h-12 shrink-0 items-center border-b border-border-subtle',
                sidebarCollapsed ? 'justify-center px-2' : 'justify-between gap-2 px-4',
              )}
            >
              <BrandMark to="/" compact={sidebarCollapsed} className={sidebarCollapsed ? 'justify-center' : undefined} />
            </div>

            {!sidebarCollapsed && profile && (
              <p className="shrink-0 truncate border-b border-border-subtle px-4 py-2 text-xs text-muted">
                {profile.name}
              </p>
            )}

            <nav
              className={cn(
                'min-h-0 flex-1 space-y-0.5 overflow-y-auto',
                sidebarCollapsed ? 'p-2' : quizSidebar ? 'px-2 py-2' : 'p-3',
              )}
            >
              {navItems.map((item) => {
                const Icon = item.icon
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end={item.path === '/'}
                    title={sidebarCollapsed ? item.label : undefined}
                    aria-label={sidebarCollapsed ? item.label : undefined}
                    className={({ isActive }) => navLinkClass(isActive, sidebarCollapsed)}
                  >
                    {sidebarCollapsed ? (
                      <Icon className="h-5 w-5 shrink-0" strokeWidth={1.75} aria-hidden />
                    ) : (
                      <>
                        <span className="flex items-center gap-2.5">
                          <Icon className="h-5 w-5 shrink-0 opacity-90" strokeWidth={1.75} aria-hidden />
                          <span className="text-sm font-medium">{item.label}</span>
                        </span>
                        {!quizSidebar && (
                          <span className="mt-0.5 pl-7 text-xs leading-snug opacity-75">{item.description}</span>
                        )}
                      </>
                    )}
                  </NavLink>
                )
              })}
            </nav>

            <div className={cn('shrink-0 border-t border-border-subtle', sidebarCollapsed ? 'p-2' : 'p-3')}>
              <button
                type="button"
                className={cn(
                  'flex w-full items-center rounded-md text-muted transition hover:bg-surface-overlay hover:text-foreground',
                  sidebarCollapsed ? 'justify-center p-2' : 'gap-2 px-3 py-2 text-sm',
                )}
                onClick={() => setSidebarCollapsed((value) => !value)}
                aria-expanded={!sidebarCollapsed}
                aria-label={sidebarCollapsed ? 'Expandir menu' : 'Recolher menu'}
                title={sidebarCollapsed ? 'Expandir menu' : 'Recolher menu'}
              >
                {sidebarCollapsed ? (
                  <ChevronsRight className="h-5 w-5 shrink-0" strokeWidth={1.75} aria-hidden />
                ) : (
                  <>
                    <ChevronsLeft className="h-5 w-5 shrink-0" strokeWidth={1.75} aria-hidden />
                    <span className="font-medium">Recolher</span>
                  </>
                )}
              </button>
            </div>
          </aside>

          <div
            className={cn(
              'flex min-w-0 flex-1 flex-col',
              scrollLockedShell && 'lg:min-h-0 lg:overflow-hidden',
            )}
          >
            <header className="flex items-center justify-between gap-3 border-b border-border-subtle bg-surface-raised px-4 py-3 pt-[max(0.75rem,env(safe-area-inset-top))] md:hidden">
              <BrandMark to="/" compact />
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setMenuOpen((open) => !open)}
                aria-expanded={menuOpen}
                aria-label="Abrir menu"
              >
                Menu
              </Button>
            </header>

            {menuOpen && (
              <div className="border-b border-border-subtle bg-surface-raised p-4 md:hidden">
                <nav className="space-y-0.5">
                  {navItems.map((item) => {
                    const Icon = item.icon
                    return (
                      <NavLink
                        key={item.path}
                        to={item.path}
                        end={item.path === '/'}
                        onClick={() => setMenuOpen(false)}
                        className={({ isActive }) =>
                          cn(
                            'flex items-center gap-2.5 rounded-md px-3 py-2',
                            isActive
                              ? 'bg-surface-overlay text-foreground'
                              : 'text-muted hover:bg-surface-overlay',
                          )
                        }
                      >
                        <Icon className="h-5 w-5 shrink-0" strokeWidth={1.75} aria-hidden />
                        <span className="text-sm font-medium">{item.label}</span>
                      </NavLink>
                    )
                  })}
                </nav>
                <ThemeToggle className="mt-4" />
                <Button variant="secondary" fullWidth className="mt-3" onClick={() => signOut()}>
                  Sair
                </Button>
              </div>
            )}

            <main
              className={cn(
                'min-w-0 flex-1 bg-surface px-3 sm:px-6 lg:px-8',
                sidebarCollapsed && 'md:[&>*]:mx-0 md:[&>*]:w-full md:[&>*]:max-w-none',
                scrollLockedShell && 'lg:min-h-0',
                quizSidebar
                  ? 'py-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:py-5 lg:flex lg:flex-col lg:overflow-hidden'
                  : scrollLockedShell
                    ? 'py-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:py-6 lg:overflow-y-auto'
                    : 'py-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:py-6',
              )}
            >
              <Outlet />
            </main>
          </div>
        </div>
      </div>
    </LayoutSidebarProvider>
  )
}

export function DashboardLayout() {
  return (
    <SimulationQuizProvider>
      <DashboardLayoutContent />
    </SimulationQuizProvider>
  )
}