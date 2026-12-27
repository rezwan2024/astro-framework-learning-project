/*
  The site header. This is a React "island": Astro renders its HTML on the
  server, then React makes it interactive in the browser.

  It holds the desktop bar, the mega menu and the phone menu, because they
  share state: which menu is open and whether the bar is light or see-through.
*/
import { useEffect, useRef, useState } from 'react';
import { site, services, ourWork, company, resources } from '../../data/site';
import type { MenuColumn } from '../../data/site';
import { Logo, PlusIcon, MenuIcon } from './icons';
import HoverList from './HoverList';
import { CaseRotator, TeamScene, TeamCard, StoryCard, FundingList } from './MegaParts';

type MenuId = 'services' | 'our-work' | 'company' | 'resources';
const menus: { id: MenuId; label: string }[] = [
  { id: 'services', label: 'Services' },
  { id: 'our-work', label: 'Our Work' },
  { id: 'company', label: 'Company' },
  { id: 'resources', label: 'Resources' },
];

function Column({ title, children, className = '' }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={`mega-col ${className}`}>
      <div className="mega-title">
        {title}
        <span className="mega-corner" aria-hidden="true"><PlusIcon tight /></span>
      </div>
      {children}
    </div>
  );
}

function LinkColumn({ column }: { column: MenuColumn }) {
  return (
    <Column title={column.title}>
      <HoverList links={column.links} />
    </Column>
  );
}

export default function Header() {
  const [open, setOpenState] = useState<MenuId | null>(null);
  /* The menu that was open last. Closed panels wait 20px to its left or right. */
  const [anchor, setAnchor] = useState<MenuId>('services');
  /* True when a menu opens from the closed state: it fades in without sliding. */
  const [instant, setInstant] = useState(true);
  const [scrolled, setScrolled] = useState(false);
  const [stackHeight, setStackHeight] = useState(0);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accordion, setAccordion] = useState<MenuId | null>(null);
  const panels = useRef<Partial<Record<MenuId, HTMLDivElement | null>>>({});

  /* The bar turns light after 20px of scroll. */
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  /* The menu area grows to the height of the open panel, or to 0 when closed. */
  useEffect(() => {
    const measure = () => setStackHeight(open ? panels.current[open]?.offsetHeight ?? 0 : 0);
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [open]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setOpen(null); setMobileOpen(false); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  /* Stop the page behind from scrolling while the phone menu is open. */
  useEffect(() => {
    document.documentElement.style.overflow = mobileOpen ? 'hidden' : '';
    return () => { document.documentElement.style.overflow = ''; };
  }, [mobileOpen]);

  function setOpen(next: MenuId | null) {
    setOpenState((current) => {
      if (next !== null) {
        setInstant(current === null);
        setAnchor(next);
      } else {
        setInstant(false);
      }
      return next;
    });
  }

  const light = scrolled || open !== null;
  const order = menus.map((m) => m.id);
  /* Where a panel sits sideways: 0 when open, otherwise 20px towards its side of the open one. */
  const shift = (id: MenuId) => {
    if (id === open) return 0;
    return order.indexOf(id) > order.indexOf(anchor) ? 20 : -20;
  };
  const panelClass = (id: MenuId) => `mega-panel${open === id ? ' is-active' : ''}`;
  const panelStyle = (id: MenuId) => ({ transform: `translateX(${shift(id)}px)` });
  const setPanel = (id: MenuId) => (el: HTMLDivElement | null) => { panels.current[id] = el; };

  return (
    <div className="nav-root">
      {/* ---------- Desktop ---------- */}
      <div
        className={`nav-contain nav-desktop${light ? ' is-light' : ''}${open ? ' is-open' : ''}`}
        onMouseLeave={() => setOpen(null)}
        onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOpen(null); }}
      >
        <div className="nav-bar">
          <a href="/" className="nav-logo" aria-label="Home page"><Logo name={site.name} /></a>
          <nav className="nav-links" aria-label="Main">
            {menus.map((m) => (
              <button
                key={m.id}
                type="button"
                className="nav-link"
                aria-expanded={open === m.id}
                aria-controls={`mega-${m.id}`}
                onMouseEnter={() => setOpen(m.id)}
                onFocus={() => setOpen(m.id)}
                onClick={(e) => (e.detail === 0 ? setOpen(open === m.id ? null : m.id) : setOpen(m.id))}
              >
                <span>{m.label}</span>
                <PlusIcon className="nav-link__icon" />
              </button>
            ))}
          </nav>
          <div className="nav-actions">
            <div className="nav-status"><span className="dot" />{site.status}</div>
            <a href={site.cta.href} className="btn btn--nav"><span className="btn__label">{site.cta.label}</span></a>
          </div>
        </div>
        <div className="nav-separator" />
        <div className={`mega-stack${instant ? ' is-instant' : ''}`} style={{ height: stackHeight }}>
          <div id="mega-services" className={panelClass('services')} style={panelStyle('services')} ref={setPanel('services')} inert={open !== 'services'}>
            <div className="mega-cols mega-cols--3">
              {services.map((c) => <LinkColumn key={c.title} column={c} />)}
            </div>
          </div>
          <div id="mega-our-work" className={panelClass('our-work')} style={panelStyle('our-work')} ref={setPanel('our-work')} inert={open !== 'our-work'}>
            <div className="mega-cols mega-cols--1-3">
              <LinkColumn column={ourWork} />
              <Column title="Featured case study">
                <div className="mega-pad"><CaseRotator active={open === 'our-work'} /></div>
              </Column>
            </div>
          </div>
          <div id="mega-company" className={panelClass('company')} style={panelStyle('company')} ref={setPanel('company')} inert={open !== 'company'}>
            <div className="mega-cols mega-cols--1-1-2">
              {company.map((c) => <LinkColumn key={c.title} column={c} />)}
              <Column title="Meet our team">
                <div className="mega-pad"><TeamScene /></div>
              </Column>
            </div>
          </div>
          <div id="mega-resources" className={panelClass('resources')} style={panelStyle('resources')} ref={setPanel('resources')} inert={open !== 'resources'}>
            <div className="mega-cols mega-cols--1-2-2">
              <LinkColumn column={resources} />
              <Column title="Featured story" className="mega-col--flex">
                <div className="mega-pad-lg"><StoryCard /></div>
              </Column>
              <Column title="Latest fundraising">
                <FundingList />
              </Column>
            </div>
          </div>
        </div>
      </div>

      {/* ---------- Phone ---------- */}
      <div className={`nav-contain nav-mobile${scrolled || mobileOpen ? ' is-light' : ''}${mobileOpen ? ' is-menu-open' : ''}`}>
        <div className="nav-bar nav-bar--mobile">
          <a href="/" className="nav-logo" aria-label="Home page"><Logo name={site.name} /></a>
          <button
            type="button"
            className="nav-toggle"
            aria-label="Toggle navigation"
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
            onClick={() => setMobileOpen((v) => !v)}
          >
            <span className="nav-toggle__tile"><PlusIcon className="nav-toggle__icon" /></span>
          </button>
        </div>
      </div>
      <div id="mobile-menu" className={`mobile-menu${mobileOpen ? ' is-open' : ''}`} inert={!mobileOpen}>
        <div className="mobile-menu__scroll">
          <ul className="mobile-list">
            {menus.map((m, i) => {
              const expanded = accordion === m.id;
              return (
                <li key={m.id} className={`mobile-item${expanded ? ' is-expanded' : ''}`} style={{ transitionDelay: mobileOpen ? `${250 + i * 70}ms` : '0ms' }}>
                  <button
                    type="button"
                    className="mobile-acc"
                    aria-expanded={expanded}
                    aria-controls={`mobile-panel-${m.id}`}
                    onClick={() => setAccordion(expanded ? null : m.id)}
                  >
                    <span>{m.label}</span>
                    <PlusIcon className="mobile-acc__icon" />
                  </button>
                  <div id={`mobile-panel-${m.id}`} className={`mobile-panel${expanded ? ' is-open' : ''}`} inert={!expanded}>
                    <div className="mobile-panel__clip">
                      <div className="mobile-panel__inner">
                        {m.id === 'services' && services.map((c) => <MobileColumn key={c.title} column={c} />)}
                        {m.id === 'our-work' && (
                          <>
                            <MobileColumn column={ourWork} hideTitle />
                            <CaseRotator active={mobileOpen && expanded} stacked />
                          </>
                        )}
                        {m.id === 'company' && (
                          <>
                            {company.map((c) => <MobileColumn key={c.title} column={c} />)}
                            <div className="mobile-media"><TeamCard /></div>
                          </>
                        )}
                        {m.id === 'resources' && (
                          <>
                            <MobileColumn column={resources} hideTitle />
                            <div className="mobile-media mobile-media--story"><StoryCard /></div>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
        <div className="mobile-menu__footer">
          <div className="nav-status"><span className="dot" />{site.status}</div>
          <a href={site.cta.href} className="btn"><span className="btn__label">{site.cta.label}</span></a>
        </div>
      </div>
    </div>
  );
}

function MobileColumn({ column, hideTitle = false }: { column: MenuColumn; hideTitle?: boolean }) {
  return (
    <div className="mobile-col">
      {!hideTitle && <div className="mobile-col__title">{column.title}</div>}
      <div className="mobile-col__links">
        {column.links.map((l) => (
          <a key={l.label} href={l.href} className="mobile-link">
            <MenuIcon name={l.icon} />
            <span>{l.label}</span>
          </a>
        ))}
      </div>
    </div>
  );
}
