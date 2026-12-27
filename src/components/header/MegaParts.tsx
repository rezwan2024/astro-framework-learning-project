/* The special content inside the mega menu: case studies, team scene, story, funding. */
import { useEffect, useRef, useState } from 'react';
import { caseStudies, team, featuredStory, fundraising } from '../../data/site';
import { BrandLogo } from './Logos';

/*
  Three case studies. Every 4.5 seconds, while "active" is true, the card on
  top is wiped away downwards (400ms) and the next one shows underneath.
  The old text moves up and blurs out; the new text rises into place.
*/
export function CaseRotator({ active, stacked = false }: { active: boolean; stacked?: boolean }) {
  const [current, setCurrent] = useState(0);
  const [leaving, setLeaving] = useState(-1);

  useEffect(() => {
    if (!active) return;
    let clear = 0;
    const timer = window.setInterval(() => {
      setCurrent((c) => {
        setLeaving(c);
        return (c + 1) % caseStudies.length;
      });
      window.clearTimeout(clear);
      clear = window.setTimeout(() => setLeaving(-1), 450);
    }, 4500);
    return () => { window.clearInterval(timer); window.clearTimeout(clear); };
  }, [active]);

  return (
    <div className={`cs${stacked ? ' cs--stacked' : ''}`}>
      {caseStudies.map((cs, i) => (
        <a
          key={cs.client}
          href="#"
          className={`cs__item${i === current ? ' is-current' : ''}${i === leaving ? ' is-leaving' : ''}`}
          tabIndex={i === current ? 0 : -1}
          aria-hidden={i !== current}
        >
          <img className="cs__bg" src={cs.image} alt="" loading="lazy" />
          <span className="cs__shade" style={{ background: cs.shade }} />
          {stacked && <span className="cs__eyebrow cs__block">Featured case study</span>}
          <div className="cs__left">
            <div className="cs__block cs__head">
              <span className="cs__client"><BrandLogo id={cs.logo} /></span>
              <span className="cs__tags">
                {cs.tags.map((t) => <span key={t} className="cs__tag">{t}</span>)}
              </span>
            </div>
            <div className="cs__block">
              <p className="cs__summary">{cs.summary}</p>
            </div>
          </div>
          <div className="cs__right">
            {cs.stats.map((s) => (
              <div key={s.label} className="cs__block cs__stat">
                <h3>{s.value}</h3>
                <p>{s.label}</p>
              </div>
            ))}
          </div>
        </a>
      ))}
    </div>
  );
}

/* Drawn scene with 11 people. The picture follows the mouse slowly. */
export function TeamScene({ pan = true }: { pan?: boolean }) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [hot, setHot] = useState(-1);

  function onMove(e: React.MouseEvent) {
    if (!pan || !wrap.current || !canvas.current) return;
    const w = wrap.current.getBoundingClientRect();
    const fx = Math.min(1, Math.max(0, (e.clientX - w.left) / w.width));
    const fy = Math.min(1, Math.max(0, (e.clientY - w.top) / w.height));
    setOffset({
      x: -(canvas.current.offsetWidth - w.width) * fx,
      y: -(canvas.current.offsetHeight - w.height) * fy,
    });
  }

  return (
    <div className={`team${hot >= 0 ? ' has-hot' : ''}`} ref={wrap} onMouseMove={onMove}>
      <div
        className="team__canvas"
        ref={canvas}
        style={{ transform: `translate(${offset.x}px, ${offset.y}px)` }}
      >
        <img className="team__photo" src="/images/team/scene.webp" alt="" loading="lazy" />
        {team.map((p, i) => (
          <a
            key={p.name}
            href="#"
            className={`team__person${hot === i ? ' is-hot' : ''}`}
            style={{ left: `${p.left}%`, top: `${p.top}%` }}
            onMouseEnter={() => setHot(i)}
            onMouseLeave={() => setHot(-1)}
            onFocus={() => setHot(i)}
            onBlur={() => setHot(-1)}
          >
            <span className="team__pic">
              <img className="avatar" src={p.photo} alt="" width="27" height="27" loading="lazy" />
            </span>
            <span className="team__info">
              <span className="team__name">{p.name}</span>
              <span className="team__role">{p.role}</span>
            </span>
          </a>
        ))}
        {/* Dark layer above everyone except the hovered person. */}
        <div className="team__shade" />
      </div>
    </div>
  );
}

/* Phone menu: a smaller team card with the picture and five round faces. */
export function TeamCard() {
  return (
    <a href="#" className="mteam">
      <span className="mteam__photo"><img src="/images/team/scene.webp" alt="" loading="lazy" /></span>
      <span className="mteam__row">
        <span className="mteam__text">
          <span className="mteam__title">Meet our team</span>
          <span className="mteam__sub">Careers</span>
        </span>
        <span className="mteam__faces">
          {team.slice(0, 5).map((p) => <img key={p.name} src={p.photo} alt="" width="28" height="28" loading="lazy" />)}
        </span>
      </span>
    </a>
  );
}

/* Featured article card. A dotted pattern shows near the mouse. */
export function StoryCard() {
  const ref = useRef<HTMLAnchorElement>(null);
  function onMove(e: React.MouseEvent) {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - r.left}px`);
    el.style.setProperty('--my', `${e.clientY - r.top}px`);
  }
  return (
    <a href={featuredStory.href} className="story" ref={ref} onMouseMove={onMove}>
      <span className="story__pattern" aria-hidden="true" />
      <span className="story__top">
        <span className="story__tag">{featuredStory.tag}</span>
        <span className="story__title">{featuredStory.title}</span>
      </span>
      <span className="story__bottom">
        <span className="story__author">
          <img className="avatar" src={featuredStory.authorPhoto} alt="" width="20" height="20" loading="lazy" />
          {featuredStory.author}
        </span>
        <span className="story__date">{featuredStory.date}</span>
      </span>
    </a>
  );
}

export function FundingList() {
  return (
    <div className="funding">
      {fundraising.map((f) => (
        <div key={f.company} className="funding__row">
          <a href="#" className="funding__link">
            <span className="funding__body">
              <span className="funding__company"><BrandLogo id={f.logo} /><span className="sr-only">{f.company}</span></span>
              <span className="funding__numbers">
                <span className="funding__amount">{f.amount}</span>
                <span className="funding__detail">{f.detail}</span>
              </span>
            </span>
            <span className="funding__strip"><img src={f.strip} alt="" loading="lazy" /></span>
          </a>
        </div>
      ))}
    </div>
  );
}
