import { navItems } from '../config/navigation'

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export function isUuid(value: string): boolean {
  return UUID_RE.test(value)
}

export type SimuladoBreadcrumbPage = 'quiz' | 'resultado' | 'redacao' | 'topicos'

export type SimuladoBreadcrumbContext = {
  attemptId: string
  page: SimuladoBreadcrumbPage
}

const SIMULADO_PAGE_LABEL: Record<SimuladoBreadcrumbPage, string> = {
  quiz: 'Em andamento',
  resultado: 'Resultado',
  redacao: 'Redação',
  topicos: 'Tópicos',
}

export function parseSimuladoBreadcrumb(pathname: string): SimuladoBreadcrumbContext | null {
  if (!pathname.startsWith('/simulados')) return null

  const rest = pathname.slice('/simulados'.length).replace(/^\//, '')
  if (!rest) return null

  const parts = rest.split('/').filter(Boolean)
  if (parts[0] === 'topicos') {
    return null
  }

  if (!isUuid(parts[0] ?? '')) {
    return null
  }

  const attemptId = parts[0]
  if (parts.length === 1) {
    return { attemptId, page: 'quiz' }
  }

  const sub = parts[1]
  if (sub === 'resultado') return { attemptId, page: 'resultado' }
  if (sub === 'redacao') return { attemptId, page: 'redacao' }

  return null
}

export function formatAttemptBreadcrumbTitle(
  attempt: {
    attemptTitle?: string
    exam_year?: number | null
    disciplineLabel?: string
    discipline?: string
  },
): string {
  const title =
    attempt.attemptTitle ?? (attempt.exam_year ? `ENEM ${attempt.exam_year}` : 'Simulado')
  const discipline = attempt.disciplineLabel ?? attempt.discipline
  return discipline ? `${title} — ${discipline}` : title
}

export function buildSimuladoBreadcrumbDetail(
  page: SimuladoBreadcrumbPage | 'topicos',
  attemptTitle?: string | null,
): string {
  const pageLabel = SIMULADO_PAGE_LABEL[page]
  if (attemptTitle) {
    return `${pageLabel} · ${attemptTitle}`
  }
  return pageLabel
}

export type AppBreadcrumb = {
  section: string
  detail?: string
}

export function breadcrumbFromPathname(pathname: string): AppBreadcrumb {
  const matchNav = navItems.find(
    (item) => item.path === pathname || (item.path !== '/' && pathname.startsWith(item.path)),
  )

  if (!matchNav) {
    return { section: 'App' }
  }

  const section = matchNav.label

  if (pathname === matchNav.path) {
    return { section }
  }

  if (matchNav.path === '/simulados') {
    const rest = pathname.slice('/simulados'.length).replace(/^\//, '')
    if (!rest) return { section }

    const parts = rest.split('/').filter(Boolean)
    if (parts[0] === 'topicos') {
      return { section, detail: SIMULADO_PAGE_LABEL.topicos }
    }

    const sim = parseSimuladoBreadcrumb(pathname)
    if (sim) {
      return { section, detail: buildSimuladoBreadcrumbDetail(sim.page) }
    }

    return { section, detail: undefined }
  }

  const tail = pathname.slice(matchNav.path.length).replace(/^\//, '')
  if (!tail) return { section }

  const segments = tail.split('/').filter(Boolean).map((segment) => {
    if (isUuid(segment)) return null
    return segment.replace(/-/g, ' ')
  })

  const human = segments.filter(Boolean).join(' · ')
  return human ? { section, detail: human } : { section }
}