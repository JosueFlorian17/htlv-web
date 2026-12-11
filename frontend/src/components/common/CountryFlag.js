"use client";

export default function CountryFlag({ code, title, className = "w-6 h-4 rounded-[2px] shadow-2xs shrink-0 inline-block border border-slate-200 object-cover" }) {
  const upper = (code || '').toUpperCase();

  if (upper === 'US') {
    return (
      <img
        src="/flags/us.webp"
        alt={title || 'United States'}
        title={title || 'United States'}
        className={className}
      />
    );
  }

  if (upper === 'GB' || upper === 'UK') {
    return (
      <img
        src="/flags/gb.webp"
        alt={title || 'United Kingdom'}
        title={title || 'United Kingdom'}
        className={className}
      />
    );
  }

  if (upper === 'PE') {
    return (
      <svg viewBox="0 0 3 2" className={className} role="img" aria-label={title || 'Perú'}>
        <title>{title || 'Perú'}</title>
        <rect width="1" height="2" x="0" fill="#D91023" />
        <rect width="1" height="2" x="1" fill="#FFFFFF" />
        <rect width="1" height="2" x="2" fill="#D91023" />
      </svg>
    );
  }

  if (upper === 'JP') {
    return (
      <svg viewBox="0 0 3 2" className={className} role="img" aria-label={title || 'Japan'}>
        <title>{title || 'Japan'}</title>
        <rect width="3" height="2" fill="#FFFFFF" />
        <circle cx="1.5" cy="1" r="0.6" fill="#BC002D" />
      </svg>
    );
  }

  if (upper === 'FR') {
    return (
      <svg viewBox="0 0 3 2" className={className} role="img" aria-label={title || 'France'}>
        <title>{title || 'France'}</title>
        <rect width="1" height="2" x="0" fill="#0055A4" />
        <rect width="1" height="2" x="1" fill="#FFFFFF" />
        <rect width="1" height="2" x="2" fill="#EF4135" />
      </svg>
    );
  }

  if (upper === 'BR') {
    return (
      <svg viewBox="0 0 20 14" className={className} role="img" aria-label={title || 'Brazil'}>
        <title>{title || 'Brazil'}</title>
        <rect width="20" height="14" fill="#009C3B" />
        <polygon points="10,1.7 18.3,7 10,12.3 1.7,7" fill="#FFDF00" />
        <circle cx="10" cy="7" r="3.5" fill="#002776" />
      </svg>
    );
  }

  if (upper === 'ES') {
    return (
      <svg viewBox="0 0 3 2" className={className} role="img" aria-label={title || 'Spain'}>
        <title>{title || 'Spain'}</title>
        <rect width="3" height="2" fill="#AA151B" />
        <rect width="3" height="1" y="0.5" fill="#F1BF00" />
      </svg>
    );
  }

  return null;
}
