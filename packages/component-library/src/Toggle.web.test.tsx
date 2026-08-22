import * as React from 'react';

import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { Toggle } from './Toggle';

describe('Toggle', () => {
  it('renders correctly in off state', () => {
    const onToggle = vi.fn();
    render(<Toggle id="toggle-test" status="off" onToggle={onToggle} />);

    const input = screen.getByRole<HTMLInputElement>('checkbox');
    expect(input.checked).toBe(false);
    expect(input.indeterminate).toBe(false);
    expect(input.getAttribute('aria-checked')).toBe('false');

    fireEvent.click(input);
    expect(onToggle).toHaveBeenCalledWith(true);
  });

  it('renders correctly in on state', () => {
    const onToggle = vi.fn();
    render(<Toggle id="toggle-test" status="on" onToggle={onToggle} />);

    const input = screen.getByRole<HTMLInputElement>('checkbox');
    expect(input.checked).toBe(true);
    expect(input.indeterminate).toBe(false);
    expect(input.getAttribute('aria-checked')).toBe('true');

    fireEvent.click(input);
    expect(onToggle).toHaveBeenCalledWith(false);
  });

  it('renders correctly in mixed state and toggles to true', () => {
    const onToggle = vi.fn();
    render(<Toggle id="toggle-test" status="mixed" onToggle={onToggle} />);

    const input = screen.getByRole<HTMLInputElement>('checkbox');
    expect(input.checked).toBe(false);
    expect(input.indeterminate).toBe(true);
    expect(input.getAttribute('aria-checked')).toBe('mixed');

    fireEvent.click(input);
    expect(onToggle).toHaveBeenCalledWith(true);
  });

  it('handles boolean isOn prop backward compatibility', () => {
    const onToggle = vi.fn();
    render(<Toggle id="toggle-test" isOn={true} onToggle={onToggle} />);

    const input = screen.getByRole<HTMLInputElement>('checkbox');
    expect(input.checked).toBe(true);
    expect(input.getAttribute('aria-checked')).toBe('true');
  });

  it('supports isDisabled prop', () => {
    const onToggle = vi.fn();
    render(
      <Toggle
        id="toggle-test"
        status="off"
        isDisabled={true}
        onToggle={onToggle}
      />,
    );

    const input = screen.getByRole<HTMLInputElement>('checkbox');
    expect(input.disabled).toBe(true);
  });
});
