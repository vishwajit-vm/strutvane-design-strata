/**
 * Strata's floating layers: dialog, popover, tooltip and toast (spec §8.11–8.13). A dialog is a
 * thick paper sheet with the deepest slab that springs in (400 ms); popovers pop, tooltips rise,
 * toasts slide up with a bounce. `prefers-reduced-motion` turns every one of those off.
 *
 * Focus trapping, Escape and the live region are the behaviour's; these skins spread the prop
 * bags they receive and place the ids, nothing more.
 *
 * @module
 */
import type { DialogProps, PopoverProps, ToastProps, TooltipProps } from '@strutvane/ui/design'
import type { ReactElement } from 'react'
import { cx } from '../cx.ts'

/**
 * A modal over a scrim: title, optional description, content, then the footer with the primary
 * button last. `lg` is also the command palette's frame.
 *
 * @example
 * <Dialog overlayProps={o} panelProps={p} title="Delete invoice?" titleId="t" footer={buttons} />
 */
export function Dialog(props: DialogProps): ReactElement {
  return (
    <div className="strata-overlay" data-sv-part="overlay" {...props.overlayProps}>
      <div
        className={cx('strata-dialog', `strata-dialog-${props.size ?? 'md'}`)}
        data-sv-part="dialog"
        {...props.panelProps}
      >
        <h2 id={props.titleId} className="strata-dialog-title">
          {props.title}
        </h2>
        {props.description ? (
          <p id={props.descriptionId} className="strata-dialog-description">
            {props.description}
          </p>
        ) : null}
        {props.children}
        {props.footer ? <div className="strata-dialog-footer">{props.footer}</div> : null}
      </div>
    </div>
  )
}

/**
 * A floating panel for menus and the column picker.
 *
 * @example
 * <Popover panelProps={{ role: 'menu', id: 'cols' }}>…</Popover>
 */
export function Popover({ panelProps, children }: PopoverProps): ReactElement {
  return (
    <div className="strata-popover" data-sv-part="popover" {...panelProps}>
      {children}
    </div>
  )
}

/**
 * One toast: a status dot, the message, an optional action (Undo) and the dismiss button.
 * Bottom-right on desktop, full width at the bottom on phones.
 *
 * @example
 * <Toast tone="success" action={undo} dismiss={close}>Invoice deleted</Toast>
 */
export function Toast({ tone, children, action, dismiss }: ToastProps): ReactElement {
  return (
    <div className={cx('strata-toast', `strata-tone-${tone}`)} data-sv-part="toast">
      <span className="strata-dot" aria-hidden="true" />
      <span className="strata-toast-message">{children}</span>
      {action}
      {dismiss}
    </div>
  )
}

/**
 * The tooltip bubble (spec §8.11): an ink slip with paper text that rises 6 px into place below
 * its control. The behaviour owns the rest: it wraps the control and this bubble in
 * `[data-sv-part="tooltip-anchor"]`, opens it on keyboard focus and after a short hover, and
 * closes it on Escape, blur and pointer leave (WCAG 1.4.13).
 *
 * Why a skin of its own rather than styling ui's fallback bubble: the fallback carries the plain
 * design's class, and a rule keyed on Strata's own class can't be disturbed by a later change to
 * plain. `tooltipProps` (`id`, `aria-hidden`, `data-sv-part="tooltip"`) is spread last, so the
 * behaviour's attributes always arrive, except a `className`, which is merged with Strata's
 * rather than replacing it (a bubble without its class would render inline as plain text). The
 * control's accessible name already says the text, so the bubble stays hidden from assistive
 * technology.
 *
 * The bubble takes the pointer on purpose: WCAG 1.4.13 wants a tooltip the pointer can move onto
 * without it closing. The cost is that a click on whatever sits right below it, in the moment it
 * is open, lands on the bubble (which closes it) instead.
 *
 * @example
 * <Tooltip open tooltipProps={{ id: 'back-tip', 'aria-hidden': true }}>Back to Posts</Tooltip>
 */
export function Tooltip({ open, tooltipProps, children }: TooltipProps): ReactElement | null {
  if (!open) return null
  const { className, ...rest } = tooltipProps
  return (
    <span {...rest} className={cx('strata-tooltip', className)}>
      {children}
    </span>
  )
}
