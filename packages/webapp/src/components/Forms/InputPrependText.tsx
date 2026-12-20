import { Classes } from '@blueprintjs/core';
import classNames from 'classnames';
import React from 'react';

interface InputPrependTextProps {
  text?: React.ReactNode;
  children?: React.ReactNode;
}

export function InputPrependText({ text }: InputPrependTextProps) {
  return (
    // `fixed` opts out of Blueprint's fill control-group stretching.
    <div className={classNames('input-group-prepend', Classes.FIXED)}>
      <span className="input-group-text">{text}</span>
    </div>
  );
}
