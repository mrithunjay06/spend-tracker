interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
}

export function BrandLogo({ size = 'md' }: BrandLogoProps) {
  const sizeClass = {
    sm: 'w-8 h-8 rounded-xl',
    md: 'w-9 h-9 rounded-xl',
    lg: 'w-12 h-12 rounded-2xl',
  }[size];

  return (
    <img
      src="./icons/icon-192.png"
      alt="SpendPulse"
      className={`${sizeClass} object-cover shrink-0 shadow-sm`}
    />
  );
}
