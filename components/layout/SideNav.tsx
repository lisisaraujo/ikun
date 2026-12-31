'use client'

import { useEffect, useRef, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { useReducedMotion } from '@/lib/useReducedMotion'

const NAV_EASE = 'cubic-bezier(0.16, 1, 0.3, 1)'
const ITEM_SPREAD = 42
const SCROLL_COLLAPSE_THRESHOLD = 72
const COLLAPSE_ANIMATION_MS = 1050

const SECTIONS = [
  { id: 'home', label: 'Home', href: '/#hero' },
  { id: 'about', label: 'About', href: '/#about' },
  { id: 'projects', label: 'Projects', href: '/#projects', routePrefix: '/projects' },
  { id: 'calendar', label: 'Calendar', href: '/#calendar', routePrefix: '/calendar' },
  { id: 'ironu', label: 'Ìrònú', href: '/#ironu', routePrefix: '/ironu' },
  { id: 'contact', label: 'Contact', href: '/#contact' },
]

interface ProjectMenuItem {
  title: string
  slug: string
  year: number
}

type MenuRow =
  | { kind: 'year'; id: string; label: string; year: number; anchorIndex: number }
  | { kind: 'link'; id: string; label: string; href: string; itemIndex: number; year?: number }

interface SideNavProps {
  projectItems?: ProjectMenuItem[]
}

function getSectionElement(id: string) {
  return document.getElementById(id === 'home' ? 'hero' : id)
}

function getDocumentTop(el: HTMLElement) {
  return el.getBoundingClientRect().top + window.scrollY
}

export default function SideNav({ projectItems }: SideNavProps) {
  const pathname = usePathname()
  const router = useRouter()
  const isHome = pathname === '/'
  const isProjectRoute = pathname.startsWith('/projects/')
  const isEventRoute = pathname.startsWith('/events/')
  // The menu is fixed, so its colors must work on the page and on the black
  // footer. Brown disappears on the brown pages; off-white on the light one.
  const isBrownPage = pathname.startsWith('/calendar') || pathname.startsWith('/ironu')
  const menuTextColor = pathname === '/privacy' ? 'text-[#A06B43]' : 'text-[#F3F1EB]'
  const menuAccentColor = isBrownPage ? 'text-[#F3F1EB]' : 'text-[#A06B43]'
  const menuDotColor = isBrownPage ? 'bg-[#F3F1EB]' : 'bg-[#A06B43]'
  const isProjectMenu = isProjectRoute && projectItems !== undefined
  const activeProject = projectItems?.find((project) => `/projects/${project.slug}` === pathname)
  const [expandedProjectYear, setExpandedProjectYear] = useState<number | null>(activeProject?.year ?? null)
  const menuItems = isProjectMenu
    ? projectItems.map((project) => ({
      id: project.slug,
      label: project.title,
      href: `/projects/${project.slug}`,
    }))
    : SECTIONS
  const menuRows: MenuRow[] = isProjectMenu
    ? projectItems.reduce<MenuRow[]>((rows, project, index) => {
      if (index === 0 || projectItems[index - 1].year !== project.year) {
        rows.push({
          kind: 'year',
          id: `year-${project.year}`,
          label: String(project.year),
          year: project.year,
          anchorIndex: index,
        })
      }
      rows.push({
        kind: 'link',
        id: project.slug,
        label: project.title,
        href: `/projects/${project.slug}`,
        itemIndex: index,
        year: project.year,
      })
      return rows
    }, [])
    : SECTIONS.map((section, index) => ({ ...section, kind: 'link' as const, itemIndex: index }))
  const reducedMotion = useReducedMotion()
  const rootRef = useRef<HTMLDivElement>(null)
  const lastScrollYRef = useRef(0)
  const openRef = useRef(false)
  const expandedRef = useRef(isHome)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [open, setOpen] = useState(false)
  const [hovered, setHovered] = useState(false)
  const expanded = open || hovered
  const [collapseAnimating, setCollapseAnimating] = useState(false)
  const activeMenuIndex = isProjectMenu
    ? Math.max(0, menuItems.findIndex((item) => item.href === pathname))
    : currentIndex
  const activeMenuRowIndex = isProjectMenu
    ? menuRows.findIndex((row) => row.kind === 'link' && row.itemIndex === activeMenuIndex)
    : activeMenuIndex
  const visibleMenuRows = isProjectMenu
    ? menuRows.filter((row) => row.kind === 'year'
      ? expanded
      : expanded
        ? row.year === expandedProjectYear
        : row.itemIndex === activeMenuIndex)
    : menuRows
  const itemSpread = visibleMenuRows.length > 1
    ? Math.min(ITEM_SPREAD, 280 / (visibleMenuRows.length - 1))
    : ITEM_SPREAD
  const [prevExpanded, setPrevExpanded] = useState(expanded)
  if (prevExpanded !== expanded) {
    setPrevExpanded(expanded)
    if (!expanded) setCollapseAnimating(true)
  }

  useEffect(() => {
    openRef.current = open
  }, [open])

  useEffect(() => {
    expandedRef.current = expanded
    if (expanded) lastScrollYRef.current = window.scrollY
  }, [expanded])

  useEffect(() => {
    if (!collapseAnimating) return
    const timeout = setTimeout(() => setCollapseAnimating(false), COLLAPSE_ANIMATION_MS)
    return () => clearTimeout(timeout)
  }, [collapseAnimating])

  const [prevRouteKey, setPrevRouteKey] = useState(`${isHome}:${pathname}`)
  const routeKey = `${isHome}:${pathname}`
  if (prevRouteKey !== routeKey) {
    setPrevRouteKey(routeKey)
    setOpen(false)
    setExpandedProjectYear(activeProject?.year ?? null)
    if (!isHome && !isProjectMenu) {
      const idx = SECTIONS.findIndex((section) => (
        section.routePrefix && pathname.startsWith(section.routePrefix)
      ))
      setCurrentIndex(idx === -1 ? 0 : idx)
    }
  }

  useEffect(() => {
    if (!open) return
    function handlePointerDown(event: PointerEvent) {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('pointerdown', handlePointerDown)
    return () => document.removeEventListener('pointerdown', handlePointerDown)
  }, [open])

  useEffect(() => {
    if (!open) return
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [open])

  useEffect(() => {
    if (!open || typeof window === 'undefined') return
    if (!window.matchMedia('(max-width: 767px)').matches) return
    const original = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = original }
  }, [open])

  useEffect(() => {
    if (!isHome) return

    let raf = 0
    const update = () => {
      raf = 0
      const scrollDelta = Math.abs(window.scrollY - lastScrollYRef.current)

      const y = window.scrollY + window.innerHeight * 0.32
      let active = 0

      SECTIONS.forEach((section, index) => {
        const el = getSectionElement(section.id)
        if (el && y >= getDocumentTop(el)) active = index
      })

      if (expandedRef.current && scrollDelta > SCROLL_COLLAPSE_THRESHOLD) {
        if (openRef.current) setOpen(false)
        setHovered(false)
        lastScrollYRef.current = window.scrollY
      }

      setCurrentIndex((current) => current === active ? current : active)
    }

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }

    lastScrollYRef.current = window.scrollY
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [isHome])

  function navigateTo(index: number) {
    const section = menuItems[index]
    setOpen(false)
    setHovered(false)

    if (isProjectMenu) {
      if (section) router.push(section.href)
      return
    }

    if (isHome) {
      if (section.id === 'home') {
        window.scrollTo({ top: 0, behavior: 'instant' })
        return
      }

      const el = getSectionElement(section.id)
      if (el) {
        window.scrollTo({ top: getDocumentTop(el) + 1, behavior: 'instant' })
        return
      }
    }

    router.push(section.href)
  }

  function handleDesktopClick(index: number) {
    if (!expanded) {
      setOpen(true)
      return
    }
    navigateTo(index)
  }

  if (isEventRoute || (isProjectRoute && projectItems === undefined)) return null

  return (
    <div ref={rootRef}>
      <nav
        aria-label={isProjectMenu ? 'Project navigation' : 'Section navigation'}
        onMouseLeave={() => setHovered(false)}
        className="chrome-menu-line z-sidenav pointer-events-none fixed right-6 hidden h-[18rem] w-[17rem] md:block md:right-10 lg:right-14"
      >
        {menuRows.map((row) => {
          const isYear = row.kind === 'year'
          const itemIndex = isYear ? row.anchorIndex : row.itemIndex
          const isCurrent = !isYear && itemIndex === activeMenuIndex
          const rowPosition = visibleMenuRows.findIndex((visibleRow) => visibleRow.id === row.id)
          const rowVisible = rowPosition !== -1
          const expandedY = Math.max(0, rowPosition) * itemSpread
          const distanceFromCurrent = Math.abs(rowPosition - activeMenuRowIndex)
          const y = expanded ? expandedY : 0
          const delay = expanded ? Math.max(0, rowPosition) * 45 : collapseAnimating ? distanceFromCurrent * 70 : 0
          const visible = isProjectMenu ? rowVisible : expanded || isCurrent
          const transformDuration = expanded ? 1100 : collapseAnimating ? 1000 : 260
          const opacityDuration = expanded ? 950 : collapseAnimating ? 980 : 320
          const filterDuration = expanded ? 1000 : collapseAnimating ? 980 : 320

          if (isYear) {
            return (
              <button
                key={row.id}
                type="button"
                aria-expanded={expandedProjectYear === row.year}
                onClick={() => setExpandedProjectYear((year) => year === row.year ? null : row.year)}
                className="absolute right-0 top-0 flex w-full items-center justify-end gap-2 text-right focus-visible:outline-none"
                style={{
                  opacity: visible ? 1 : 0,
                  pointerEvents: visible ? 'auto' : 'none',
                  transform: `translate3d(0, calc(${y}px - 50%), 0)`,
                  transition: reducedMotion
                    ? 'opacity 180ms ease-out'
                    : `transform ${transformDuration}ms ${NAV_EASE} ${delay}ms, opacity ${opacityDuration}ms ${NAV_EASE} ${delay}ms`,
                }}
              >
                <span className="type-meta text-[0.6rem] font-semibold tracking-[0.22em] text-[#C9C9C9]/65 transition-colors duration-200 hover:text-[#F3F1EB]">
                  {row.label}
                </span>
              </button>
            )
          }

          return (
            <button
              key={row.id}
              type="button"
              aria-current={isCurrent ? 'true' : undefined}
              aria-expanded={isCurrent ? expanded : undefined}
              onMouseEnter={isCurrent ? () => { setHovered(true); setOpen(true) } : undefined}
              onClick={() => handleDesktopClick(itemIndex)}
              className="group absolute right-0 top-0 flex items-center justify-end gap-2 whitespace-nowrap text-right focus-visible:outline-none"
              style={{
                opacity: visible ? 1 : 0,
                pointerEvents: visible ? 'auto' : 'none',
                transform: `translate3d(0, calc(${y}px - 50%), 0)`,
                filter: reducedMotion ? 'none' : visible ? 'blur(0px)' : 'blur(2px)',
                transition: reducedMotion
                  ? 'opacity 180ms ease-out, color 180ms ease-out'
                  : `transform ${transformDuration}ms ${NAV_EASE} ${delay}ms, opacity ${opacityDuration}ms ${NAV_EASE} ${delay}ms, filter ${filterDuration}ms ${NAV_EASE} ${delay}ms, color 250ms ${NAV_EASE}`,
              }}
            >
              <span
                aria-hidden="true"
                className={`h-1.5 w-1.5 rounded-full transition-opacity duration-300 ${menuDotColor} ${isCurrent ? 'opacity-100' : 'opacity-0 group-hover:opacity-70 group-focus-visible:opacity-70'
                  }`}
              />
              <span
                className={`side-nav-label transition-[color,font-size,font-weight] duration-300 ${isCurrent
                  ? `font-bold ${menuAccentColor}`
                  : `font-semibold ${menuTextColor} ${isBrownPage ? '' : 'group-hover:text-[#A06B43] group-focus-visible:text-[#A06B43]'}`
                  }`}
              >
                {isProjectMenu && !expanded && isCurrent && activeProject
                  ? activeProject.year
                  : row.label}
              </span>
              <span
                aria-hidden="true"
                className={`h-1.5 w-1.5 rounded-full transition-opacity duration-300 ${menuDotColor} ${isCurrent ? 'opacity-100' : 'opacity-0 group-hover:opacity-70 group-focus-visible:opacity-70'
                  }`}
              />
            </button>
          )
        })}
      </nav>

      <button
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="true"
        aria-expanded={open}
        aria-controls="mobile-side-nav-menu"
        aria-label={open ? 'Close navigation menu' : isProjectMenu ? 'Open project menu' : 'Open section menu'}
        className="chrome-menu-line z-sidenav-toggle group fixed right-5 flex -translate-y-1/2 max-w-[calc(100vw-2.5rem)] items-center justify-center gap-2 bg-transparent px-2 py-2 text-[#A06B43] transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A06B43]/60 md:hidden"
      >
        {open ? (
          <span aria-hidden="true" className="font-[family-name:var(--font-body)] text-3xl font-light leading-none text-[#F3F1EB]">
            ×
          </span>
        ) : (
          <>
            <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${menuDotColor}`} />
            <span className={`type-label ${menuAccentColor} transition-colors duration-300`}>
              {isProjectMenu && activeProject
                ? activeProject.year
                : menuItems[activeMenuIndex]?.label}
            </span>
            <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${menuDotColor}`} />
          </>
        )}
      </button>

      <div
        id="mobile-side-nav-menu"
        role="menu"
        aria-hidden={!open}
        className={`z-sidenav-overlay md:hidden fixed inset-0 flex flex-col items-center justify-center gap-2 bg-[#000000]/97 backdrop-blur-lg transition-opacity duration-300 ${open ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
          }`}
      >
        {(isProjectMenu
          ? menuRows.filter((row) => row.kind === 'year' || row.year === expandedProjectYear)
          : menuRows
        ).map((row) => {
          if (row.kind === 'year') {
            return (
              <button
                key={row.id}
                type="button"
                aria-expanded={expandedProjectYear === row.year}
                onClick={() => setExpandedProjectYear((year) => year === row.year ? null : row.year)}
                className="flex w-full max-w-xs items-center justify-center px-6 pt-5 first:pt-0"
              >
                <span className="type-meta text-[0.65rem] font-semibold tracking-[0.22em] text-[#C9C9C9]/65">
                  {row.label}
                </span>
              </button>
            )
          }

          const isCurrent = row.itemIndex === activeMenuIndex

          return (
            <button
              key={row.id}
              role="menuitem"
              aria-current={isCurrent ? 'true' : undefined}
              onClick={() => navigateTo(row.itemIndex)}
              className={`flex items-center gap-3 px-6 py-4 transition-all duration-300 ease-out ${open ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'
                }`}
              style={{ transitionDelay: open ? `${row.itemIndex * 40}ms` : '0ms' }}
            >
              <span
                className={`type-title transition-colors duration-300 ${isCurrent ? 'text-[#A06B43]' : 'font-semibold text-[#F3F1EB] hover:text-[#A06B43]'
                  }`}
              >
                {row.label}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
