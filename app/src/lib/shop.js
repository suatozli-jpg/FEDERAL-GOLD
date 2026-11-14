// The rates as the shop shows them: live rates + the panel's margins, order and hidden rows
import { useMemo } from 'react';
import { useData } from './data';
import { GROUPS, tableSettings, useRates, withMargin } from './rates';

export function useShopRates() {
  const { raw, live, time, prev } = useRates();
  const { site } = useData();
  return useMemo(() => {
    const s = tableSettings(site);
    const rows = withMargin(raw, s.margins);
    const ordered = (items) => {
      let list = items.filter(([k]) => rows[k] && !s.hidden.has(k));
      if (s.set) list = list.filter(([k]) => s.order.includes(k)).sort((a, b) => s.order.indexOf(a[0]) - s.order.indexOf(b[0]));
      return list;
    };
    return { rows, live, time, prev, gold: ordered(GROUPS.gold), fx: ordered(GROUPS.fx) };
  }, [raw, live, time, prev, site]);
}
