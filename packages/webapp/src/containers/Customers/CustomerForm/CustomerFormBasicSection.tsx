import { ControlGroup, Icon as BlueprintIcon } from '@blueprintjs/core';
import intl from 'react-intl-universal';
import { CustomerTypeRadioField } from './CustomerTypeRadioField';
import {
  SalutationList,
  SalutationItem,
  DisplayNameList,
  useDisplayNameSynchronizer,
  FInputGroup,
  FFormGroup,
  Icon,
} from '@/components';
import {
  SettingsGrid,
  SettingsFull,
} from '@/containers/Preferences/General/SettingsSection';
import { useAutofocus } from '@/hooks';

export function CustomerFormBasicSection() {
  const firstNameFieldRef = useAutofocus<HTMLInputElement>();
  const { syncDisplayName, createFieldOnChange } = useDisplayNameSynchronizer();

  return (
    <SettingsGrid>
      {/**-----------Customer type. -----------*/}
      <SettingsFull>
        <CustomerTypeRadioField />
      </SettingsFull>

      {/**----------- Contact name -----------*/}
      <SettingsFull>
        <FFormGroup name={'salutation'} label={intl.get('contact_name')} fill>
          <ControlGroup fill>
            <SalutationList
              name={'salutation'}
              popoverProps={{ minimal: true }}
              onItemChange={(item: SalutationItem) =>
                syncDisplayName({ salutation: item.key })
              }
            />
            <FInputGroup
              name={'firstName'}
              placeholder={intl.get('first_name')}
              inputRef={(ref: HTMLInputElement | null) => {
                if (ref) firstNameFieldRef.current = ref;
              }}
              data-testId={'customer-first-name-input'}
              onChange={createFieldOnChange('firstName')}
              fill
            />
            <FInputGroup
              name={'lastName'}
              placeholder={intl.get('last_name')}
              data-testId={'customer-last-name-input'}
              onChange={createFieldOnChange('lastName')}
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
          <FInputGroup name={'code'} data-testId={'customer-code-input'} fill />
        </FFormGroup>
      </div>

      {/*----------- Company Name -----------*/}
      <div>
        <FFormGroup
          name={'companyName'}
          label={intl.get('company_name')}
          fill
        >
          <FInputGroup
            name={'companyName'}
            data-testId={'customer-company-name-input'}
            onChange={createFieldOnChange('companyName')}
            fill
          />
        </FFormGroup>
      </div>

      {/*----------- Display Name -----------*/}
      <SettingsFull>
        <FFormGroup
          name={'displayName'}
          label={intl.get('display_name')}
          helperText="This is the name that appears on invoices and emails."
          fill
        >
          <DisplayNameList
            name={'displayName'}
            popoverProps={{ minimal: true }}
            buttonProps={{
              fill: true,
              'data-testId': 'customer-display-name-select',
            }}
          />
        </FFormGroup>
      </SettingsFull>

      {/*------------ Vendor email -----------*/}
      <div>
        <FFormGroup name={'email'} label={intl.get('vendor_email')} fill>
          <FInputGroup
            name={'email'}
            leftIcon={<Icon icon="envelope" />}
            fill
          />
        </FFormGroup>
      </div>

      {/*------------ Vendor website -----------*/}
      <div>
        <FFormGroup name={'website'} label={intl.get('website')} fill>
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
        <FFormGroup name={'workPhone'} label={'Work phone'} fill>
          <FInputGroup name={'workPhone'} leftIcon="phone" fill />
        </FFormGroup>
      </div>

      <div>
        <FFormGroup name={'personalPhone'} label={'Mobile phone'} fill>
          <FInputGroup name={'personalPhone'} fill />
        </FFormGroup>
      </div>
    </SettingsGrid>
  );
}
