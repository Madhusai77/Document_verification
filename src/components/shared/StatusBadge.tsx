import React from 'react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

type Status = 'pending' | 'approved' | 'rejected';

interface StatusBadgeProps {
  status: Status;
  className?: string;
}

const StatusBadge: React.FC<StatusBadgeProps> = ({ status, className }) => {
  const statusConfig = {
    pending: {
      label: 'Pending',
      className: 'bg-status-pending text-status-pending-foreground hover:bg-status-pending/90',
    },
    approved: {
      label: 'Approved',
      className: 'bg-status-approved text-status-approved-foreground hover:bg-status-approved/90',
    },
    rejected: {
      label: 'Rejected',
      className: 'bg-status-rejected text-status-rejected-foreground hover:bg-status-rejected/90',
    },
  };

  const config = statusConfig[status] || statusConfig.pending;

  return (
    <Badge className={cn(config.className, className)}>
      {config.label}
    </Badge>
  );
};

export default StatusBadge;
