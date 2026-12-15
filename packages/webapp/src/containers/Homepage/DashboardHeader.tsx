import { Button, Tooltip } from '@blueprintjs/core';
import { EyeOffIcon, EyeOpenIcon, RefreshIcon } from '@blueprintjs/icons';
import { useIsFetching } from '@tanstack/react-query';
import intl from 'react-intl-universal';
import { useHistory } from 'react-router-dom';
import styles from './DashboardBoard.module.css';
import { useHomepageVisibility } from './HomepageProvider';
import { AbilitySubject, SaleInvoiceAction } from '@/constants/abilityOption';
import { useRefreshDashboard } from '@/hooks/query/dashboard/queries';
import { dashboardKeys } from '@/hooks/query/dashboard/query-keys';
import { useAbilityContext } from '@/hooks/utils/useAbilityContext';

export function DashboardHeader() {
  const history = useHistory();
  const ability = useAbilityContext();
  const { showSensitiveData, setShowSensitiveData } = useHomepageVisibility();
  const { refresh } = useRefreshDashboard();
  const isRefreshing = useIsFetching({ queryKey: dashboardKeys.all() }) > 0;
  const canCreateInvoice = ability.can(
    SaleInvoiceAction.Create,
    AbilitySubject.Invoice,
  );

  return (
    <header className={styles.header}>
      <h1 className={styles.title}>{intl.get('homepage.dashboard.title')}</h1>
      <div className={styles.headerActions}>
        <Tooltip
          content={intl.get(
            showSensitiveData
              ? 'homepage.hide_sensitive_data'
              : 'homepage.show_sensitive_data',
          )}
          placement="bottom"
        >
          <Button
            type="button"
            variant="minimal"
            aria-label={intl.get('homepage.show_sensitive_data')}
            aria-pressed={showSensitiveData}
            icon={showSensitiveData ? <EyeOpenIcon /> : <EyeOffIcon />}
            onClick={() => setShowSensitiveData(!showSensitiveData)}
          />
        </Tooltip>
        <Tooltip content={intl.get('homepage.refresh')} placement="bottom">
          <Button
            type="button"
            variant="minimal"
            aria-label={intl.get('homepage.refresh')}
            icon={<RefreshIcon />}
            loading={isRefreshing}
            disabled={isRefreshing}
            onClick={() => refresh()}
          />
        </Tooltip>
        {canCreateInvoice ? (
          <Button
            type="button"
            className={styles.primaryAction}
            icon="plus"
            onClick={() => history.push('/invoices/new')}
          >
            {intl.get('homepage.new_invoice')}
          </Button>
        ) : null}
      </div>
    </header>
  );
}
