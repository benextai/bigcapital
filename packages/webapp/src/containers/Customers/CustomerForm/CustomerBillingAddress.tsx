import intl from 'react-intl-universal';
import {
  FFormGroup,
  FInputGroup,
  FCountrySelect,
  FTextArea,
} from '@/components';
import {
  SettingsGrid,
  SettingsFull,
} from '@/containers/Preferences/General/SettingsSection';

export function CustomerBillingAddress() {
  return (
    <SettingsGrid>
      <div>
        <FFormGroup
          name={'billingAddressCountry'}
          label={intl.get('country')}
          fill
        >
          <FCountrySelect name={'billingAddressCountry'} />
        </FFormGroup>
      </div>

      <div>
        <FFormGroup
          name={'billingAddressCity'}
          label={intl.get('city_town')}
          fill
        >
          <FInputGroup name={'billingAddressCity'} fill />
        </FFormGroup>
      </div>

      <SettingsFull>
        <FFormGroup
          name={'billingAddress1'}
          label={intl.get('address_line_1')}
          fill
        >
          <FTextArea name={'billingAddress1'} fill />
        </FFormGroup>
      </SettingsFull>

      <SettingsFull>
        <FFormGroup
          name={'billingAddress2'}
          label={intl.get('address_line_2')}
          fill
        >
          <FTextArea name={'billingAddress2'} fill />
        </FFormGroup>
      </SettingsFull>

      <div>
        <FFormGroup name={'billingAddressState'} label={intl.get('state')} fill>
          <FInputGroup name={'billingAddressState'} fill />
        </FFormGroup>
      </div>

      <div>
        <FFormGroup
          name={'billingAddressPostcode'}
          label={intl.get('zip_code')}
          fill
        >
          <FInputGroup name={'billingAddressPostcode'} fill />
        </FFormGroup>
      </div>

      <div>
        <FFormGroup
          name={'billingAddressPhone'}
          label={intl.get('phone')}
          fill
        >
          <FInputGroup name={'billingAddressPhone'} fill />
        </FFormGroup>
      </div>
    </SettingsGrid>
  );
}
