import { CheckCircle2, ShieldAlert, TicketCheck } from 'lucide-react';
import { TICKET_STATUS } from '../../utils/constants';
import { Badge } from '../ui/Badge';

export function TicketStatusBadge({ status, className = '' }) {
  if (status === TICKET_STATUS.VALIDE) {
    return (
      <Badge variant="success" className={className}>
        <CheckCircle2 className="h-3 w-3" />
        VALIDE
      </Badge>
    );
  }
  if (status === TICKET_STATUS.UTILISE) {
    return (
      <Badge variant="navy" className={className}>
        <TicketCheck className="h-3 w-3 text-pink" />
        UTILISE
      </Badge>
    );
  }
  return (
    <Badge variant="danger" className={className}>
      <ShieldAlert className="h-3 w-3" />
      INVALIDE
    </Badge>
  );
}
