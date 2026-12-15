import { Button, Icon } from '@blueprintjs/core';
import classNames from 'classnames';
import { useState } from 'react';
import intl from 'react-intl-universal';
import { useHistory } from 'react-router-dom';
import styles from '../DashboardBoard.module.css';
import { formatRelativeTime } from '../dashboardFormat';
import { HiddenDashboardValue } from '../DashboardSensitiveData';
import { useHomepageVisibility } from '../HomepageProvider';
import { useDashboardRecentTransactions } from '../queries/useDashboardRecentTransactions';
import type {
  RecentTransaction,
  StatusTone,
  TransactionKind,
} from '../queries/useDashboardRecentTransactions';
import { useAppIntlContext } from '@/components/AppIntlProvider';
import { DRAWERS } from '@/constants/drawers';
import { useDrawerActions } from '@/hooks/state';

type Filter = 'all' | TransactionKind;

const toneClass: Record<StatusTone, string> = {
  neutral: styles.badgeNeutral,
  success: styles.badgeOk,
  warning: styles.badgeWarn,
  danger: styles.badgeDanger,
  info: styles.badgeInfo,
};

/**
 * Latest invoices and bills with status, so overdue items are one glance away.
 */
export function RecentTransactionsCard() {
  const history = useHistory();
  const { openDrawer } = useDrawerActions();
  const { currentLocale } = useAppIntlContext();
  const { showSensitiveData } = useHomepageVisibility();
  const { items, canViewInvoices, canViewBills, isPending, isEmpty } =
    useDashboardRecentTransactions();
  const [filter, setFilter] = useState<Filter>('all');

  const filters: Filter[] = [
    'all',
    ...(canViewInvoices ? (['invoice'] as const) : []),
    ...(canViewBills ? (['bill'] as const) : []),
  ];
  const visible = items.filter(
    (item) => filter === 'all' || item.kind === filter,
  );

  const handleOpen = ({ kind, id }: RecentTransaction) => {
    if (kind === 'invoice') {
      openDrawer(DRAWERS.INVOICE_DETAILS, { invoiceId: id });
    } else {
      openDrawer(DRAWERS.BILL_DETAILS, { billId: id });
    }
  };

  return (
    <section
      className={styles.panel}
      aria-label={intl.get('homepage.recent.title')}
    >
      <header className={styles.panelHead}>
        <h2 className={styles.panelTitle}>
          {intl.get('homepage.recent.title')}
        </h2>
        <div className={styles.panelTools}>
          {filters.length > 2 ? (
            <div className={styles.chips} role="group">
              {filters.map((option) => (
                <button
                  key={option}
                  type="button"
                  className={classNames(
                    styles.filterChip,
                    option === filter && styles.filterChipActive,
                  )}
                  aria-pressed={option === filter}
                  onClick={() => setFilter(option)}
                >
                  {intl.get(`homepage.recent.filter_${option}`)}
                </button>
              ))}
            </div>
          ) : null}
          <Button
            type="button"
            variant="minimal"
            size="small"
            endIcon="arrow-right"
            onClick={() =>
              history.push(filter === 'bill' ? '/bills' : '/invoices')
            }
          >
            {intl.get('homepage.recent.view_all')}
          </Button>
        </div>
      </header>

      {isPending ? (
        <div className={styles.tableSkeleton}>
          {Array.from({ length: 4 }, (_, index) => (
            <span key={index} className="bp6-skeleton" />
          ))}
        </div>
      ) : isEmpty || visible.length === 0 ? (
        <p className={styles.emptyState}>{intl.get('homepage.recent.empty')}</p>
      ) : (
        <div className={styles.tableScroll}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th scope="col">
                  {intl.get('homepage.recent.col_transaction')}
                </th>
                <th scope="col" className={styles.colWide}>
                  {intl.get('homepage.recent.col_type')}
                </th>
                <th scope="col">{intl.get('homepage.recent.col_status')}</th>
                <th scope="col" className={styles.colWide}>
                  {intl.get('homepage.recent.col_due')}
                </th>
                <th scope="col" className={styles.colEnd}>
                  {intl.get('homepage.recent.col_amount')}
                </th>
                <th
                  scope="col"
                  className={classNames(styles.colEnd, styles.colWide)}
                >
                  {intl.get('homepage.recent.col_updated')}
                </th>
              </tr>
            </thead>
            <tbody>
              {visible.map((item) => (
                <tr
                  key={item.key}
                  className={styles.row}
                  tabIndex={0}
                  onClick={() => handleOpen(item)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') handleOpen(item);
                  }}
                >
                  <td>
                    <div className={styles.docCell}>
                      <span className={styles.docIcon} aria-hidden>
                        <Icon
                          icon={
                            item.kind === 'invoice' ? 'document' : 'credit-card'
                          }
                          size={16}
                        />
                      </span>
                      <span className={styles.docText}>
                        <span className={styles.docNumber}>{item.number}</span>
                        <span className={styles.docParty}>{item.party}</span>
                      </span>
                    </div>
                  </td>
                  <td className={styles.colWide}>
                    {intl.get(`homepage.recent.type_${item.kind}`)}
                  </td>
                  <td>
                    <span
                      className={classNames(
                        styles.badge,
                        toneClass[item.statusTone],
                      )}
                    >
                      {item.statusLabel}
                    </span>
                  </td>
                  <td className={classNames(styles.colWide, styles.muted)}>
                    {item.dueDate ?? '—'}
                  </td>
                  <td className={classNames(styles.colEnd, styles.amount)}>
                    {showSensitiveData ? item.amount : <HiddenDashboardValue />}
                  </td>
                  <td
                    className={classNames(
                      styles.colEnd,
                      styles.colWide,
                      styles.muted,
                    )}
                  >
                    {formatRelativeTime(item.createdAt, currentLocale)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
