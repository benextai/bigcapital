import { CustomerFloatingActions } from './CustomerFloatingActions';
import { CustomerFormSections } from './CustomerFormFields';
import { Box } from '@/components';

export function CustomerFormContent() {
  return (
    <Box pt={'16px'}>
      <CustomerFormSections />
      <CustomerFloatingActions />
    </Box>
  );
}
