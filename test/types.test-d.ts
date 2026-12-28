/**
 * Type-level tests: the public types accept what they should and reject misuse at compile time.
 */
import type { Design, ThemeTokens } from '@strutvane/ui/design'
import IconPlane from '@tabler/icons-react/icons/IconPlane'
import { describe, expectTypeOf, it } from 'vitest'
import { Blocks, type BlocksProps } from '../src/flourish/index.ts'
import {
  createStrata,
  STRATA_MOTION,
  type StrataIconComponent,
  type StrataOptions,
  strata,
  strataLight,
} from '../src/index.ts'

describe('public types', () => {
  it('strata and createStrata() are Designs', () => {
    expectTypeOf(strata).toEqualTypeOf<Design>()
    expectTypeOf(createStrata).returns.toEqualTypeOf<Design>()
    expectTypeOf(strataLight).toEqualTypeOf<ThemeTokens>()
  })

  it('a Tabler icon is a StrataIconComponent', () => {
    expectTypeOf(IconPlane).toExtend<StrataIconComponent>()
    createStrata({ icons: { plane: IconPlane } })
  })

  it('rejects icons that are not components, and unknown options', () => {
    // @ts-expect-error a string is not an icon component
    createStrata({ icons: { plane: 'IconPlane' } })
    // @ts-expect-error an icon map is not an array
    createStrata({ icons: [IconPlane] })
    // @ts-expect-error Strata has no `accent` option: rebrand with the --brand-hue override
    createStrata({ accent: '#ff0000' })
    expectTypeOf<StrataOptions>().toHaveProperty('icons')
  })

  it('flourish and tilt accept only their values', () => {
    createStrata({ flourish: 'blocks', tilt: false })
    createStrata({ flourish: 'none' })
    // @ts-expect-error the only flourishes are 'none' and 'blocks'
    createStrata({ flourish: 'confetti' })
    // @ts-expect-error tilt is a boolean
    createStrata({ tilt: 'yes' })
    expectTypeOf<StrataOptions['flourish']>().toEqualTypeOf<'none' | 'blocks' | undefined>()
  })

  it('the motion tokens are read-only numbers and strings', () => {
    expectTypeOf(STRATA_MOTION.duration.quick).toEqualTypeOf<number>()
    // @ts-expect-error motion tokens can't be reassigned
    STRATA_MOTION.duration.quick = 1
  })

  it('Blocks takes only its documented props', () => {
    expectTypeOf<BlocksProps>().toHaveProperty('tidyLabel')
    // @ts-expect-error Blocks has no onTidy prop
    const props: BlocksProps = { onTidy: () => {} }
    expectTypeOf(Blocks).parameter(0).toEqualTypeOf<BlocksProps>()
    expectTypeOf(props).toEqualTypeOf<BlocksProps>()
  })

  it('tokens are read-only', () => {
    // @ts-expect-error a theme's colours can't be reassigned
    strataLight.color.accent = 'oklch(0.5 0.1 var(--brand-hue))'
  })
})
