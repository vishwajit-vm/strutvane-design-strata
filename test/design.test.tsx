// @vitest-environment jsdom
/**
 * `strata` and `createStrata()`: the design is a checked, frozen `defineDesign` result; extra icons
 * are added by Tabler name; options that can't be used fail closed with every problem listed.
 */
import { DesignError } from '@strutvane/ui/design'
import IconPlane from '@tabler/icons-react/icons/IconPlane'
import { cleanup, render } from '@testing-library/react'
import { memo } from 'react'
import { afterEach, describe, expect, it } from 'vitest'
import {
  createStrata,
  STRATA_FONTS,
  STRATA_ICON_NAMES,
  STRATA_ICONS,
  type StrataOptions,
  StrataOptionsError,
  strata,
  strataOptionProblems,
} from '../src/index.ts'

afterEach(cleanup)

/** A memo-wrapped Tabler icon: a component object, not a function. */
const MemoPlane = memo(IconPlane)

describe('strata', () => {
  it('is a frozen design named strata, with Strata’s fonts and description', () => {
    expect(strata.name).toBe('strata')
    expect(strata.__strutvaneDesign).toBe(1)
    expect(Object.isFrozen(strata)).toBe(true)
    expect(strata.fonts).toBe(STRATA_FONTS)
    expect(strata.fonts.sans.startsWith("'Inter Variable'")).toBe(true)
    expect(strata.fonts.mono.startsWith("'Geist Mono'")).toBe(true)
    expect(strata.description).toMatch(/Bold, clear and clean/)
  })

  it('draws every behaviour icon (home, file, menu, search, plus, arrow-left)', () => {
    for (const name of ['home', 'file', 'menu', 'search', 'plus', 'arrow-left'])
      expect(STRATA_ICON_NAMES).toContain(name)
  })

  it('lists its icon names sorted and frozen, one per icon', () => {
    expect([...STRATA_ICON_NAMES]).toEqual(Object.keys(STRATA_ICONS).sort())
    expect(Object.isFrozen(STRATA_ICON_NAMES)).toBe(true)
    expect(Object.isFrozen(STRATA_ICONS)).toBe(true)
  })

  it('renders every built-in icon as a decorative svg', () => {
    const { Icon } = strata.skins
    const { container } = render(
      <div>
        {STRATA_ICON_NAMES.map((name) => (
          <Icon key={name} name={name} />
        ))}
      </div>,
    )
    const svgs = container.querySelectorAll('svg')
    expect(svgs).toHaveLength(STRATA_ICON_NAMES.length)
    for (const svg of svgs) expect(svg.getAttribute('aria-hidden')).toBe('true')
  })
})

describe('createStrata', () => {
  it('without options builds a design equal in shape to strata', () => {
    const design = createStrata()
    expect(design.name).toBe('strata')
    expect(design.tokens).toEqual(strata.tokens)
    expect(design.stylesheet).toBe(strata.stylesheet)
  })

  it('adds an app’s own icons by Tabler name, keeping the built-in ones', () => {
    const { Icon } = createStrata({ icons: { plane: IconPlane } }).skins
    const { container } = render(
      <>
        <Icon name="plane" />
        <Icon name="home" />
      </>,
    )
    expect(container.querySelectorAll('svg')).toHaveLength(2)
    expect(container.querySelector('.tabler-icon-plane')).not.toBeNull()
  })

  it('an added icon is drawn by the Button skin too', () => {
    const { Button } = createStrata({ icons: { plane: IconPlane } }).skins
    const { container } = render(<Button icon="plane">Fly</Button>)
    expect(container.querySelector('.tabler-icon-plane')).not.toBeNull()
  })

  it('fails closed on unusable options, listing every problem', () => {
    const bad = {
      icons: { 'Not A Name': IconPlane, plane: 'IconPlane', ok: IconPlane },
    } as unknown as StrataOptions
    try {
      createStrata(bad)
      expect.unreachable('createStrata should have thrown')
    } catch (error) {
      expect(error).toBeInstanceOf(StrataOptionsError)
      const problems = (error as StrataOptionsError).problems
      expect(problems).toHaveLength(2)
      expect(problems[0]).toMatch(/"Not A Name" must be a Tabler name/)
      expect(problems[1]).toMatch(/icons\["plane"\] must be a component/)
      expect((error as Error).name).toBe('StrataOptionsError')
      expect((error as Error).message).toContain('Strata options are invalid')
    }
  })

  it('refuses icons that are not an object of components', () => {
    for (const icons of [null, [], 'plane', 5]) {
      expect(() => createStrata({ icons } as unknown as StrataOptions)).toThrow(
        /icons must be an object of icon components by name/,
      )
    }
  })

  it('is still checked by defineDesign, so a broken design can never be returned', () => {
    // Every slot and token passed defineDesign's runtime check (it throws DesignError otherwise).
    expect(() => createStrata()).not.toThrow(DesignError)
  })
})

describe('createStrata options (spec §2.9)', () => {
  it('lists every unusable option at once: unknown keys, tilt, flourish and icons', () => {
    const bad = {
      tilt: 'yes',
      flourish: 'confetti',
      accent: '#f00',
      icons: null,
    } as unknown as StrataOptions
    expect(strataOptionProblems(bad)).toEqual([
      'unknown option "accent": use icons, flourish, tilt',
      'tilt must be true or false',
      'flourish must be one of: "none", "blocks"',
      'icons must be an object of icon components by name',
    ])
    expect(() => createStrata(bad)).toThrow(StrataOptionsError)
  })

  it('refuses options that are not an object, and accepts none', () => {
    expect(strataOptionProblems(undefined)).toEqual([])
    for (const options of [null, [], 'blocks', 3])
      expect(strataOptionProblems(options)).toEqual(['options must be an object'])
    expect(strataOptionProblems({ flourish: 1 })).toEqual([
      'flourish must be one of: "none", "blocks"',
    ])
  })

  it('accepts every valid combination', () => {
    for (const flourish of ['none', 'blocks'] as const)
      for (const tilt of [true, false])
        expect(createStrata({ flourish, tilt, icons: { plane: IconPlane } }).name).toBe('strata')
  })

  it('tilt: false and flourish: "blocks" change only the shell slots, never the look', () => {
    const calm = createStrata({ tilt: false })
    const showy = createStrata({ flourish: 'blocks' })
    expect(calm.stylesheet).toBe(strata.stylesheet)
    expect(showy.tokens).toEqual(strata.tokens)
    expect(calm.shell.Shell).not.toBe(strata.shell.Shell)
    expect(showy.shell.AuthLayout).not.toBe(strata.shell.AuthLayout)
  })
})

describe('createStrata icons fail closed (security review L1)', () => {
  it('refuses a plain object posing as an icon, and accepts memo/forwardRef components', () => {
    expect(() => createStrata({ icons: { truck: {} } } as unknown as StrataOptions)).toThrow(
      /icons\["truck"\] must be a component/,
    )
    expect(createStrata({ icons: { plane: MemoPlane } }).name).toBe('strata')
  })

  it('reads the icon map once, so a getter cannot pass the check and swap the value', () => {
    let reads = 0
    const icons = {
      get plane() {
        reads++
        return reads === 1 ? IconPlane : 'not a component'
      },
    }
    const { Icon } = createStrata({ icons } as unknown as StrataOptions).skins
    const { container } = render(<Icon name="plane" />)
    expect(container.querySelector('.tabler-icon-plane')).not.toBeNull()
    expect(reads).toBe(1)
  })
})
