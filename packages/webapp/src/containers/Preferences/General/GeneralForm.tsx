import { Button, FormGroup, Intent } from '@blueprintjs/core';
import { TimezoneSelect, getTimezoneMetadata } from '@blueprintjs/datetime';
import classNames from 'classnames';
import { ErrorMessage, Form, useFormikContext } from 'formik';
import React from 'react';
import intl from 'react-intl-universal';
import { useHistory } from 'react-router-dom';
import styled from 'styled-components';
import { useGeneralFormContext } from './GeneralFormProvider';
import { shouldBaseCurrencyUpdate } from './utils';
import type { GeneralFormValues } from './types';
import {
  FieldRequiredHint,
  FormattedMessage as T,
  FFormGroup,
  FInputGroup,
  FSelect,
  FCountrySelect,
  Stack,
  Group,
} from '@/components';
import { SelectButton } from '@/components/Forms/Select';
import { NS } from '@/constants/classes';
import { getAllCurrenciesOptions } from '@/constants/currencies';
import { getFiscalYear } from '@/constants/fiscalYearOptions';
import { getLanguages } from '@/constants/languagesOptions';
import { inputIntent } from '@/utils';
import { BxDocs } from '@/containers/Documents/BxDocs';
import { SettingsSection, SettingsGrid, SettingsFull } from './SettingsSection';

export interface PreferencesGeneralFormProps {
  isSubmitting: boolean;
}

/**
 * Preferences general form.
 */
export function PreferencesGeneralForm({
  isSubmitting,
}: PreferencesGeneralFormProps) {
  const history = useHistory();

  const FiscalYear = getFiscalYear();
  const Languages = getLanguages();
  const Currencies = getAllCurrenciesOptions();

  const { dateFormats, baseCurrencyMutateAbility } = useGeneralFormContext()!;

  const baseCurrencyDisabled = (baseCurrencyMutateAbility ?? []).length > 0;

  // Handle close click.
  const handleCloseClick = () => {
    history.go(-1);
  };

  return (
    <Form>
      <SettingsWrap>
        <SettingsSection
          icon="office"
          title="Organization"
          subtitle="Shown on sales forms and purchase orders"
        >
          <SettingsGrid>
            <div>
              {/* ---------- Organization name ----------  */}
              <FFormGroup
                name={'name'}
                label={<T id={'organization_name'} />}
                labelInfo={<FieldRequiredHint />}
                helperText={
                  <T id={'shown_on_sales_forms_and_purchase_orders'} />
                }
                fastField={true}
              >
                <FInputGroup medium={'true'} name={'name'} fastField={true} />
              </FFormGroup>
            </div>

            <div>
              {/* ---------- Organization Tax Number ----------  */}
              <FFormGroup
                name={'taxNumber'}
                label={<T id={'organization_tax_number'} />}
                helperText={
                  <T id={'shown_on_sales_forms_and_purchase_orders'} />
                }
                fastField={true}
              >
                <FInputGroup
                  medium={'true'}
                  name={'taxNumber'}
                  fastField={true}
                />
              </FFormGroup>
            </div>

            <SettingsFull>
              {/* ---------- Industry ----------  */}
              <FFormGroup
                name={'industry'}
                label={<T id={'organization_industry'} />}
                fastField={true}
              >
                <FInputGroup
                  name={'industry'}
                  medium={'true'}
                  fastField={true}
                />
              </FFormGroup>
            </SettingsFull>

            <SettingsFull>
              {/* ---------- Location ---------- */}
              <FFormGroup
                name={'location'}
                label={<T id={'business_location'} />}
                fastField={true}
              >
                <FCountrySelect
                  name={'location'}
                  valueAccessor={'countryCode'}
                  placeholder={<T id={'select_business_location'} />}
                  popoverProps={{ minimal: true }}
                  fastField={true}
                />
              </FFormGroup>
            </SettingsFull>

            <SettingsFull>
              {/* ---------- Address ---------- */}
              <FFormGroup
                name={'address'}
                label={'Organization Address'}
                fastField
              >
                <Stack>
                  <FInputGroup
                    name={'address.address1'}
                    placeholder={'Address 1'}
                    fastField
                  />
                  <FInputGroup
                    name={'address.address2'}
                    placeholder={'Address 2'}
                    fastField
                  />
                  <Group spacing={15}>
                    <FInputGroup
                      name={'address.city'}
                      placeholder={'City'}
                      fastField
                    />
                    <FInputGroup
                      name={'address.postalCode'}
                      placeholder={'ZIP Code'}
                      fastField
                    />
                  </Group>
                  <Group spacing={15}>
                    <FInputGroup
                      name={'address.stateProvince'}
                      placeholder={'State or Province'}
                      fastField
                    />
                    <FInputGroup
                      name={'address.phone'}
                      placeholder={'Phone number'}
                      fastField
                    />
                  </Group>
                </Stack>
              </FFormGroup>
            </SettingsFull>

            <SettingsFull>
              {/* ---------- Document footer and billing email (saved as you type) ---------- */}
              <BxDocs route="#/settings/footer" className="bx-docs-part bx-docs-part--flush" />
            </SettingsFull>
          </SettingsGrid>
        </SettingsSection>

        <SettingsSection
          icon="globe"
          title="Regional"
          subtitle="Currency, fiscal year, language and formats"
        >
          <SettingsGrid>
            <div>
              {/* ----------  Base currency ----------  */}
              <FFormGroup
                name={'baseCurrency'}
                baseCurrencyDisabled={baseCurrencyDisabled}
                label={<T id={'baseCurrency'} />}
                labelInfo={<FieldRequiredHint />}
                helperText={
                  <T
                    id={
                      'you_can_t_change_the_base_currency_as_there_are_transactions'
                    }
                  />
                }
                fastField={true}
                shouldUpdate={shouldBaseCurrencyUpdate}
              >
                <FSelect
                  name={'baseCurrency'}
                  items={Currencies}
                  valueAccessor={'key'}
                  textAccessor={'name'}
                  labelAccessor={'key'}
                  placeholder={<T id={'select_base_currency'} />}
                  popoverProps={{ minimal: true }}
                  disabled={baseCurrencyDisabled}
                  fastField={true}
                  shouldUpdate={shouldBaseCurrencyUpdate}
                  baseCurrencyDisabled={baseCurrencyDisabled}
                />
              </FFormGroup>
            </div>

            <div>
              {/* --------- Fiscal Year ----------- */}
              <FFormGroup
                name={'fiscalYear'}
                label={<T id={'fiscalYear'} />}
                labelInfo={<FieldRequiredHint />}
                helperText={
                  <T id={'for_reporting_you_can_specify_any_month'} />
                }
                fastField={true}
              >
                <FSelect
                  name={'fiscalYear'}
                  items={FiscalYear}
                  valueAccessor={'key'}
                  textAccessor={'name'}
                  placeholder={<T id={'select_fiscal_year'} />}
                  popoverProps={{ minimal: true }}
                  fastField={true}
                />
              </FFormGroup>
            </div>

            <div>
              {/* ---------- Language ---------- */}
              <FormGroup
                name={'language'}
                label={<T id={'language'} />}
                labelInfo={<FieldRequiredHint />}
                fastField={true}
              >
                <FSelect
                  name={'language'}
                  items={Languages}
                  valueAccessor={'value'}
                  textAccessor={'name'}
                  placeholder={<T id={'select_language'} />}
                  popoverProps={{ minimal: true }}
                  fastField={true}
                />
              </FormGroup>
            </div>

            <div>
              {/* --------- Timezone ----------- */}
              <TimezoneField />
            </div>

            <div>
              {/* --------- Data format ----------- */}
              <FFormGroup
                name={'dateFormat'}
                label={<T id={'dateFormat'} />}
                labelInfo={<FieldRequiredHint />}
                helperText={<ErrorMessage name="dateFormat" />}
                fastField={true}
              >
                <FSelect
                  name={'dateFormat'}
                  items={dateFormats ?? []}
                  valueAccessor={'key'}
                  textAccessor={'label'}
                  placeholder={<T id={'select_date_format'} />}
                  popoverProps={{ minimal: true }}
                  fastField={true}
                />
              </FFormGroup>
            </div>
          </SettingsGrid>
        </SettingsSection>

        <CardFooterActions>
          <Button loading={isSubmitting} intent={Intent.PRIMARY} type="submit">
            <T id={'save'} />
          </Button>
          <Button onClick={handleCloseClick}>
            <T id={'close'} />
          </Button>
        </CardFooterActions>
      </SettingsWrap>
    </Form>
  );
}

const SettingsWrap = styled.div`
  max-width: 760px;
  margin: 0 auto;
`;

const CardFooterActions = styled.div`
  --x-color-border: #e0e7ea;
  --x-color-border: rgba(255, 255, 255, 0.15);

  padding-top: 16px;
  border-top: 1px solid var(--x-color-border);
  margin-top: 30px;

  .${NS}-button {
    min-width: 70px;

    + .${NS}-button {
      margin-left: 10px;
    }
  }
`;

function TimezoneField() {
  const { values, setFieldValue, touched, errors } =
    useFormikContext<GeneralFormValues>();
  const value = values?.timezone;
  const error = errors?.timezone;
  const isTouched = touched?.timezone;

  const compositeLabel = React.useMemo(() => {
    const placeholder = <T id={'select_time_zone'} />;
    if (!value) return placeholder;
    try {
      const zone = getTimezoneMetadata(value, new Date());
      return zone ? `${value} (${zone.shortName}) ${zone.offset}` : value;
    } catch (e) {
      return value; // fallback
    }
  }, [value]);

  return (
    <FFormGroup
      name={'timezone'}
      label={intl.get('time_zone')}
      labelInfo={<FieldRequiredHint />}
      intent={inputIntent({ error, touched: isTouched }) as Intent | undefined}
      helperText={<ErrorMessage name="timezone" />}
    >
      <TimezoneSelect
        value={value}
        onChange={(timezone: string) => setFieldValue('timezone', timezone)}
        fill
        popoverProps={{ minimal: true }}
      >
        <SelectButton
          text={compositeLabel}
          className={classNames({ 'is-selected': !!value })}
          fill
        />
      </TimezoneSelect>
    </FFormGroup>
  );
}
