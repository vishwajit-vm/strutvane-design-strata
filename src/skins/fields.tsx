/**
 * Strata's form skins: inputs, textarea, select, checkbox and the field wrapper (spec §8.3–8.5).
 *
 * Controls are cream fields with an `input` outline that reaches 3:1 against the surface
 * (WCAG 1.4.11); focus adds the ring, an orange slab and a 1 px lift; `aria-invalid` turns the
 * outline and slab danger. Each skin renders the native element and spreads every prop onto it,
 * so the behaviour's ids, `aria-*` wiring and refs arrive intact.
 *
 * @module
 */
import type {
  CheckboxProps,
  FieldProps,
  InputProps,
  SelectProps,
  TextareaProps,
} from '@strutvane/ui/design'
import IconAlertCircle from '@tabler/icons-react/icons/IconAlertCircle'
import IconCheck from '@tabler/icons-react/icons/IconCheck'
import IconChevronDown from '@tabler/icons-react/icons/IconChevronDown'
import type { ReactElement } from 'react'
import { cx } from '../cx.ts'

/**
 * A text-like input (text, email, password, number, date…).
 *
 * @example
 * <Input id="email" type="email" aria-describedby="email-help" />
 */
export function Input({ className, ...rest }: InputProps): ReactElement {
  return <input className={cx('strata-control', className)} {...rest} />
}

/**
 * A multi-line input; it can be resized vertically.
 *
 * @example
 * <Textarea id="notes" rows={4} />
 */
export function Textarea({ className, ...rest }: TextareaProps): ReactElement {
  return <textarea className={cx('strata-control', 'strata-textarea', className)} {...rest} />
}

/**
 * A native select with Strata's chevron. The chevron is a decorative sibling, so the `<select>`
 * keeps every native behaviour (keyboard, mobile pickers, form submission).
 *
 * @example
 * <Select id="status"><option>Open</option></Select>
 */
export function Select({ className, ...rest }: SelectProps): ReactElement {
  return (
    <span className="strata-select">
      <select className={cx('strata-control', className)} {...rest} />
      <IconChevronDown className="strata-select-chevron" aria-hidden="true" focusable="false" />
    </span>
  )
}

/**
 * A native checkbox drawn as a 20 px outlined square that fills with ink and pops a tick when
 * checked. The `<input>` stays the real control (keyboard, forms, `indeterminate`); the tick is a
 * decorative sibling.
 *
 * @example
 * <Checkbox id="paid" checked={paid} onChange={toggle} />
 */
export function Checkbox({ className, ...rest }: CheckboxProps): ReactElement {
  return (
    <span className="strata-checkbox">
      <input type="checkbox" className={className} {...rest} />
      <IconCheck className="strata-checkbox-tick" aria-hidden="true" focusable="false" />
    </span>
  )
}

/**
 * Label (13 px, semibold), the control, then one line of help or an inline error with an icon.
 * The help and error carry the ids the control's `aria-describedby` points at.
 *
 * @example
 * <Field label="Due date" htmlFor="due" required error="Choose a date" errorId="due-error">…</Field>
 */
export function Field(props: FieldProps): ReactElement {
  return (
    <div className="strata-field" data-sv-field={props.name}>
      <label htmlFor={props.htmlFor} className="strata-label">
        {props.label}
        {props.required ? (
          <span className="strata-required" aria-hidden="true">
            *
          </span>
        ) : null}
      </label>
      {props.children}
      {props.help ? (
        <p id={props.helpId} className="strata-help">
          {props.help}
        </p>
      ) : null}
      {props.error ? (
        <p id={props.errorId} className="strata-error">
          <IconAlertCircle
            className="strata-icon strata-icon-sm"
            aria-hidden="true"
            focusable="false"
          />
          <span>{props.error}</span>
        </p>
      ) : null}
    </div>
  )
}
