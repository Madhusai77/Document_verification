import React from 'react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { UserRole } from '@/context/AuthContext';

interface RoleBadgeProps {
  role: UserRole;
  className?: string;
}

const RoleBadge: React.FC<RoleBadgeProps> = ({ role, className }) => {
  const roleConfig: Record<UserRole, { label: string; className: string }> = {
    admin: {
      label: 'Admin',
      className: 'bg-primary text-primary-foreground',
    },
    letters: {
      label: 'Letters',
      className: 'bg-secondary text-secondary-foreground',
    },
    contracts: {
      label: 'Contracts',
      className: 'bg-accent text-accent-foreground',
    },
    department: {
      label: 'Department',
      className: 'bg-muted text-muted-foreground',
    },
  };

  const config = roleConfig[role] || roleConfig.letters;

  return (
    <Badge variant="outline" className={cn(config.className, 'border-0', className)}>
      {config.label}
    </Badge>
  );
};

export default RoleBadge;
