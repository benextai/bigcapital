import intl from 'react-intl-universal';
import { FFormGroup, FTextArea } from '@/components';
import {
  SettingsGrid,
  SettingsFull,
} from '@/containers/Preferences/General/SettingsSection';

export function CustomerFormNotesSection() {
  return (
    <SettingsGrid>
      <SettingsFull>
        <FFormGroup name={'note'} label={intl.get('note')}>
          <FTextArea name={'note'} fill />
        </FFormGroup>
      </SettingsFull>
    </SettingsGrid>
  );
}
