import { Box } from '@/components';
import { CustomerFloatingActions } from './CustomerFloatingActions';
import { CustomerFormSections } from './CustomerFormFields';

export function CustomerFormContent() {
  return (
    <Box pt={'16px'}>
      <CustomerFormSections />
      <CustomerFloatingActions />
    </Box>
  );
}
