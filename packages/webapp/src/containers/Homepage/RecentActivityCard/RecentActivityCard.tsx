import { Button, Icon } from '@blueprintjs/core';
import intl from 'react-intl-universal';
import { useHistory } from 'react-router-dom';
import styles from '../DashboardBoard.module.css';
import { formatRelativeTime } from '../dashboardFormat';
import { useDashboardRecentActivity } from '../queries/useDashboardRecentActivity';
import type { IconName } from '@blueprintjs/core';
import { useAppIntlContext } from '@/components/AppIntlProvider';

type Tone = 'ok' | 'danger' | 'neutral';

const NUMBER_KEYS = [
  'invoiceNumber',
  'billNumber',
  'paymentNumber',
  'receiptNumber',
  'estimateNumber',
  'number',
  'referenceNo',
];

function getActivityTone(action: string): { icon: IconName; tone: Tone } {
  const key = action.toLowerCase();
  if (/(delete|void|reject|cancel|revers|writeoff|write_off)/.test(key)) {
    return { icon: 'issue', tone: 'danger' };
  }
  if (
    /(creat|pay|approv|deliver|open|convert|reconcil|import|send)/.test(key)
  ) {
    return { icon: 'tick-circle', tone: 'ok' };
  }
  return { icon: 'edit', tone: 'neutral' };
}

function getActivityCode(metadata?: Record<string, unknown> | null) {
  if (!metadata) return null;
  for (const key of NUMBER_KEYS) {
    const value = metadata[key];
    if (typeof value === 'string' || typeof value === 'number') {
      return String(value);
    }
  }
  return null;
}

const toneClass: Record<Tone, string> = {
  ok: styles.activityOk,
  danger: styles.activityDanger,
  neutral: styles.activityNeutral,
};

/**
 * Latest changes made in the organization, from the audit log.
 */
export function RecentActivityCard() {
  const history = useHistory();
  const { currentLocale } = useAppIntlContext();
  const { items, isPending, isError } = useDashboardRecentActivity();

  return (
    <aside
      className={styles.activity}
      aria-label={intl.get('homepage.activity.title')}
    >
      <header className={styles.panelHead}>
        <h2 className={styles.panelTitle}>
          {intl.get('homepage.activity.title')}
        </h2>
        <Button
          type="button"
          variant="minimal"
          size="small"
          onClick={() => history.push('/financial-reports/audit-log')}
        >
          {intl.get('homepage.activity.view_all')}
        </Button>
      </header>

      {isPending ? (
        <div className={styles.tableSkeleton}>
          {Array.from({ length: 5 }, (_, index) => (
            <span key={index} className="bp6-skeleton" />
          ))}
        </div>
      ) : isError || items.length === 0 ? (
        <p className={styles.emptyState}>
          {intl.get(
            isError
              ? 'homepage.activity.unavailable'
              : 'homepage.activity.empty',
          )}
        </p>
      ) : (
        <ol className={styles.activityList}>
          {items.map((item) => {
            const { icon, tone } = getActivityTone(item.action);
            const code = getActivityCode(item.metadata);
            return (
              <li key={item.id} className={styles.activityItem}>
                <Icon
                  icon={icon}
                  size={16}
                  className={toneClass[tone]}
                  aria-hidden
                />
                <div className={styles.activityBody}>
                  <p className={styles.activityTitle}>{item.summary}</p>
                  <p className={styles.activityMeta}>
                    {[
                      formatRelativeTime(item.createdAt, currentLocale),
                      item.userName,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                </div>
                {code ? (
                  <span className={styles.activityCode}>{code}</span>
                ) : null}
              </li>
            );
          })}
        </ol>
      )}
    </aside>
  );
}
