import { Search } from 'lucide-react';
import { useState } from 'react';
import { useDebounceCallback } from 'usehooks-ts';

import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

type ProductIssuesTableFilterProps = {
  q: string | undefined;
  unitName: string;
  onSearchChange: (q: string | undefined) => void;
};

export function ProductIssuesTableFilter({
  q,
  unitName,
  onSearchChange,
}: ProductIssuesTableFilterProps) {
  const [value, setValue] = useState(q ?? '');

  // Filters as the user types, 300ms after the last keystroke — same delay as
  // the other list filters in this app.
  const handleSearch = useDebounceCallback((term: string) => {
    const trimmed = term.trim();
    onSearchChange(trimmed.length > 0 ? trimmed : undefined);
  }, 300);

  return (
    <div className="flex items-end justify-between gap-4 bg-card px-4 py-4 lg:px-5">
      <div className="w-full max-w-sm space-y-1.5">
        <Label
          htmlFor="product-supplies-search"
          className="text-xs font-medium text-muted-foreground"
        >
          Tìm kiếm
        </Label>
        <div className="relative">
          <Input
            id="product-supplies-search"
            className="pr-9 text-xs placeholder:text-muted-foreground/75"
            placeholder="Tìm kiếm theo mã, tên vật tư..."
            value={value}
            onChange={(event) => {
              setValue(event.target.value);
              handleSearch(event.target.value);
            }}
          />
          <Search className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground" />
        </div>
      </div>
      <p className="shrink-0 pb-2 text-xs text-muted-foreground">
        Định mức cho 1 {unitName}
      </p>
    </div>
  );
}
