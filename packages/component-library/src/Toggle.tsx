import React, { useEffect, useRef } from 'react';
import type { CSSProperties } from 'react';

import { css } from '@emotion/css';

import { theme } from './theme';
import { View } from './View';

type ToggleProps = {
  id: string;
  isOn?: boolean;
  status?: 'on' | 'off' | 'mixed';
  isDisabled?: boolean;
  onToggle?: (isOn: boolean) => void;
  className?: string;
  style?: CSSProperties;
  'aria-label'?: string;
};

export const Toggle = ({
  id,
  isOn,
  status,
  isDisabled = false,
  onToggle,
  className,
  style,
  'aria-label': ariaLabel,
}: ToggleProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const isMixed = status === 'mixed';
  const effectiveIsOn = status ? status === 'on' : Boolean(isOn);

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.indeterminate = isMixed;
    }
  }, [isMixed]);

  return (
    <View style={style} className={className}>
      <input
        ref={inputRef}
        id={id}
        aria-label={ariaLabel}
        aria-checked={isMixed ? 'mixed' : effectiveIsOn}
        checked={effectiveIsOn}
        disabled={isDisabled}
        onChange={e => {
          if (isMixed) {
            onToggle?.(true);
          } else {
            onToggle?.(e.target.checked);
          }
        }}
        className={css({
          position: 'absolute',
          opacity: 0,
          pointerEvents: 'none',
          width: 0,
          height: 0,
          margin: 0,
        })}
        type="checkbox"
      />
      {/* oxlint-disable-next-line eslint-plugin-jsx-a11y(label-has-associated-control) */}
      <label
        data-toggle-container
        data-on={effectiveIsOn}
        data-mixed={isMixed}
        className={String(
          css({
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            cursor: isDisabled ? 'default' : 'pointer',
            width: '32px',
            height: '16px',
            borderRadius: '100px',
            position: 'relative',
            transition: 'background-color .2s',
            backgroundColor:
              effectiveIsOn || isMixed
                ? theme.checkboxToggleBackgroundSelected
                : theme.checkboxToggleBackground,
          }),
        )}
        htmlFor={id}
      >
        <span
          data-toggle
          data-on={effectiveIsOn}
          data-mixed={isMixed}
          className={css(
            {
              content: '" "',
              position: 'absolute',
              top: '2px',
              left: '2px',
              width: '12px',
              height: '12px',
              borderRadius: '100px',
              transition: '0.2s',
              boxShadow: '0 0 2px 0 rgba(10, 10, 10, 0.29)',
              backgroundColor: isDisabled
                ? theme.checkboxToggleDisabled
                : '#fff',
            },
            effectiveIsOn && {
              left: 'calc(100% - 2px)',
              transform: 'translateX(-100%)',
            },
            isMixed && {
              left: '50%',
              transform: 'translateX(-50%)',
            },
          )}
        />
      </label>
    </View>
  );
};
