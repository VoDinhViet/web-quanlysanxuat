import { CheckCircle } from '@solar-icons/react';
import { useRef, useState } from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type {
  BomPickerItem,
  BomSelectedItem,
} from '@/features/products/components/composites/BomItemPicker';
import { BomItemPicker } from '@/features/products/components/composites/BomItemPicker';
import { bomNodeKinds } from '@/features/products/components/primitives/bom-node-kinds';
import { ProductOperationSelect } from '@/features/products/components/primitives/ProductOperationSelect';
import type { CreateBomLineSchema } from '@/features/products/schemas/create-bom-line.schema';
import type { BomLine, BomLineType } from '@/lib/types/bom-line.type';
import type { ProductOperation } from '@/lib/types/operation.type';

const kindTabs = [
  { value: 'SUPPLY', kind: 'supply' },
  { value: 'FG', kind: 'product' },
] as const;

type AddBomLinesDialogProps = {
  targetOperationId: string | null;
  onClose: () => void;
  productId: string;
  productOperations: ProductOperation[];
  bomLines: BomLine[];
  onSubmit: (values: CreateBomLineSchema[], onSaved: () => void) => void;
  isSaving: boolean;
};

export function AddBomLinesDialog({
  targetOperationId,
  onClose,
  ...formProps
}: AddBomLinesDialogProps) {
  const searchRef = useRef<HTMLInputElement>(null);

  return (
    <Dialog
      open={targetOperationId !== null}
      onOpenChange={(open, eventDetails) => {
        if (open) return;
        if (document.querySelector('[data-image-lightbox]')) {
          eventDetails.cancel();
          return;
        }
        onClose();
      }}
    >
      <DialogContent
        initialFocus={searchRef}
        className="max-h-[92vh] overflow-y-auto sm:max-w-4xl"
      >
        {targetOperationId ? (
          <AddBomLinesForm
            {...formProps}
            targetOperationId={targetOperationId}
            searchRef={searchRef}
            onClose={onClose}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

type AddBomLinesFormProps = Omit<
  AddBomLinesDialogProps,
  'targetOperationId'
> & {
  targetOperationId: string;
  searchRef: React.RefObject<HTMLInputElement | null>;
};

function AddBomLinesForm({
  targetOperationId,
  searchRef,
  onClose,
  productId,
  productOperations,
  bomLines,
  onSubmit,
  isSaving,
}: AddBomLinesFormProps) {
  const [type, setType] = useState<BomLineType>('SUPPLY');
  const [productOperationId, setProductOperationId] =
    useState(targetOperationId);
  const [selection, setSelection] = useState<Map<string, BomSelectedItem>>(
    new Map(),
  );

  const existingIds = new Set(
    bomLines
      .filter((bomLine) => bomLine.productOperationId === productOperationId)
      .map((bomLine) => bomLine.itemId),
  );
  const selectedItems = [...selection.values()].filter(
    (selectedItem) => !existingIds.has(selectedItem.itemId),
  );
  const operationName = productOperations.find(
    (productOperation) => productOperation.id === productOperationId,
  )?.operation.name;
  const canSubmit =
    productOperationId !== '' &&
    selectedItems.length > 0 &&
    selectedItems.every(
      ({ quantity }) => quantity !== undefined && quantity > 0,
    );

  function toggle(pickerItem: BomPickerItem) {
    setSelection((previous) => {
      const next = new Map(previous);
      if (next.delete(pickerItem.itemId)) return next;
      next.set(pickerItem.itemId, { ...pickerItem, quantity: 1 });
      return next;
    });
  }

  function changeQuantity(itemId: string, quantity: number | undefined) {
    setSelection((previous) => {
      const current = previous.get(itemId);
      if (!current) return previous;
      return new Map(previous).set(itemId, { ...current, quantity });
    });
  }

  function submit() {
    if (isSaving || !canSubmit) return;

    onSubmit(
      selectedItems.map(({ itemId, quantity }) => ({
        itemId,
        quantity,
        productOperationId,
        note: '',
      })),
      onClose,
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <DialogHeader className="gap-1">
        <DialogTitle className="text-sm font-medium">
          Thêm vào công đoạn
        </DialogTitle>
        <DialogDescription className="text-xs">
          Chọn vật tư và sản phẩm dùng ở công đoạn này rồi thêm một lần.
        </DialogDescription>
      </DialogHeader>

      <div className="flex items-center gap-3">
        <span className="text-xs font-medium text-muted-foreground">
          Công đoạn
        </span>
        <ProductOperationSelect
          aria-label="Công đoạn"
          productOperations={productOperations}
          value={productOperationId}
          onValueChange={setProductOperationId}
          disabled={isSaving}
          className="w-64"
        />
      </div>

      <Tabs
        value={type}
        onValueChange={(value) => setType(value === 'FG' ? 'FG' : 'SUPPLY')}
        className="border-b border-border"
      >
        <TabsList
          variant="line"
          className="w-full justify-start gap-1 rounded-none p-0 group-data-horizontal/tabs:h-auto"
        >
          {kindTabs.map(({ value, kind }) => {
            const { label, icon: KindIcon } = bomNodeKinds[kind];
            const selectedCount = selectedItems.filter(
              (selectedItem) => selectedItem.type === value,
            ).length;

            return (
              <TabsTrigger
                key={value}
                value={value}
                className="h-10 flex-none gap-2 rounded-none px-4 text-muted-foreground after:bg-primary group-data-horizontal/tabs:after:-bottom-px hover:text-foreground data-active:text-primary dark:data-active:text-primary"
              >
                <KindIcon className="size-3.5" />
                {label}
                {selectedCount > 0 ? (
                  <Badge className="tabular-nums">{selectedCount}</Badge>
                ) : null}
              </TabsTrigger>
            );
          })}
        </TabsList>
      </Tabs>

      <BomItemPicker
        key={type}
        type={type}
        productId={productId}
        selectedItems={selectedItems}
        existingIds={existingIds}
        disabled={isSaving}
        searchRef={searchRef}
        onToggle={toggle}
        onQuantityChange={changeQuantity}
      />

      <DialogFooter className="gap-2 sm:justify-between">
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          disabled={isSaving}
        >
          Thoát
        </Button>
        <Button
          type="button"
          disabled={isSaving || !canSubmit}
          onClick={submit}
        >
          <CheckCircle className="size-4" />
          {isSaving
            ? 'Đang lưu...'
            : `Thêm ${selectedItems.length} dòng vào ${operationName ?? 'công đoạn'}`}
        </Button>
      </DialogFooter>
    </div>
  );
}
