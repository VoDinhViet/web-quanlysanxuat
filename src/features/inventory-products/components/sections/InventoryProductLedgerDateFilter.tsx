import { useNavigate, useSearch } from '@tanstack/react-router';

import { DateRangePicker } from '@/components/shared/composites/DateRangePicker';

export function InventoryProductLedgerDateFilter() {
  const search = useSearch({
    from: '/(authed)/manage_/inventory-products_/$itemId',
  });
  const navigate = useNavigate({
    from: '/manage/inventory-products/$itemId',
  });

  const handleChange = (
    startDate: string | undefined,
    endDate: string | undefined,
  ) => {
    void navigate({
      search: (prev) => ({
        ...prev,
        startDate,
        endDate,
        page: 1,
      }),
    });
  };

  return (
    <div className="w-full max-w-72 py-2">
      <DateRangePicker
        id="inventory-product-ledger-date-range"
        from={search.startDate}
        to={search.endDate}
        onChange={handleChange}
      />
    </div>
  );
}
