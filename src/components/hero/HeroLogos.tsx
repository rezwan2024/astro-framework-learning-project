/* Ten made-up company logos for the hero grid: simple marks and wordmarks in one color. */
import type { ProofLogoId } from '../../data/site';

export function ProofLogo({ id }: { id: ProofLogoId }) {
  switch (id) {
    case 'stackline':
      return <span className="plogo plogo--mono">[stackline]</span>;
    case 'orbita':
      return <span className="plogo plogo--heavy">orbita</span>;
    case 'juniper':
      return (
        <span className="plogo plogo--bold">
          <svg viewBox="0 0 20 20" width="19" height="19" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.800" strokeLinejoin="round">
            <path d="M10 2 17.500 6v8L10 18 2.500 14V6zM2.500 6 10 10l7.500-4M10 10v8" />
          </svg>
          <span>Juniper</span>
        </span>
      );
    case 'signal':
      return (
        <span className="plogo plogo--regular">
          <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
            <rect width="24" height="24" rx="6" fill="currentColor" />
            <path d="M13.500 5 7.500 13h4l-1 6 6-8h-4z" fill="#171719" />
          </svg>
          <span>Signal</span>
        </span>
      );
    case 'tessel':
      return <span className="plogo plogo--heavy plogo--big">tessel</span>;
    case 'kestrel':
      return (
        <span className="plogo plogo--light">
          <svg viewBox="0 0 16 18" width="16" height="18" aria-hidden="true" fill="currentColor">
            <rect x="0" y="0" width="4.500" height="4.500" rx="1" /><rect x="5.800" y="0" width="4.500" height="10" rx="1" /><rect x="11.500" y="0" width="4.500" height="4.500" rx="1" />
            <rect x="0" y="6.500" width="4.500" height="11.500" rx="1" /><rect x="5.800" y="12" width="4.500" height="6" rx="1" /><rect x="11.500" y="6.500" width="4.500" height="11.500" rx="1" />
          </svg>
          <span>kestrel</span>
        </span>
      );
    case 'onward':
      return (
        <span className="plogo plogo--bold">
          <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
            <rect width="24" height="24" rx="5" fill="currentColor" />
            <path d="M7 8h4v9M14 7v7.500a2.500 2.500 0 0 0 2.500 2.500H18" fill="none" stroke="#171719" strokeWidth="2.400" />
          </svg>
          <span>onward</span>
        </span>
      );
    case 'brightwell':
      return (
        <span className="plogo plogo--serif">
          <svg viewBox="0 0 12 16" width="11" height="15" aria-hidden="true" fill="currentColor">
            <rect x="0" y="0" width="2.600" height="16" /><rect x="4.700" y="0" width="2.600" height="11" /><rect x="9.400" y="0" width="2.600" height="7" />
          </svg>
          <span>Brightwell</span>
        </span>
      );
    case 'meridian':
      return <span className="plogo plogo--spaced">meridian</span>;
    case 'quanta':
      return (
        <span className="plogo plogo--small">
          <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
            <circle cx="12" cy="12" r="12" fill="currentColor" />
            <path d="M6.500 8.500h11M8 12h8M9.500 15.500h5" stroke="#171719" strokeWidth="2.200" strokeLinecap="round" />
          </svg>
          <span>quanta</span>
        </span>
      );
  }
}
