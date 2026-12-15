import { Icon } from '@blueprintjs/core';
import classNames from 'classnames';
import intl from 'react-intl-universal';
import styles from '../DashboardBoard.module.css';
import { formatDashboardAmount } from '../dashboardFormat';
import {
  DashboardMoney,
  HiddenDashboardValue,
} from '../DashboardSensitiveData';
import {
  useHomepageComparison,
  useHomepageDateRange,
  useHomepageVisibility,
} from '../HomepageProvider';
import { useDashboardBalanceSummaries } from '../queries/useDashboardBalanceSummaries';
import { useDashboardCashFlow } from '../queries/useDashboardCashFlow';
import { useDashboardNetProfit } from '../queries/useDashboardNetProfit';
import type { IconName } from '@blueprintjs/core';
import type { ReactNode } from 'react';
import { useAppIntlContext } from '@/components/AppIntlProvider';

type ChipTone = 'ok' | 'danger';

interface KpiProps {
  icon: IconName;
  label: string;
  isPending: boolean;
  value: ReactNode | null;
  chip?: { text: ReactNode; tone: ChipTone } | null;
}

function Kpi({ icon, label, isPending, value, chip }: KpiProps) {
  return (
    <div className={styles.kpi}>
      <div className={styles.kpiLabel}>
        <Icon icon={icon} size={14} aria-hidden />
        <span>{label}</span>
      </div>
      <div className={styles.kpiRow}>
        {isPending ? (
          <span className={classNames(styles.kpiSkeleton, 'bp6-skeleton')} />
        ) : (
          <span className={styles.kpiValue}>{value ?? '—'}</span>
        )}
        {!isPending && chip ? (
          <span
            className={classNames(
              styles.chip,
              chip.tone === 'ok' ? styles.chipOk : styles.chipDanger,
            )}
          >
            {chip.text}
          </span>
        ) : null}
      </div>
    </div>
  );
}

/**
 * Four headline numbers: profit, cash, and what is owed to / by the business.
 */
export function KpiStrip() {
  const { dateRange } = useHomepageDateRange();
  const { comparison } = useHomepageComparison();
  const { showSensitiveData } = useHomepageVisibility();
  const { currentLocale } = useAppIntlContext();
  const [start, end] = dateRange;

  const profitQuery = useDashboardNetProfit(start, end, comparison);
  const cashQuery = useDashboardCashFlow(start, end);
  const balances = useDashboardBalanceSummaries();

  const profit = profitQuery?.isSuccess ? profitQuery.data : undefined;
  const cash = cashQuery?.isSuccess ? cashQuery.data : undefined;
  const receivables = balances.receivables?.isSuccess
    ? balances.receivables.data
    : undefined;
  const payables = balances.payables?.isSuccess
    ? balances.payables.data
    : undefined;

  const money = (amount: number, currencyCode: string) => (
    <DashboardMoney
      amount={amount}
      visible={showSensitiveData}
      format={(value) => formatDashboardAmount(value, currencyCode)}
    />
  );

  const percent = new Intl.NumberFormat(currentLocale, {
    style: 'percent',
    maximumFractionDigits: 1,
    signDisplay: 'exceptZero',
  });

  const profitChange =
    profit && profit.previous !== 0
      ? (profit.current - profit.previous) / Math.abs(profit.previous)
      : null;

  const cashClosing = cash
    ? (cash.history.at(-1)?.balance ?? cash.openingBalance)
    : null;

  const overdueChip = (balance: typeof receivables): KpiProps['chip'] =>
    balance && balance.overdue > 0
      ? {
          tone: 'danger',
          text: showSensitiveData ? (
            intl.get('homepage.kpi.overdue_chip', {
              amount: formatDashboardAmount(
                balance.overdue,
                balance.currencyCode,
              ),
            })
          ) : (
            <>
              <HiddenDashboardValue />{' '}
              {intl.get('homepage.balance.overdue_status')}
            </>
          ),
        }
      : null;

  return (
    <section
      className={styles.kpis}
      aria-label={intl.get('homepage.kpi.label')}
    >
      <Kpi
        icon="timeline-line-chart"
        label={intl.get('homepage.kpi.net_profit')}
        isPending={!!profitQuery?.isPending}
        value={profit ? money(profit.current, profit.currencyCode) : null}
        chip={
          profitChange === null
            ? null
            : {
                tone: profitChange >= 0 ? 'ok' : 'danger',
                text: percent.format(profitChange),
              }
        }
      />
      <Kpi
        icon="bank-account"
        label={intl.get('homepage.kpi.cash_balance')}
        isPending={!!cashQuery?.isPending}
        value={
          cash && cashClosing !== null
            ? money(cashClosing, cash.currencyCode)
            : null
        }
        chip={
          cash && cash.netChange !== 0
            ? {
                tone: cash.netChange > 0 ? 'ok' : 'danger',
                text: showSensitiveData ? (
                  `${cash.netChange > 0 ? '+' : '−'}${formatDashboardAmount(
                    Math.abs(cash.netChange),
                    cash.currencyCode,
                  )}`
                ) : (
                  <HiddenDashboardValue />
                ),
              }
            : null
        }
      />
      <Kpi
        icon="arrow-bottom-left"
        label={intl.get('homepage.kpi.receivables')}
        isPending={!!balances.receivables?.isPending}
        value={
          receivables
            ? money(receivables.total, receivables.currencyCode)
            : null
        }
        chip={overdueChip(receivables)}
      />
      <Kpi
        icon="arrow-top-right"
        label={intl.get('homepage.kpi.payables')}
        isPending={!!balances.payables?.isPending}
        value={payables ? money(payables.total, payables.currencyCode) : null}
        chip={overdueChip(payables)}
      />
    </section>
  );
}
