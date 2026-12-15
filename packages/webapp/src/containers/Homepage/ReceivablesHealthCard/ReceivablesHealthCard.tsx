import classNames from 'classnames';
import { useState } from 'react';
import intl from 'react-intl-universal';
import styles from '../DashboardBoard.module.css';
import { formatDashboardAmount } from '../dashboardFormat';
import { DashboardMoney } from '../DashboardSensitiveData';
import { useHomepageVisibility } from '../HomepageProvider';
import { useDashboardBalanceSummaries } from '../queries/useDashboardBalanceSummaries';
import { useAppIntlContext } from '@/components/AppIntlProvider';

type Side = 'receivables' | 'payables';

const RADIUS = 62;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const SEGMENT_GAP = 3;

/**
 * Ring showing how much of what is owed is still inside its payment terms.
 */
export function ReceivablesHealthCard() {
  const { showSensitiveData } = useHomepageVisibility();
  const { currentLocale } = useAppIntlContext();
  const summaries = useDashboardBalanceSummaries();
  const sides = (['receivables', 'payables'] as const).filter(
    (side) => summaries[side],
  );
  const [selected, setSelected] = useState<Side>('receivables');
  const side = sides.includes(selected) ? selected : sides[0];
  const query = side ? summaries[side] : undefined;
  const balance = query?.isSuccess ? query.data : undefined;

  const total = balance?.total ?? 0;
  const notYetDue = balance?.notYetDue ?? 0;
  const overdue = balance?.overdue ?? 0;
  const hasBalance = total > 0;
  const onTime = hasBalance ? notYetDue / total : 0;

  const okLength = hasBalance ? (notYetDue / total) * CIRCUMFERENCE : 0;
  const overdueLength = hasBalance ? (overdue / total) * CIRCUMFERENCE : 0;
  const both = okLength > 0 && overdueLength > 0;
  const gap = both ? SEGMENT_GAP : 0;

  const percent = new Intl.NumberFormat(currentLocale, {
    style: 'percent',
    maximumFractionDigits: 1,
  });

  const legend = [
    {
      key: 'ok',
      label: intl.get('homepage.balance.not_yet_due'),
      amount: notYetDue,
      className: styles.dotOk,
    },
    {
      key: 'overdue',
      label: intl.get('overdue'),
      amount: overdue,
      className: styles.dotDanger,
    },
  ];

  return (
    <section
      className={styles.panel}
      aria-label={intl.get('homepage.health.title')}
    >
      <header className={styles.panelHead}>
        <h2 className={styles.panelTitle}>
          {intl.get('homepage.health.title')}
        </h2>
        {sides.length > 1 ? (
          <div className={styles.chips} role="group">
            {sides.map((option) => (
              <button
                key={option}
                type="button"
                className={classNames(
                  styles.filterChip,
                  option === side && styles.filterChipActive,
                )}
                aria-pressed={option === side}
                onClick={() => setSelected(option)}
              >
                {intl.get(`homepage.kpi.${option}`)}
              </button>
            ))}
          </div>
        ) : null}
      </header>

      <div className={styles.healthBody}>
        <div className={styles.donut}>
          <svg
            viewBox="0 0 160 160"
            role="img"
            aria-label={intl.get('homepage.health.chart_label')}
          >
            <circle
              className={styles.donutTrack}
              cx="80"
              cy="80"
              r={RADIUS}
              fill="none"
              strokeWidth="9"
            />
            {okLength > 0 ? (
              <circle
                className={styles.donutOk}
                cx="80"
                cy="80"
                r={RADIUS}
                fill="none"
                strokeWidth="9"
                strokeLinecap="round"
                strokeDasharray={`${Math.max(okLength - gap, 0.5)} ${CIRCUMFERENCE}`}
                transform="rotate(-90 80 80)"
              />
            ) : null}
            {overdueLength > 0 ? (
              <circle
                className={styles.donutDanger}
                cx="80"
                cy="80"
                r={RADIUS}
                fill="none"
                strokeWidth="9"
                strokeLinecap="round"
                strokeDasharray={`${Math.max(overdueLength - gap, 0.5)} ${CIRCUMFERENCE}`}
                strokeDashoffset={-okLength}
                transform="rotate(-90 80 80)"
              />
            ) : null}
          </svg>
          <div className={styles.donutCenter}>
            {query?.isPending ? (
              <span
                className={classNames(styles.kpiSkeleton, 'bp6-skeleton')}
              />
            ) : (
              <>
                <strong className={styles.donutValue}>
                  {hasBalance ? percent.format(onTime) : '—'}
                </strong>
                <span className={styles.donutCaption}>
                  {hasBalance
                    ? intl.get('homepage.health.on_time')
                    : intl.get('homepage.health.empty')}
                </span>
              </>
            )}
          </div>
        </div>

        <ul className={styles.legend}>
          {legend.map(({ key, label, amount, className }) => (
            <li key={key} className={styles.legendItem}>
              <span className={classNames(styles.dot, className)} aria-hidden />
              <span className={styles.legendLabel}>{label}</span>
              <span className={styles.legendValue}>
                {balance ? (
                  <DashboardMoney
                    amount={amount}
                    visible={showSensitiveData}
                    format={(value) =>
                      formatDashboardAmount(value, balance.currencyCode)
                    }
                  />
                ) : (
                  '—'
                )}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
