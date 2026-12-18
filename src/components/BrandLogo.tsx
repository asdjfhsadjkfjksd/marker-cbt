export function BrandLogo() {
  return (
    <>
      <style>{`
        .marker-brand-lockup{display:inline-flex;align-items:center;gap:10px}
        .marker-brand-symbol{display:block;width:36px;height:36px;flex:0 0 auto}
        .marker-brand-symbol svg{width:100%;height:100%}
        .marker-brand-wordmark{color:var(--color-text);font-family:var(--sans);font-size:21px;font-weight:750;letter-spacing:-.055em;line-height:1}
      `}</style>
      <span className="marker-brand-lockup">
        <span className="marker-brand-symbol" aria-hidden="true">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 32 32"
            fill="none"
            focusable="false"
          >
            <rect width="32" height="32" rx="8" fill="#171717" />
            <path d="M7 18L10.5 14.5L16.5 20.5L13 24Z" fill="#F59E0B" />
            <path d="M13 24L9.5 20.5L21.5 8.5L25 12Z" fill="#FAF9F6" />
          </svg>
        </span>
        <span className="marker-brand-wordmark">marker</span>
      </span>
    </>
  )
}
