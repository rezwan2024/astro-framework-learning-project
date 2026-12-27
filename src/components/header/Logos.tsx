/*
  Made-up company logos: a small drawn mark plus a name.
  They are original shapes, used where the reference shows client logos.
*/
export type BrandId = 'northwind' | 'velora' | 'tessel' | 'orbita' | 'kestrel' | 'stackline';

export function BrandLogo({ id }: { id: BrandId }) {
  switch (id) {
    case 'northwind':
      return (
        <span className="brand brand--two-line">
          <svg viewBox="0 0 18 16" width="20" height="18" aria-hidden="true" fill="currentColor">
            <path d="M9 0l3.2 5.4H5.800zM4.900 6.800h8.200L16 11.600H2zM0 16l1.300-3h15.400L18 16z" />
          </svg>
          <span className="brand__lines"><b>northwind</b><i>labs</i></span>
        </span>
      );
    case 'velora':
      return (
        <span className="brand brand--medium">
          <svg viewBox="0 0 16 16" width="17" height="17" aria-hidden="true" fill="currentColor">
            <path d="M1 2.500C1 1.100 2.100 0 3.500 0S6 1.100 6 2.500c0 4 1.500 7.500 4.500 10.500C6 13 1 8.500 1 2.500z" />
            <circle cx="12.500" cy="3" r="2.500" />
          </svg>
          <span>Velora</span>
        </span>
      );
    case 'tessel':
      return <span className="brand brand--heavy">tessel</span>;
    case 'orbita':
      return <span className="brand brand--heavy brand--wide">orbita</span>;
    case 'kestrel':
      return (
        <span className="brand brand--mark">
          <svg viewBox="0 0 30 16" width="30" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.200">
            <path d="M1.500 0v16M1.500 8h4l5-7M5.500 8l5 7M22 1.500h-5a3 3 0 0 0-3 3v7a3 3 0 0 0 3 3h5M25 1.500h4M25 14.500h4" />
          </svg>
          <span className="sr-only">kestrel</span>
        </span>
      );
    case 'stackline':
      return <span className="brand brand--mono">[stackline]</span>;
  }
}
