// @ts-nocheck
import React from 'react';
import {
  FormattedMessage as T,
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
          name={'billing_address_country'}
          label={<T id={'country'} />}
          fill
        >
          <FCountrySelect name={'billing_address_country'} />
        </FFormGroup>
      </div>

      <div>
        <FFormGroup
          name={'billing_address_city'}
          label={<T id={'city_town'} />}
          fill
        >
          <FInputGroup name={'billing_address_city'} fill />
        </FFormGroup>
      </div>

      <SettingsFull>
        <FFormGroup
          name={'billing_address1'}
          label={<T id={'address_line_1'} />}
          fill
        >
          <FTextArea name={'billing_address1'} fill />
        </FFormGroup>
      </SettingsFull>

      <SettingsFull>
        <FFormGroup
          name={'billing_address2'}
          label={<T id={'address_line_2'} />}
          fill
        >
          <FTextArea name={'billing_address2'} fill />
        </FFormGroup>
      </SettingsFull>

      <div>
        <FFormGroup
          name={'billing_address_phone'}
          label={<T id={'phone'} />}
          fill
        >
          <FInputGroup name={'billing_address_phone'} fill />
        </FFormGroup>
      </div>
    </SettingsGrid>
  );
}
