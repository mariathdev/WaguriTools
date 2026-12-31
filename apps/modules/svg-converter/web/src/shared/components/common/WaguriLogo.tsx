interface LogoProps {
  className?: string;
  showWordmark?: boolean;
  showSubtitle?: boolean;
  iconAlt?: string;
  wordmarkClassName?: string;
}

export const WaguriIcon = ({ className = 'h-8 w-auto', alt = '' }) => (
  <img src="/waguri-mark.svg" alt={alt} width={140} height={154} className={className} style={{ filter: 'invert(1)' }} />
);

export const WaguriLogo = ({ className = 'h-8 w-auto', showWordmark = true, iconAlt = '' }: LogoProps) =>
  showWordmark ? (
    <img src="/waguri.svg" alt="Waguri" width={1915} height={609} className={className} />
  ) : (
    <WaguriIcon className={className} alt={iconAlt} />
  );
