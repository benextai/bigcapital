// @ts-nocheck
import React from 'react';
import intl from 'react-intl-universal';
import { ControlGroup, Icon as BlueprintIcon } from '@blueprintjs/core';
import {
  Hint,
  FieldRequiredHint,
  SalutationList,
  DisplayNameList,
  FormattedMessage as T,
  FInputGroup,
  FFormGroup,
  Icon,
} from '@/components';
import { CustomerTypeRadioField } from './CustomerTypeRadioField';
import {
  SettingsGrid,
  SettingsFull,
} from '@/containers/Preferences/General/SettingsSection';
import { useAutofocus } from '@/hooks';

export function CustomerFormBasicSection({}) {
  const firstNameFieldRef = useAutofocus();

  return (
    <SettingsGrid>
      {/**-----------Customer type. -----------*/}
      <SettingsFull>
        <CustomerTypeRadioField />
      </SettingsFull>

      {/**----------- Contact name -----------*/}
      <SettingsFull>
        <FFormGroup name={'salutation'} label={<T id={'contact_name'} />} fill>
          <ControlGroup fill>
            <SalutationList
              name={'salutation'}
              popoverProps={{ minimal: true }}
            />
            <FInputGroup
              name={'first_name'}
              placeholder={intl.get('first_name')}
              inputRef={(ref) => (firstNameFieldRef.current = ref)}
              fill
            />
            <FInputGroup
              name={'last_name'}
              placeholder={intl.get('last_name')}
              fill
            />
          </ControlGroup>
        </FFormGroup>
      </SettingsFull>

      <div>
        <FFormGroup
          name={'code'}
          label={'Customer Code'}
          helperText="A unique account number to identify and search for the contact."
          fill
        >
          <FInputGroup name={'code'} fill />
        </FFormGroup>
      </div>

      {/*----------- Company Name -----------*/}
      <div>
        <FFormGroup
          name={'company_name'}
          label={<T id={'company_name'} />}
          fill
        >
          <FInputGroup name={'company_name'} fill />
        </FFormGroup>
      </div>

      {/*----------- Display Name -----------*/}
      <SettingsFull>
        <FFormGroup
          name={'display_name'}
          label={<T id={'display_name'} />}
          helperText="This is the name that appears on invoices and emails."
          fill
        >
          <DisplayNameList
            name={'display_name'}
            popoverProps={{ minimal: true }}
            buttonProps={{ fill: true }}
          />
        </FFormGroup>
      </SettingsFull>

      {/*------------ Vendor email -----------*/}
      <div>
        <FFormGroup name={'email'} label={<T id={'vendor_email'} />} fill>
          <FInputGroup
            name={'email'}
            leftIcon={<Icon icon="envelope" />}
            fill
          />
        </FFormGroup>
      </div>

      {/*------------ Vendor website -----------*/}
      <div>
        <FFormGroup name={'website'} label={<T id={'website'} />} fill>
          <FInputGroup
            name={'website'}
            placeholder={'http://'}
            leftIcon={<BlueprintIcon icon="globe-network" />}
            fill
          />
        </FFormGroup>
      </div>

      {/*------------ Phone numbers -----------*/}
      <div>
        <FFormGroup name={'work_phone'} label={'Work phone'} fill>
          <FInputGroup name={'work_phone'} leftIcon="phone" fill />
        </FFormGroup>
      </div>

      <div>
        <FFormGroup name={'personal_phone'} label={'Mobile phone'} fill>
          <FInputGroup name={'personal_phone'} fill />
        </FFormGroup>
      </div>
    </SettingsGrid>
  );
}
