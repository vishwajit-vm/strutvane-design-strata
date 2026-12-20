/**
 * Strata's signed-out frame (sign-in, password reset): the spinning brand mark and the app name in
 * Bricolage above one thick paper card with the 6 px slab, on the cream ground with its dot grid
 * (spec §8.16). One focal point, nothing to read but the form.
 *
 * With `createAuthLayout({ flourish: 'blocks' })` and a screen at least 1024 px wide, a hero
 * column appears beside the card: a big headline with the animated squiggle and the physics
 * blocks. The blocks module is loaded lazily, only after the form has rendered, only when the
 * width matches; it is decorative (`aria-hidden`) and never delays sign-in. Without the option
 * (the default) the frame never imports it.
 *
 * The behaviour already wraps this slot in `<main>`, so the frame uses plain elements and never
 * adds a second landmark.
 *
 * @module
 */
import type { AuthLayoutProps } from '@strutvane/ui/design'
import { type ComponentType, lazy, type ReactElement, Suspense, useEffect, useState } from 'react'
import { BrandMark } from '../illustrations.tsx'

/** The flourishes the sign-in frame can show. */
export type StrataFlourish = 'none' | 'blocks'

/** Options for {@link createAuthLayout}. */
export interface AuthLayoutOptions {
  /** `'blocks'` adds the physics blocks beside the card at ≥ 1024 px. Default `'none'`. */
  readonly flourish?: StrataFlourish
}

/** The width from which the hero column shows (matches the stylesheet's `64rem`). */
export const HERO_QUERY = '(min-width: 64rem)'

/** The blocks, loaded on first use only. */
const LazyBlocks = lazy(() => import('../flourish/blocks.tsx').then((m) => ({ default: m.Blocks })))

/**
 * Whether the hero column should mount: after the first render (so the form paints first), and
 * only when the screen is wide enough. Follows the width while mounted.
 */
function useWideScreen(): boolean {
  const [wide, setWide] = useState(false)
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return undefined
    const query = window.matchMedia(HERO_QUERY)
    const update = () => setWide(query.matches)
    update()
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])
  return wide
}

/** The decorative hero column: headline with the squiggle, then the blocks. */
function Hero(props: { readonly appName: string }): ReactElement {
  const wide = useWideScreen()
  return (
    <div className="strata-auth-hero" aria-hidden="true">
      <p className="strata-display-xl strata-hero-title">
        {props.appName}, <span className="strata-squiggle">in layers</span>.
      </p>
      {wide ? (
        <Suspense fallback={null}>
          <LazyBlocks />
        </Suspense>
      ) : null}
    </div>
  )
}

/**
 * Build the `AuthLayout` slot.
 *
 * @example
 * const AuthLayout = createAuthLayout({ flourish: 'blocks' })
 * <AuthLayout appName="Acme"><h1>Sign in to Acme</h1>…</AuthLayout>
 */
export function createAuthLayout(options: AuthLayoutOptions = {}): ComponentType<AuthLayoutProps> {
  const blocks = options.flourish === 'blocks'
  // biome-ignore lint/correctness/noComponentHookFactories: built once per design (createStrata), never per render, so its identity is stable.
  function AuthLayout(props: AuthLayoutProps): ReactElement {
    return (
      <div
        className="strata-auth"
        data-sv-part="auth"
        data-strata-flourish={blocks ? 'blocks' : undefined}
      >
        {blocks ? <Hero appName={props.appName} /> : null}
        <div className="strata-auth-column">
          <div className="strata-auth-top">
            <BrandMark />
            <p className="strata-auth-app">{props.appName}</p>
          </div>
          <div className="strata-auth-card">{props.children}</div>
        </div>
      </div>
    )
  }
  return AuthLayout
}

/** The default frame: no flourish. */
export const AuthLayout: ComponentType<AuthLayoutProps> = createAuthLayout()
