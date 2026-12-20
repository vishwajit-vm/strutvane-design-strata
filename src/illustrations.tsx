/**
 * Strata's pictures: the brand mark and the four empty/error illustrations (spec §6).
 *
 * Every picture is built from stacked layers, the "strata": flat, outlined, offset paper sheets
 * in the pastels, each with its own hard slab, and one small object on top (an empty tray, a torn
 * sheet with 404, a padlock, a cracked layer). They are decorative (`aria-hidden`, unfocusable),
 * and every colour comes from a class whose rule reads a token (styles/parts.ts), so they follow
 * dark mode and contain no colour literal.
 *
 * @module
 */
import type { IllustrationProps } from '@strutvane/ui/design'
import type { ReactElement, ReactNode } from 'react'
import { cx } from './cx.ts'

/** A pastel name, in Strata's fixed order. */
type Pastel = 'lilac' | 'mint' | 'sky' | 'peach' | 'rose' | 'butter'

/** One outlined sheet with its hard slab 4 px down-right. */
function Layer(props: {
  readonly x: number
  readonly y: number
  readonly w: number
  readonly h: number
  readonly tone: Pastel | 'paper'
}): ReactElement {
  const { x, y, w, h, tone } = props
  return (
    <g>
      <rect className="strata-art-slab" x={x + 4} y={y + 4} width={w} height={h} rx={8} />
      <rect
        className={cx(
          tone === 'paper' ? 'strata-art-paper' : `strata-art-${tone}`,
          'strata-art-line',
        )}
        x={x}
        y={y}
        width={w}
        height={h}
        rx={8}
      />
    </g>
  )
}

/** The frame every illustration shares: a 160 × 128 decorative svg. */
function Art(props: { readonly className?: string | undefined; readonly children: ReactNode }) {
  return (
    <svg
      className={cx('strata-art', props.className)}
      viewBox="0 0 160 128"
      aria-hidden="true"
      focusable="false"
    >
      {props.children}
    </svg>
  )
}

/**
 * The strata ground of every picture: three sheets stacked bottom-up.
 */
function Strata(props: { readonly tones: readonly [Pastel, Pastel, Pastel] }): ReactElement {
  return (
    <>
      <Layer x={14} y={92} w={128} h={24} tone={props.tones[0]} />
      <Layer x={22} y={74} w={112} h={24} tone={props.tones[1]} />
      <Layer x={30} y={56} w={96} h={24} tone={props.tones[2]} />
    </>
  )
}

/**
 * Empty list: an empty tray on three sheets.
 *
 * @example
 * <EmptyArt className="big" />
 */
export function EmptyArt(props: IllustrationProps): ReactElement {
  return (
    <Art className={props.className}>
      <Strata tones={['lilac', 'mint', 'sky']} />
      <path className="strata-art-slab" d="M50 30h64l-6 28H56z" transform="translate(4 4)" />
      <path className="strata-art-paper strata-art-line" d="M50 30h64l-6 28H56z" />
      <path className="strata-art-line" d="M62 42h40" />
    </Art>
  )
}

/**
 * Not found: a torn sheet marked 404 on the stack.
 *
 * @example
 * <NotFoundArt />
 */
export function NotFoundArt(props: IllustrationProps): ReactElement {
  return (
    <Art className={props.className}>
      <Strata tones={['peach', 'rose', 'butter']} />
      <path
        className="strata-art-slab"
        d="M46 12h68v36l-8-5-9 6-9-6-9 6-9-6-9 6-8-5z"
        transform="translate(4 4)"
      />
      <path
        className="strata-art-paper strata-art-line"
        d="M46 12h68v36l-8-5-9 6-9-6-9 6-9-6-9 6-8-5z"
      />
      <text className="strata-art-text" x="80" y="36" textAnchor="middle" fontSize="16">
        404
      </text>
    </Art>
  )
}

/**
 * Forbidden: a padlock in the brand orange on the stack.
 *
 * @example
 * <ForbiddenArt />
 */
export function ForbiddenArt(props: IllustrationProps): ReactElement {
  return (
    <Art className={props.className}>
      <Strata tones={['sky', 'lilac', 'mint']} />
      <path className="strata-art-line" d="M66 30v-8a14 14 0 0 1 28 0v8" />
      <rect className="strata-art-slab" x={60} y={34} width={40} height={26} rx={6} />
      <rect
        className="strata-art-accent strata-art-line"
        x={56}
        y={30}
        width={40}
        height={26}
        rx={6}
      />
      <circle className="strata-art-ink" cx={76} cy={41} r={3.5} />
      <path className="strata-art-line" d="M76 44v6" />
    </Art>
  )
}

/**
 * Error: the top sheet cracked in two.
 *
 * @example
 * <ErrorArt />
 */
export function ErrorArt(props: IllustrationProps): ReactElement {
  return (
    <Art className={props.className}>
      <Layer x={14} y={92} w={128} h={24} tone="mint" />
      <Layer x={22} y={74} w={112} h={24} tone="peach" />
      <path className="strata-art-slab" d="M34 34h44l-6 12 8 10H34z" transform="translate(4 4)" />
      <path className="strata-art-rose strata-art-line" d="M34 34h44l-6 12 8 10H34z" />
      <path className="strata-art-slab" d="M86 30h40v26H90l-6-12z" transform="translate(4 4)" />
      <path className="strata-art-rose strata-art-line" d="M86 30h40v26H90l-6-12z" />
      <path className="strata-art-line" d="M80 18l-4 6 6 2-4 6" />
    </Art>
  )
}

/**
 * Strata's brand mark: an orange disc with an ink outline and an "S" in Bricolage 800, the
 * portfolio's logo shape. It spins once on hover (600 ms spring; off under reduced motion).
 *
 * @example
 * <BrandMark />
 */
export function BrandMark(props: IllustrationProps = {}): ReactElement {
  return (
    <svg
      className={cx('strata-brand-mark', props.className)}
      viewBox="0 0 42 42"
      aria-hidden="true"
      focusable="false"
    >
      <circle className="strata-brand-mark-disc" cx={21} cy={21} r={19} />
      <text
        className="strata-brand-mark-letter"
        x="21"
        y="21"
        textAnchor="middle"
        dominantBaseline="central"
      >
        S
      </text>
    </svg>
  )
}
