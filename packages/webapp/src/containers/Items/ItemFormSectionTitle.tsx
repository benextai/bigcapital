import { css } from '@emotion/css';
import React from 'react';

const itemFormSectionTitleClass = css`
  font-size: 14px;
  color: #8f99a8;
  margin-bottom: 18px;
  margin-top: 10px;
`;

export function ItemFormSectionTitle({
  children,
}: {
  children: React.ReactNode;
}) {
  return <h4 className={itemFormSectionTitleClass}>{children}</h4>;
}

const itemFormRowClass = css`
  display: grid;
  grid-template-columns: 1fr 1fr;
  column-gap: 16px;

  > * {
    min-width: 0;
  }
`;

/** Lays its form groups out in two equal columns. */
export function ItemFormRow({ children }: { children: React.ReactNode }) {
  return <div className={itemFormRowClass}>{children}</div>;
}
