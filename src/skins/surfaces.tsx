/**
 * Strata's surface skins: card, badge, alert, table, chip and skeleton (spec §8.6–8.10).
 *
 * Paper on cream: an outline and a hard slab on every content surface. Status is a small pill with
 * a dot AND a word, never colour alone.
 *
 * @module
 */
import type {
  AlertProps,
  BadgeProps,
  CardProps,
  ChipProps,
  SkeletonProps,
  TableProps,
} from '@strutvane/ui/design'
import type { ReactElement } from 'react'
import { cx } from '../cx.ts'

/**
 * A paper sheet for a group of content: 2 px outline, large radius, the 5 px slab.
 *
 * @example
 * <Card heading={<h2>Details</h2>}>…</Card>
 */
export function Card({ heading, className, children, ...rest }: CardProps): ReactElement {
  return (
    <section className={cx('strata-card', className)} {...rest}>
      {heading}
      {children}
    </section>
  )
}

/**
 * A status pill: mono, uppercase, a dot in the tone's colour, then the word. The word carries the
 * meaning, so status is never conveyed by colour alone.
 *
 * @example
 * <Badge tone="success">Paid</Badge>
 */
export function Badge({ tone, children }: BadgeProps): ReactElement {
  return (
    <span className={cx('strata-badge', `strata-tone-${tone}`)}>
      <span className="strata-dot" aria-hidden="true" />
      {children}
    </span>
  )
}

/**
 * A message block in a status tint with an ink outline. Every other prop (`role`, `tabIndex`, the
 * ref) is spread on it, so the behaviour can focus a form's error banner.
 *
 * @example
 * <Alert tone="danger" role="alert">Fix 3 fields</Alert>
 */
export function Alert({ tone, className, ...rest }: AlertProps): ReactElement {
  return <div className={cx('strata-alert', `strata-tone-${tone}`, className)} {...rest} />
}

/**
 * A table framed as one paper sheet, inside its own positioned scroll box, so a wide table scrolls
 * sideways inside the frame and never widens the page (no overflow at 375 px). The header row is
 * sticky; rows stay calm (hairlines, a quiet hover, no motion).
 *
 * @example
 * <Table regionProps={region} tableProps={{}} density="default"><thead>…</thead></Table>
 */
export function Table({ regionProps, tableProps, density, children }: TableProps): ReactElement {
  return (
    <div className="strata-table-scroll" data-sv-part="table-scroll" {...regionProps}>
      <table className="strata-table" data-sv-density={density} {...tableProps}>
        {children}
      </table>
    </div>
  )
}

/**
 * An active filter with its (already labelled) remove button: a pill that hops and takes a pastel
 * on hover.
 *
 * @example
 * <Chip remove={<button aria-label="Remove status filter">×</button>}>Status: Open</Chip>
 */
export function Chip({ children, remove }: ChipProps): ReactElement {
  return (
    <span className="strata-chip" data-sv-part="chip">
      <span className="strata-chip-label">{children}</span>
      {remove}
    </span>
  )
}

/**
 * Loading lines (1 to 20) that gently pulse; decorative, because the region says `aria-busy`.
 *
 * @example
 * <Skeleton lines={5} />
 */
export function Skeleton({ lines }: SkeletonProps): ReactElement {
  const count = Number.isFinite(lines) ? Math.max(1, Math.min(Math.trunc(lines), 20)) : 1
  return (
    <div className="strata-skeleton" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: placeholder lines have no identity.
        <span key={i} />
      ))}
    </div>
  )
}
