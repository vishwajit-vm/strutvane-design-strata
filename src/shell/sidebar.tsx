/**
 * Strata's sidebar: a paper column with an ink rule, the spinning brand mark, then one list per
 * group under a mono eyebrow (spec §8.1).
 *
 * The current page is an inverted ink pill with a small slab: where you are is unmistakable.
 * Other links take a butter fill and nudge 2 px right on hover. Counts are mono pills.
 *
 * @module
 */
import type { SidebarProps } from '@strutvane/ui/design'
import type { ReactElement } from 'react'
import { BrandMark } from '../illustrations.tsx'

/**
 * The navigation column. Every link is rendered with the behaviour's `Link` (client-side
 * navigation and `aria-current`), and its icon with the behaviour's `Icon` (the design's own).
 *
 * @example
 * <Sidebar label="Main" brand={<a href="/">Acme</a>} groups={groups} Link={NavLink} Icon={Icon} />
 */
export function Sidebar({ label, brand, groups, Link, Icon }: SidebarProps): ReactElement {
  return (
    <nav aria-label={label} className="strata-sidebar" data-sv-part="sidebar">
      <div className="strata-brand">
        <BrandMark />
        <span className="strata-brand-name">{brand}</span>
      </div>
      {groups.map((group) => (
        <div key={group.label ?? '_top'} className="strata-nav-group">
          {group.label ? <p className="strata-nav-heading strata-eyebrow">{group.label}</p> : null}
          <ul>
            {group.links.map((link) => (
              <li key={link.entry.path}>
                <Link
                  to={link.entry.path}
                  current={link.current}
                  aria-label={link.accessibleName}
                  className="strata-nav-link"
                >
                  <Icon name={link.entry.icon} />
                  <span className="strata-nav-label">{link.entry.label}</span>
                  {link.entry.badge !== undefined ? (
                    <span className="strata-nav-badge" aria-hidden="true">
                      {link.entry.badge}
                    </span>
                  ) : null}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  )
}
