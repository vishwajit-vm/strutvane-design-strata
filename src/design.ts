/**
 * The Strata design, assembled with `defineDesign()` from `@strutvane/ui/design`.
 *
 * `strata` is ready to use. `createStrata(options)` builds the same design with extra icons, the
 * opt-in sign-in flourish, or pointer tilt switched off.
 *
 * @module
 */
import { type Design, defineDesign } from '@strutvane/ui/design'
import { STRATA_FONTS } from './fonts.ts'
import { STRATA_ICONS, type StrataIconComponent } from './icons.ts'
import { EmptyArt, ErrorArt, ForbiddenArt, NotFoundArt } from './illustrations.tsx'
import { createAuthLayout, type StrataFlourish } from './shell/auth-layout.tsx'
import { createShell, PageHeader, TopBar } from './shell/shell.tsx'
import { Sidebar } from './shell/sidebar.tsx'
import { createButton } from './skins/button.tsx'
import { Checkbox, Field, Input, Select, Textarea } from './skins/fields.tsx'
import { createIcon } from './skins/icon.tsx'
import { Dialog, Popover, Toast, Tooltip } from './skins/overlays.tsx'
import { Alert, Badge, Card, Chip, Skeleton, Table } from './skins/surfaces.tsx'
import { STRATA_STYLESHEET } from './styles/index.ts'
import {
  STRATA_DEFAULTS,
  strataChartPalette,
  strataDark,
  strataLight,
  strataScale,
} from './tokens.ts'

export type { StrataFlourish } from './shell/auth-layout.tsx'

/** Options for {@link createStrata}. */
export interface StrataOptions {
  /**
   * Extra icons by Tabler name, added to (or replacing) Strata's built-in set. Use the icon
   * components of `@tabler/icons-react`, or any SVG component that accepts a `className`.
   *
   * @example
   * import IconTruckDelivery from '@tabler/icons-react/icons/IconTruckDelivery'
   * createStrata({ icons: { 'truck-delivery': IconTruckDelivery } })
   */
  readonly icons?: Readonly<Record<string, StrataIconComponent>>
  /**
   * `'blocks'` shows the physics blocks beside the sign-in card on wide screens, loaded lazily.
   * Default `'none'`: the admin is calm by default.
   */
  readonly flourish?: StrataFlourish
  /**
   * Whether link cards (the home page's sections) lean toward a fine pointer. Default `true`.
   * Tilt is always off on touch, under reduced motion, and on data screens.
   */
  readonly tilt?: boolean
}

/** Thrown by {@link createStrata} when its options can't be used; it lists every problem. */
export class StrataOptionsError extends Error {
  /** One readable line per problem. */
  readonly problems: readonly string[]
  constructor(problems: readonly string[]) {
    super(`Strata options are invalid:\n- ${problems.join('\n- ')}`)
    this.name = 'StrataOptionsError'
    this.problems = problems
  }
}

const OPTION_KEYS: readonly string[] = Object.freeze(['icons', 'flourish', 'tilt'])
const FLOURISHES: readonly string[] = Object.freeze(['none', 'blocks'])
const ICON_NAME = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

/**
 * Whether a value can be rendered as a React component: a function (a plain or class component)
 * or one of React's component objects (`memo`, `forwardRef`, `lazy`), which carry `$typeof`.
 * A plain object passes neither and would crash the admin the first time the icon is drawn.
 */
function isComponent(value: unknown): boolean {
  if (typeof value === 'function') return true
  return (
    typeof value === 'object' &&
    value !== null &&
    typeof Reflect.get(value, '$$typeof') === 'symbol'
  )
}

/** Every problem with a set of extra icons, or `[]`. */
function iconProblems(icons: unknown): string[] {
  if (icons === undefined) return []
  if (typeof icons !== 'object' || icons === null || Array.isArray(icons))
    return ['icons must be an object of icon components by name']
  const problems: string[] = []
  for (const [name, component] of Object.entries(icons)) {
    if (!ICON_NAME.test(name))
      problems.push(`icon name "${name}" must be a Tabler name: lowercase words joined by dashes`)
    if (!isComponent(component)) problems.push(`icons["${name}"] must be a component`)
  }
  return problems
}

/**
 * Every problem with a set of options, or `[]`: unknown keys, a non-boolean `tilt`, a `flourish`
 * outside `'none' | 'blocks'`, and bad icons. Exposed for tests and tooling.
 *
 * @example
 * strataOptionProblems({ tilt: 'yes' }) // ['tilt must be true or false']
 */
export function strataOptionProblems(options: unknown): string[] {
  if (options === undefined) return []
  if (typeof options !== 'object' || options === null || Array.isArray(options))
    return ['options must be an object']
  const { tilt, flourish, icons } = options as {
    readonly tilt?: unknown
    readonly flourish?: unknown
    readonly icons?: unknown
  }
  const problems: string[] = []
  for (const key of Object.keys(options)) {
    if (!OPTION_KEYS.includes(key))
      problems.push(`unknown option "${key}": use ${OPTION_KEYS.join(', ')}`)
  }
  if (tilt !== undefined && typeof tilt !== 'boolean') problems.push('tilt must be true or false')
  if (flourish !== undefined && (typeof flourish !== 'string' || !FLOURISHES.includes(flourish)))
    problems.push(`flourish must be one of: ${FLOURISHES.map((f) => `"${f}"`).join(', ')}`)
  problems.push(...iconProblems(icons))
  return problems
}

/**
 * Build the Strata design. Fails closed: options that can't be used throw a
 * {@link StrataOptionsError} listing every problem instead of silently drawing something else.
 *
 * @example
 * import { createStrata } from '@strutvane/design-strata'
 * import IconPlane from '@tabler/icons-react/icons/IconPlane'
 * export const design = createStrata({ icons: { plane: IconPlane }, flourish: 'blocks' })
 */
export function createStrata(options: StrataOptions = {}): Design {
  // Read every option once: what is checked is exactly what is used (no getter can answer the
  // check one thing and the build another).
  const snapshot: StrataOptions =
    typeof options === 'object' && options !== null && !Array.isArray(options)
      ? {
          ...options,
          ...(options.icons !== undefined &&
          typeof options.icons === 'object' &&
          options.icons !== null &&
          !Array.isArray(options.icons)
            ? { icons: { ...options.icons } }
            : {}),
        }
      : options
  const problems = strataOptionProblems(snapshot)
  if (problems.length > 0) throw new StrataOptionsError(problems)
  const Icon = createIcon(Object.freeze({ ...STRATA_ICONS, ...snapshot.icons }))
  return defineDesign({
    name: 'strata',
    description: 'Bold, clear and clean: ink outlines, paper layers and one confident accent.',
    tokens: { light: strataLight, dark: strataDark },
    scale: strataScale,
    defaults: STRATA_DEFAULTS,
    fonts: STRATA_FONTS,
    shell: {
      Shell: createShell({ tilt: snapshot.tilt !== false }),
      Sidebar,
      TopBar,
      AuthLayout: createAuthLayout({ flourish: snapshot.flourish ?? 'none' }),
      PageHeader,
    },
    skins: {
      Button: createButton(Icon),
      Input,
      Textarea,
      Select,
      Checkbox,
      Field,
      Card,
      Badge,
      Alert,
      Table,
      Dialog,
      Popover,
      Toast,
      Chip,
      Skeleton,
      Icon,
      Tooltip,
    },
    chartPalette: strataChartPalette,
    illustrations: {
      Empty: EmptyArt,
      NotFound: NotFoundArt,
      Forbidden: ForbiddenArt,
      Error: ErrorArt,
    },
    stylesheet: STRATA_STYLESHEET,
  })
}

/**
 * Strata, the official Strutvane design: bold, clear and clean.
 *
 * @example
 * import { DesignProvider } from '@strutvane/ui/design'
 * import { strata } from '@strutvane/design-strata'
 * <DesignProvider design={strata}><StrutvaneApp apiUrl="/api" /></DesignProvider>
 */
export const strata: Design = createStrata()
