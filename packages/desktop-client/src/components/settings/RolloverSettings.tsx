import React, { useEffect, useMemo, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { Text } from '@actual-app/components/text';
import { theme } from '@actual-app/components/theme';
import { Toggle } from '@actual-app/components/toggle';
import { View } from '@actual-app/components/view';
import { send } from '@actual-app/core/platform/client/connection';
import * as monthUtils from '@actual-app/core/shared/months';

import { useCategories } from '#hooks/useCategories';
import { useSpreadsheet } from '#hooks/useSpreadsheet';
import { useSyncedPref } from '#hooks/useSyncedPref';
import { envelopeBudget, trackingBudget } from '#spreadsheet/bindings';

import { Setting } from './UI';

export function RolloverSettings() {
  const { t } = useTranslation();
  const spreadsheet = useSpreadsheet();
  const [budgetType = 'envelope'] = useSyncedPref('budgetType');
  const [isLoading, setIsLoading] = useState(false);

  const { data: { list: categories = [] } = { list: [] } } = useCategories();

  const expenseCategories = useMemo(
    () => categories.filter(c => !c.is_income && !c.tombstone),
    [categories],
  );

  const currentMonth = monthUtils.currentMonth();
  const sheetName = monthUtils.sheetForMonth(currentMonth);

  const categoryCarryoverBindings = useMemo(
    () =>
      expenseCategories.map(category => [
        category.id,
        budgetType === 'tracking'
          ? trackingBudget.catCarryover(category.id)
          : envelopeBudget.catCarryover(category.id),
      ]),
    [budgetType, expenseCategories],
  );

  const [carryoverByCat, setCarryoverByCat] = useState<Record<string, boolean>>(
    {},
  );

  useEffect(() => {
    const unbindList: (() => void)[] = [];
    for (const [categoryId, carryoverBinding] of categoryCarryoverBindings) {
      const unbind = spreadsheet.bind(sheetName, carryoverBinding, result => {
        const isRolloverEnabled = Boolean(result.value);
        setCarryoverByCat(prev => ({
          ...prev,
          [categoryId]: isRolloverEnabled,
        }));
      });
      unbindList.push(unbind);
    }

    return () => {
      unbindList.forEach(unbind => unbind());
    };
  }, [categoryCarryoverBindings, sheetName, spreadsheet]);

  const status: 'on' | 'off' | 'mixed' = useMemo(() => {
    if (expenseCategories.length === 0) {
      return 'off';
    }
    const enabledCount = expenseCategories.filter(
      c => carryoverByCat[c.id],
    ).length;
    if (enabledCount === 0) {
      return 'off';
    }
    if (enabledCount === expenseCategories.length) {
      return 'on';
    }
    return 'mixed';
  }, [expenseCategories, carryoverByCat]);

  async function onToggle() {
    setIsLoading(true);
    try {
      const flag = status !== 'on';
      await send('budget/set-all-carryover', {
        startMonth: currentMonth,
        flag,
      });
    } finally {
      setIsLoading(false);
    }
  }

  const statusLabel = {
    on: t('On'),
    off: t('Off'),
    mixed: t('Mixed'),
  }[status];

  return (
    <Setting
      primaryAction={
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 10,
          }}
        >
          <Toggle
            id="settings-rollover-overspending"
            aria-label={t('Rollover overspending')}
            status={status}
            isDisabled={isLoading || expenseCategories.length === 0}
            onToggle={onToggle}
          />
          <Text style={{ fontWeight: 500, color: theme.pageText }}>
            {statusLabel}
          </Text>
        </View>
      }
    >
      <Text>
        <Trans>
          <strong>Rollover overspending</strong> automatically carries over
          negative category balances to the next month for all expense
          categories, instead of deducting from next month's available funds.
        </Trans>
      </Text>
    </Setting>
  );
}
