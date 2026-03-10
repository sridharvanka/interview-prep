import { Badge } from '@/components/ui/badge';
import { ROLE_COLORS, ROLE_LABELS } from '@/lib/constants/categories';
import { cn } from '@/lib/utils';
import type { Role } from '@/lib/db/types';

interface RoleBadgeProps {
  role: Role;
  size?: 'sm' | 'default';
}

export function RoleBadge({ role, size = 'default' }: RoleBadgeProps) {
  const colors = ROLE_COLORS[role];
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full font-medium border',
        colors.bg, colors.text, colors.border,
        size === 'sm' ? 'px-1.5 py-0 text-xs' : 'px-2 py-0.5 text-xs'
      )}
    >
      {role}
    </span>
  );
}
