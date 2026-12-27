/**
 * Strata's page frame: the shell, the floating top-bar pill and the page header (spec §8.1).
 *
 * The look: a paper sidebar with an ink rule, the cream ground with its faint dot grid, and a top
 * bar that floats as an outlined pill with a slab, 12 px from the top. Below 1024 px the sidebar
 * becomes a drawer that slides in over a scrim; the behaviour opens and closes it (`navOpen`).
 *
 * The shell also installs pointer tilt for link cards (tilt.ts), unless the design was built with
 * `createStrata({ tilt: false })`; the tilt itself switches off on touch and under reduced motion.
 *
 * Every slot places exactly what the behaviour hands it (skip link first, `<main>` as given, the
 * title id on the `<h1>`), so the accessibility wiring arrives intact.
 *
 * @module
 */
import type { PageHeaderProps, ShellProps, TopBarProps } from '@strutvane/ui/design'
import { type ComponentType, type ReactElement, type ReactNode, useRef } from 'react'
import { usePointerTilt } from '../tilt.ts'

/**
 * The Shell slot's props as `@strutvane/ui` 0.5.2+ passes them: `closeNav` is the drawer's
 * labelled close button, given only while the drawer is open. Strata's peer floor is ui 0.5.0,
 * whose `ShellProps` has no such field, so it is read through this widened type: on older ui it
 * is simply absent and nothing renders.
 */
type ShellPropsWithClose = ShellProps & { readonly closeNav?: ReactNode }

/** Options for {@link createShell}. */
export interface ShellOptions {
  /** Whether link cards lean toward the pointer. Default `true`. */
  readonly tilt?: boolean
}

/**
 * Build the `Shell` slot: skip link, sidebar column, then the body with the top bar and `<main>`.
 * On narrow screens the sidebar is a drawer over a scrim, with the behaviour's close button (ui
 * 0.5.2+) at its top: on a phone the open drawer covers the menu button.
 *
 * @example
 * const Shell = createShell({ tilt: true })
 * <Shell skipLink={skip} sidebar={nav} topBar={bar} main={<main>…</main>} navOpen={false} onCloseNav={close} />
 */
export function createShell(options: ShellOptions = {}): ComponentType<ShellProps> {
  const tilt = options.tilt !== false
  // biome-ignore lint/correctness/noComponentHookFactories: built once per design (createStrata), never per render, so its identity is stable.
  function Shell(props: ShellPropsWithClose): ReactElement {
    const ref = useRef<HTMLDivElement>(null)
    usePointerTilt(ref, { enabled: tilt })
    return (
      <div
        ref={ref}
        className="strata-shell"
        data-sv-part="shell"
        data-nav-open={props.navOpen || undefined}
      >
        {props.skipLink}
        {props.navOpen ? (
          // biome-ignore lint/a11y/noStaticElementInteractions: the scrim only mirrors the menu button for pointer users.
          // biome-ignore lint/a11y/useKeyWithClickEvents: Escape and the menu button already close the drawer.
          <div className="strata-scrim" data-sv-part="scrim" onClick={props.onCloseNav} />
        ) : null}
        <div className="strata-shell-nav">
          {props.closeNav ?? null}
          {props.sidebar}
        </div>
        <div className="strata-shell-body">
          {props.topBar}
          {props.main}
        </div>
      </div>
    )
  }
  return Shell
}

/** The default shell: with pointer tilt. */
export const Shell: ComponentType<ShellProps> = createShell()

/**
 * The floating top-bar pill: the drawer button (narrow screens only), the search trigger styled as
 * a cream field, then the actions on the right.
 *
 * @example
 * <TopBar menuButton={menu} search={searchButton} actions={<>{theme}{account}</>} />
 */
export function TopBar(props: TopBarProps): ReactElement {
  return (
    <header className="strata-topbar" data-sv-part="topbar">
      <div className="strata-topbar-menu">{props.menuButton}</div>
      <div className="strata-topbar-search">{props.search}</div>
      <div className="strata-topbar-actions">{props.actions}</div>
    </header>
  )
}

/**
 * A top row with the back button and the mono breadcrumbs, then one row of the Bricolage title,
 * meta and actions. The title keeps a 16 rem basis, so on phones the actions wrap to their own row
 * instead of squeezing it.
 *
 * Why the back button sits beside the breadcrumbs and not before the title: inline before the
 * `<h1>` it pushed the title off the content's left edge (so titles jumped between list and
 * record pages) and its bold label competed with the title. Up with the breadcrumbs, both
 * navigation aids share one quiet line and every title starts on the same edge.
 *
 * @example
 * <PageHeader title="Invoices" titleId="h" breadcrumbs={crumbs} back={null} actions={newButton} meta="238" />
 */
export function PageHeader(props: PageHeaderProps): ReactElement {
  const hasTop = Boolean(props.back) || Boolean(props.breadcrumbs)
  return (
    <div className="strata-page-header" data-sv-part="page-header">
      {hasTop ? (
        <div className="strata-page-header-top">
          {props.back}
          {props.breadcrumbs}
        </div>
      ) : null}
      <div className="strata-page-header-row">
        <div className="strata-page-title">
          <h1 id={props.titleId}>{props.title}</h1>
          {props.meta ? <span className="strata-page-meta">{props.meta}</span> : null}
        </div>
        {props.actions ? <div className="strata-page-actions">{props.actions}</div> : null}
      </div>
    </div>
  )
}
