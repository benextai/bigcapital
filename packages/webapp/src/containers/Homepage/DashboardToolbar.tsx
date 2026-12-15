import styles from './DashboardBoard.module.css';
import { DashboardComparisonSelect } from './DashboardComparisonSelect';
import { DashboardDateRangeButton } from './DashboardDateRangeButton';
import {
  useHomepageComparison,
  useHomepageDateRange,
} from './HomepageProvider';

/**
 * Reporting period and comparison controls for the dashboard numbers.
 */
export function DashboardToolbar() {
  const { dateRange, setDateRange } = useHomepageDateRange();
  const { comparison, setComparison } = useHomepageComparison();

  return (
    <div className={styles.period}>
      <DashboardDateRangeButton
        range={dateRange}
        onRangeChange={setDateRange}
      />
      <DashboardComparisonSelect
        comparison={comparison}
        onComparisonChange={setComparison}
      />
    </div>
  );
}
