import classNames from 'classnames';
import intl from 'react-intl-universal';
import board from './DashboardBoard.module.css';
import { DashboardHeader } from './DashboardHeader';
import { DashboardToolbar } from './DashboardToolbar';
import { DashboardWidgetGrid } from './DashboardWidgetGrid';
import styles from './HomepageContent.module.css';
import { InvoiceStagesCard } from './InvoiceStagesCard/InvoiceStagesCard';
import { KpiStrip } from './KpiStrip/KpiStrip';
import { useDashboardRecentActivity } from './queries/useDashboardRecentActivity';
import { ReceivablesHealthCard } from './ReceivablesHealthCard/ReceivablesHealthCard';
import { RecentActivityCard } from './RecentActivityCard/RecentActivityCard';
import { RecentTransactionsCard } from './RecentTransactionsCard/RecentTransactionsCard';
import { AbilitySubject, SaleInvoiceAction } from '@/constants/abilityOption';
import { useAbilityContext } from '@/hooks/utils/useAbilityContext';

export function HomepageContent() {
  const ability = useAbilityContext();
  const { canView: canViewActivity } = useDashboardRecentActivity();
  const canViewInvoices = ability.can(
    SaleInvoiceAction.View,
    AbilitySubject.Invoice,
  );

  return (
    <main className={styles.root} aria-label={intl.get('homepage.title')}>
      <div className={board.page}>
        <DashboardHeader />
        <DashboardToolbar />

        <div
          className={classNames(
            board.board,
            !canViewActivity && board.boardFull,
          )}
        >
          <div className={board.main}>
            <KpiStrip />
            <div className={board.chartsRow}>
              <ReceivablesHealthCard />
              {canViewInvoices ? <InvoiceStagesCard /> : null}
            </div>
            <RecentTransactionsCard />
          </div>
          {canViewActivity ? <RecentActivityCard /> : null}
        </div>

        <h2 className={board.sectionTitle}>
          {intl.get('homepage.trends.title')}
        </h2>
        <DashboardWidgetGrid />
      </div>
    </main>
  );
}
