import { getCategoryIcon } from '../../lib/icons';

interface CategoryBadgeProps {
  icon?: string | null;
  color?: string | null;
  size?: 'sm' | 'md' | 'lg';
}

export function CategoryBadge({
  icon,
  color = '#64748B',
  size = 'md',
}: CategoryBadgeProps) {
  const IconComponent = getCategoryIcon(icon);
  const safeColor = color || '#64748B';

  const sizeClasses = {
    sm: 'w-8 h-8 rounded-lg',
    md: 'w-10 h-10 rounded-xl',
    lg: 'w-12 h-12 rounded-2xl',
  }[size];

  const iconSize = {
    sm: 16,
    md: 19,
    lg: 22,
  }[size];

  return (
    <div
      className={`${sizeClasses} flex items-center justify-center shrink-0 border`}
      style={{
        backgroundColor: `${safeColor}1F`,
        borderColor: `${safeColor}40`,
        color: safeColor,
      }}
    >
      <IconComponent size={iconSize} strokeWidth={2.1} />
    </div>
  );
}
