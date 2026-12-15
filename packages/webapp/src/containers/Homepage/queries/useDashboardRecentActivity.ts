import { AbilitySubject, AuditLogAction } from '@/constants/abilityOption';
import { useAuditLogsQuery } from '@/hooks/query/audit-logs';
import { useAbilityContext } from '@/hooks/utils/useAbilityContext';

const ACTIVITY_LIMIT = 8;

export function useDashboardRecentActivity() {
  const ability = useAbilityContext();
  const canView = ability.can(AuditLogAction.View, AbilitySubject.AuditLog);
  const query = useAuditLogsQuery(
    { pageSize: ACTIVITY_LIMIT },
    { enabled: canView },
  );

  return {
    canView,
    items: canView ? (query.data?.data ?? []) : [],
    isPending: canView && query.isPending,
    isError: canView && query.isError,
  };
}
