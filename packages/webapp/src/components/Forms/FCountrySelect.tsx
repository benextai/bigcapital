// @ts-nocheck
import React from 'react';
import { MenuItem } from '@blueprintjs/core';
import { getAllCountries } from '@bigcapital/utils';
import { FSelect, SelectButton } from './Select';

const countries = getAllCountries();

// ponytail: emoji flags don't render on Windows Chrome; swap for flag-icons CSS if that matters.
export const countryFlag = (code) =>
  code
    ? String.fromCodePoint(
        ...[...code.toUpperCase()].map((c) => 127397 + c.charCodeAt(0)),
      )
    : '';

const itemRenderer = (item, { handleClick, modifiers }) =>
  modifiers.matchesPredicate ? (
    <MenuItem
      key={item.countryCode}
      active={modifiers.active}
      text={`${countryFlag(item.countryCode)}  ${item.name}`}
      label={item.countryCode}
      onClick={handleClick}
    />
  ) : null;

/**
 * Searchable country select with flags. Stores the country name by default;
 * pass `valueAccessor="countryCode"` to store the ISO code instead.
 */
export function FCountrySelect({ valueAccessor = 'name', ...props }) {
  const input = ({ activeItem, text }) => (
    <SelectButton
      text={
        activeItem
          ? `${countryFlag(activeItem.countryCode)}  ${activeItem.name}`
          : props.placeholder || 'Select a country ...'
      }
      disabled={props.disabled || false}
      className={activeItem ? 'is-selected' : undefined}
      {...props.buttonProps}
    />
  );
  return (
    <FSelect
      items={countries}
      valueAccessor={valueAccessor}
      textAccessor={'name'}
      itemRenderer={itemRenderer}
      input={input}
      popoverProps={{ minimal: true }}
      {...props}
    />
  );
}
