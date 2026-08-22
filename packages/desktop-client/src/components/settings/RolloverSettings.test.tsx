import React, { act } from 'react';

import { send } from '@actual-app/core/platform/client/connection';
import * as monthUtils from '@actual-app/core/shared/months';
import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useCategories } from '#hooks/useCategories';
import { useSpreadsheet } from '#hooks/useSpreadsheet';
import { useSyncedPref } from '#hooks/useSyncedPref';
import { TestProviders } from '#mocks';

import { RolloverSettings } from './RolloverSettings';

vi.mock('@actual-app/core/platform/client/connection', () => ({
  send: vi.fn(),
}));

vi.mock('#hooks/useCategories', () => ({
  useCategories: vi.fn(),
}));

vi.mock('#hooks/useSpreadsheet', () => ({
  useSpreadsheet: vi.fn(),
}));

vi.mock('#hooks/useSyncedPref', () => ({
  useSyncedPref: vi.fn(),
}));

describe('RolloverSettings', () => {
  let boundCallbacks: Record<string, (result: { value: boolean }) => void> = {};

  const mockSpreadsheet = {
    bind: vi.fn(
      (
        _sheetName: string,
        binding: string | { name: string },
        cb: (result: { value: boolean }) => void,
      ) => {
        const key = typeof binding === 'string' ? binding : binding.name;
        boundCallbacks[key] = cb;
        return vi.fn();
      },
    ),
  };

  beforeEach(() => {
    vi.clearAllMocks();
    boundCallbacks = {};
    vi.mocked(useSyncedPref).mockReturnValue(['envelope', vi.fn()]);
    vi.mocked(useSpreadsheet).mockReturnValue(
      mockSpreadsheet as unknown as ReturnType<typeof useSpreadsheet>,
    );
  });

  it('renders disabled when there are no expense categories', () => {
    vi.mocked(useCategories).mockReturnValue({
      isLoading: false,
      data: {
        list: [
          {
            id: 'inc1',
            name: 'Income Category',
            is_income: true,
            group: 'group-inc',
            sort_order: 0,
            hidden: false,
            tombstone: false,
          },
        ],
        grouped: [],
      },
    } as unknown as ReturnType<typeof useCategories>);

    render(<RolloverSettings />, { wrapper: TestProviders });

    const toggle = screen.getByRole('checkbox', {
      name: /rollover overspending/i,
    });
    expect(toggle).toBeDisabled();
    expect(screen.getByText('Off')).toBeInTheDocument();
  });

  it('renders Off state when no categories have carryover enabled', async () => {
    vi.mocked(useCategories).mockReturnValue({
      isLoading: false,
      data: {
        list: [
          {
            id: 'cat1',
            name: 'Groceries',
            is_income: false,
            group: 'group1',
            sort_order: 0,
            hidden: false,
            tombstone: false,
          },
          {
            id: 'cat2',
            name: 'Rent',
            is_income: false,
            group: 'group1',
            sort_order: 1,
            hidden: false,
            tombstone: false,
          },
        ],
        grouped: [],
      },
    } as unknown as ReturnType<typeof useCategories>);

    render(<RolloverSettings />, { wrapper: TestProviders });

    // Initial state without callbacks fired is all false
    expect(screen.getByText('Off')).toBeInTheDocument();
    const toggle = screen.getByRole('checkbox', {
      name: /rollover overspending/i,
    });
    expect(toggle).not.toBeChecked();

    // Clicking when Off sets all to true
    await act(async () => {
      fireEvent.click(toggle);
    });
    expect(send).toHaveBeenCalledWith('budget/set-all-carryover', {
      startMonth: monthUtils.currentMonth(),
      flag: true,
    });
  });

  it('renders On state when all categories have carryover enabled', async () => {
    vi.mocked(useCategories).mockReturnValue({
      isLoading: false,
      data: {
        list: [
          {
            id: 'cat1',
            name: 'Groceries',
            is_income: false,
            group: 'group1',
            sort_order: 0,
            hidden: false,
            tombstone: false,
          },
          {
            id: 'cat2',
            name: 'Rent',
            is_income: false,
            group: 'group1',
            sort_order: 1,
            hidden: false,
            tombstone: false,
          },
        ],
        grouped: [],
      },
    } as unknown as ReturnType<typeof useCategories>);

    render(<RolloverSettings />, { wrapper: TestProviders });

    // Fire callbacks to set all categories carryover to true
    act(() => {
      boundCallbacks['carryover-cat1']?.({ value: true });
      boundCallbacks['carryover-cat2']?.({ value: true });
    });

    expect(screen.getByText('On')).toBeInTheDocument();
    const toggle = screen.getByRole('checkbox', {
      name: /rollover overspending/i,
    });
    expect(toggle).toBeChecked();

    // Clicking when On sets all to false
    await act(async () => {
      fireEvent.click(toggle);
    });
    expect(send).toHaveBeenCalledWith('budget/set-all-carryover', {
      startMonth: monthUtils.currentMonth(),
      flag: false,
    });
  });

  it('renders Mixed state when some categories have carryover enabled', async () => {
    vi.mocked(useCategories).mockReturnValue({
      isLoading: false,
      data: {
        list: [
          {
            id: 'cat1',
            name: 'Groceries',
            is_income: false,
            group: 'group1',
            sort_order: 0,
            hidden: false,
            tombstone: false,
          },
          {
            id: 'cat2',
            name: 'Rent',
            is_income: false,
            group: 'group1',
            sort_order: 1,
            hidden: false,
            tombstone: false,
          },
        ],
        grouped: [],
      },
    } as unknown as ReturnType<typeof useCategories>);

    render(<RolloverSettings />, { wrapper: TestProviders });

    // Set cat1 to true, cat2 to false
    act(() => {
      boundCallbacks['carryover-cat1']?.({ value: true });
      boundCallbacks['carryover-cat2']?.({ value: false });
    });

    expect(screen.getByText('Mixed')).toBeInTheDocument();
    const toggle = screen.getByRole('checkbox', {
      name: /rollover overspending/i,
    });
    expect(toggle).toHaveAttribute('aria-checked', 'mixed');

    // Clicking when Mixed sets all to true
    await act(async () => {
      fireEvent.click(toggle);
    });
    expect(send).toHaveBeenCalledWith('budget/set-all-carryover', {
      startMonth: monthUtils.currentMonth(),
      flag: true,
    });
  });
});
