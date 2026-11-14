import { FFormGroup, FormattedMessage as T, FTextArea } from '@/components';
import {
  SettingsGrid,
  SettingsFull,
} from '@/containers/Preferences/General/SettingsSection';

export function CustomerFormNotesSection() {
  return (
    <SettingsGrid>
      <SettingsFull>
        <FFormGroup name={'note'} label={<T id={'note'} />}>
          <FTextArea name={'note'} fill />
        </FFormGroup>
      </SettingsFull>
    </SettingsGrid>
  );
}
