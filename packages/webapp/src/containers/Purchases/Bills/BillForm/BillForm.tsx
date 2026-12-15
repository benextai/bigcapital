import { Intent } from '@blueprintjs/core';
import { css } from '@emotion/css';
import { Formik, Form, type FormikHelpers } from 'formik';
import { isEmpty } from 'lodash';
import { useMemo } from 'react';
import intl from 'react-intl-universal';
import { useHistory } from 'react-router-dom';
import { BillFloatingActions } from './BillFloatingActions';
import { EditBillFormSchema, CreateBillFormSchema } from './BillForm.schema';
import { BillFormEntriesActions } from './BillFormEntriesActions';
import { BillFormFooter } from './BillFormFooter';
import { BillFormHeader } from './BillFormHeader';
import { useBillFormContext } from './BillFormProvider';
import { BillFormTopBar } from './BillFormTopBar';
import { BillFormBody as BillItemsEntriesEditor } from './BillItemsEntriesEditor';
import {
  defaultBill,
  filterNonZeroEntries,
  transformToEditForm,
  transformFormValuesToRequest,
  handleErrors,
  type BillFormValues,
} from './utils';
import { AppToaster, Box } from '@/components';
import { PageForm } from '@/components/PageForm';
import { SettingsSection } from '@/containers/Preferences/General/SettingsSection';
import { useCurrentOrganizationBaseCurrency } from '@/hooks/query';
import { safeSumBy } from '@/utils';

type BillSubmitError = {
  data?: { errors?: { type: string }[] };
};

/**
 * Bill form.
 */
function BillFormInner() {
  const baseCurrency = useCurrentOrganizationBaseCurrency();

  const history = useHistory();

  // Bill form context.
  const { bill, isNewMode, submitPayload, createBillMutate, editBillMutate } =
    useBillFormContext();

  // Initial values in create and edit mode.
  const initialValues = useMemo<BillFormValues>(
    () => ({
      ...(!isEmpty(bill)
        ? transformToEditForm(bill!)
        : {
            ...defaultBill,
            currencyCode: baseCurrency ?? '',
          }),
    }),
    [bill, baseCurrency],
  );

  // Handles form submit.
  const handleFormSubmit = (
    values: BillFormValues,
    { setSubmitting, setErrors, resetForm }: FormikHelpers<BillFormValues>,
  ) => {
    const entries = filterNonZeroEntries(values.entries);
    const totalQuantity = safeSumBy(entries, 'quantity');

    if (totalQuantity === 0) {
      AppToaster.show({
        message: intl.get('quantity_cannot_be_zero_or_empty'),
        intent: Intent.DANGER,
      });
      setSubmitting(false);
      return;
    }
    const form = {
      ...transformFormValuesToRequest(values),
      open: submitPayload.status,
    };
    // Handle the request success.
    const onSuccess = () => {
      AppToaster.show({
        message: intl.get(
          isNewMode
            ? 'the_bill_has_been_created_successfully'
            : 'the_bill_has_been_edited_successfully',
        ),
        intent: Intent.SUCCESS,
      });
      setSubmitting(false);

      if (submitPayload.redirect) {
        history.push('/bills');
      }
      if (submitPayload.resetForm) {
        resetForm();
      }
    };
    // Handle the request error.
    const onError = (error: BillSubmitError) => {
      handleErrors(error?.data?.errors ?? [], { setErrors });
      setSubmitting(false);
    };
    if (isNewMode) {
      createBillMutate(form).then(onSuccess).catch(onError);
    } else {
      editBillMutate([bill!.id, form]).then(onSuccess).catch(onError);
    }
  };

  return (
    <Formik
      validationSchema={isNewMode ? CreateBillFormSchema : EditBillFormSchema}
      initialValues={initialValues}
      onSubmit={handleFormSubmit}
    >
      <Form
        className={css({
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          flex: 1,
        })}
      >
        <PageForm flex={1}>
          <PageForm.Body>
            <BillFormTopBar />

            <Box className="txn-panels" p="20px 32px 28px">
              <SettingsSection icon="document" title="Bill details">
                <div className="txn-zone txn-zone--details">
                  <BillFormHeader />
                </div>
              </SettingsSection>

              <SettingsSection icon="th-list" title="Items">
                <div className="txn-zone txn-zone--items">
                  <BillFormEntriesActions />
                  <BillItemsEntriesEditor />
                </div>
                <div className="txn-zone txn-zone--footer">
                  <BillFormFooter />
                </div>
              </SettingsSection>
            </Box>
          </PageForm.Body>

          <PageForm.Footer>
            <BillFloatingActions />
          </PageForm.Footer>
        </PageForm>
      </Form>
    </Formik>
  );
}
export const BillForm = BillFormInner;
