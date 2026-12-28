/**
 * Strata's `Button` skin: pills with a 2 px ink outline and a hard slab that lift up-left on
 * hover and sink flat on press (spec §8.2). Variants: `primary` (orange, ink text), `secondary`
 * (paper), `ghost` (toolbars, no slab) and `danger` (only inside confirmations). A button marked
 * `aria-busy="true"` shows a spinner before its label and keeps its accessible name.
 *
 * @module
 */
import type { ButtonProps, IconProps } from '@strutvane/ui/design'
import type { ComponentType, ReactElement, ReactNode } from 'react'
import { cx } from '../cx.ts'

/**
 * Whether a label is only a text glyph standing in for an icon (`☰`, `×`, `…`): no letter and no
 * digit. Strata draws the icon instead, and the control's `aria-label` names it either way.
 *
 * @example
 * isGlyphLabel('☰') // true
 * isGlyphLabel('Back') // false
 */
export function isGlyphLabel(children: ReactNode): boolean {
  return typeof children === 'string' && children.trim() !== '' && !/[\p{L}\p{N}]/u.test(children)
}

/** Whether an `aria-busy` value means busy. */
function isBusy(value: ButtonProps['aria-busy']): boolean {
  return value === true || value === 'true'
}

/**
 * Build the `Button` skin around the design's `Icon`, so `icon="plus"` draws Strata's icon.
 * Renders a `<button>` (`type="button"` unless told otherwise) with every other prop spread on it.
 *
 * @example
 * const Button = createButton(Icon)
 * <Button variant="primary" icon="plus">New invoice</Button>
 */
export function createButton(Icon: ComponentType<IconProps>): ComponentType<ButtonProps> {
  function Button({
    variant = 'secondary',
    size = 'md',
    icon,
    className,
    type = 'button',
    children,
    ...rest
  }: ButtonProps): ReactElement {
    const iconOnly = icon !== undefined && isGlyphLabel(children)
    const busy = isBusy(rest['aria-busy'])
    return (
      <button
        type={type}
        className={cx(
          'strata-btn',
          `strata-btn-${variant}`,
          size === 'sm' && 'strata-btn-sm',
          iconOnly && 'strata-btn-icon',
          className,
        )}
        {...rest}
      >
        {busy ? <span className="strata-spinner" aria-hidden="true" /> : null}
        {icon !== undefined && !busy ? (
          <Icon name={icon} size={size === 'sm' ? 'sm' : 'md'} />
        ) : null}
        {iconOnly ? null : children}
      </button>
    )
  }
  return Button
}
