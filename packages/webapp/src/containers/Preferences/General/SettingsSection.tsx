// @ts-nocheck
import React from 'react';
import styled from 'styled-components';
import { Icon } from '@blueprintjs/core';

interface SettingsSectionProps {
  icon: string;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  defaultOpen?: boolean;
  children: React.ReactNode;
}

/**
 * Collapsible, bordered settings group (the Benextai Documents "panel").
 * The body stays mounted while collapsed so Formik validation and values keep working.
 */
export function SettingsSection({
  icon,
  title,
  subtitle,
  defaultOpen = true,
  children,
}: SettingsSectionProps) {
  const [open, setOpen] = React.useState(defaultOpen);

  return (
    <Section>
      <Header
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        <IconTile>
          <Icon icon={icon} size={14} />
        </IconTile>
        <Title>{title}</Title>
        {subtitle && <Subtitle>{subtitle}</Subtitle>}
        <Chevron icon={open ? 'chevron-up' : 'chevron-down'} size={14} />
      </Header>
      <Body hidden={!open}>{children}</Body>
    </Section>
  );
}

export const SettingsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  column-gap: 16px;

  @media (max-width: 720px) {
    grid-template-columns: minmax(0, 1fr);
  }

  .bp4-form-group {
    margin: 0 0 16px;
  }

  && .bp4-form-helper-text {
    margin-top: 6px;
    font-size: 12px;
    color: var(--bx-faint, inherit);
  }
`;

export const SettingsFull = styled.div`
  grid-column: 1 / -1;
`;

const Section = styled.section`
  background: var(--bx-surface, transparent);
  border: 1px solid var(--bx-line, rgba(255, 255, 255, 0.12));
  border-radius: var(--bx-radius-lg, 8px);
  overflow: hidden;

  & + & {
    margin-top: 16px;
  }
`;

const Header = styled.button`
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 12px 16px;
  background: var(--bx-surface-2, transparent);
  border: 0;
  cursor: pointer;
  text-align: start;
  color: var(--bx-ink, inherit);
  font: inherit;

  &:hover {
    background: var(--bx-surface-3, rgba(255, 255, 255, 0.06));
  }
  &:focus-visible {
    outline: 2px solid var(--bx-blue-line, #3e4f93);
    outline-offset: -2px;
  }
`;

const IconTile = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  flex: none;
  border-radius: var(--bx-radius-md, 6px);
  background: transparent;
  color: var(--bx-ink, inherit);
`;

const Title = styled.span`
  font-size: 14px;
  font-weight: 600;
`;

const Subtitle = styled.span`
  margin-inline-start: auto;
  font-size: 12px;
  color: var(--bx-faint, inherit);
`;

const Chevron = styled(Icon)`
  flex: none;
  color: var(--bx-faint, inherit);
  margin-inline-start: auto;

  ${Subtitle} + & {
    margin-inline-start: 0;
  }
`;

const Body = styled.div`
  padding: 16px 16px 0;
  border-top: 1px solid var(--bx-line, rgba(255, 255, 255, 0.12));

  &[hidden] {
    display: none;
  }
`;
