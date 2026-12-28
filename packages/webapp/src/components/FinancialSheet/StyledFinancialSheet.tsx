import styled from 'styled-components';

interface FinancialSheetRootProps {
  $minimal?: boolean;
  $fullWidth?: boolean;
}

export const FinancialSheetRoot = styled.div.attrs({
  className: 'financial-sheet' as string,
})<FinancialSheetRootProps>`
  border: 1px solid var(--color-financial-sheet-card-border);
  border-radius: 8px;
  min-width: 640px;
  width: auto;
  padding: 28px 20px 20px;
  max-width: 100%;
  margin: 24px auto;
  min-height: 400px;
  display: flex;
  flex-direction: column;
  gap: 24px;

  ${(props) =>
    props.$fullWidth &&
    `
    width: 100%;`}

  ${(props) =>
    props.$minimal &&
    `
    border: 0;
    padding: 0;
    margin-top: 20px;

  ${FinancialSheetTitle} {
    font-size: 18px;
    color: var(--color-financial-sheet-minimal-title-text);
  }
  ${FinancialSheetTitle} + ${FinancialSheetDate} {
    margin-top: 8px;
  }
  ${FinancialSheetDate} {
    margin-top: 20px;
  }
`}
`;

export const FinancialSheetTitle = styled.h1`
  margin: 0;
  font-weight: 600;
  font-size: 18px;
  color: var(--color-financial-sheet-title-text);
  text-align: center;
`;

export const FinancialSheetType = styled.h6`
  text-align: center;
  margin: 0;
  font-size: 14px;
  font-weight: 500;
  color: var(--color-financial-sheet-type-text);
  margin-top: 4px;
`;

export const FinancialSheetDate = styled.div`
  text-align: center;
  color: var(--color-financial-sheet-date-text);
  font-size: 13px;
  margin-top: 4px;
`;

export const FinancialSheetFooter = styled.div`
  color: var(--color-financial-sheet-footer-text);
  text-align: center;
  margin-top: auto;
  padding-top: 18px;
  font-size: 12px;

  > span + span {
    padding-left: 10px;
  }
`;
export const FinancialSheetTable = styled.div``;
export const FinancialSheetFooterBasis = styled.span``;
export const FinancialSheetFooterCurrentTime = styled.span``;

export const FinancialSheetAccountingBasis = styled.div``;
