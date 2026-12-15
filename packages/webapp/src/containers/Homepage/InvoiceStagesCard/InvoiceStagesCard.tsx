import { Button } from '@blueprintjs/core';
import intl from 'react-intl-universal';
import { useHistory } from 'react-router-dom';
import styles from '../DashboardBoard.module.css';
import { useDashboardInvoiceStages } from '../queries/useDashboardInvoiceStages';
import type { CSSProperties } from 'react';
import { useAppIntlContext } from '@/components/AppIntlProvider';

const stageColor = {
  draft: 'var(--homepage-stage-draft)',
  unpaid: 'var(--homepage-stage-unpaid)',
  'partially-paid': 'var(--homepage-stage-partial)',
  paid: 'var(--homepage-stage-paid)',
} as const;

/** Narrowest a stage may get, so a tiny share still shows its label. */
const MIN_GROW = 16;

/**
 * Where every invoice sits in its life: draft, awaiting payment, part paid, paid.
 */
export function InvoiceStagesCard() {
  const history = useHistory();
  const { currentLocale } = useAppIntlContext();
  const { stages, total, isPending, isError } = useDashboardInvoiceStages();
  const percent = new Intl.NumberFormat(currentLocale, {
    style: 'percent',
    minimumFractionDigits: 1,
    maximumFractionDigits: 2,
  });

  return (
    <section
      className={styles.panel}
      aria-label={intl.get('homepage.stages.title')}
    >
      <header className={styles.panelHead}>
        <div>
          <h2 className={styles.panelTitle}>
            {intl.get('homepage.stages.title')}
          </h2>
          {!isPending && !isError ? (
            <p className={styles.panelSubtitle}>
              {intl.get('homepage.stages.subtitle', { count: total })}
            </p>
          ) : null}
        </div>
        <Button
          type="button"
          variant="minimal"
          size="small"
          endIcon="arrow-right"
          onClick={() => history.push('/invoices')}
        >
          {intl.get('homepage.stages.view_all')}
        </Button>
      </header>

      {isError ? (
        <p className={styles.emptyState}>
          {intl.get('homepage.stages.unavailable')}
        </p>
      ) : !isPending && total === 0 ? (
        <p className={styles.emptyState}>{intl.get('homepage.stages.empty')}</p>
      ) : (
        <ol className={styles.stages}>
          {stages.map((stage) => (
            <li
              key={stage.key}
              className={styles.stage}
              style={
                {
                  '--stage-color': stageColor[stage.key],
                  flexGrow: Math.max(stage.share, MIN_GROW),
                } as CSSProperties
              }
            >
              <span className={styles.stageLabel}>
                {intl.get(stage.labelKey)}
              </span>
              {isPending ? (
                <span className={`${styles.stageSkeleton} bp6-skeleton`} />
              ) : (
                <strong className={styles.stageCount}>{stage.count}</strong>
              )}
              <span className={styles.stageShare}>
                {isPending ? '' : percent.format(stage.share / 100)}
              </span>
              <span className={styles.stageBar} aria-hidden />
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
