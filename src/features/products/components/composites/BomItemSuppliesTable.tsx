import {
  AddSquare,
  ArrowRightUp,
  BoxMinimalistic,
  CheckCircle,
  CloseCircle,
  Gallery,
  Magnifier,
  Pen,
  TrashBinTrash,
} from '@solar-icons/react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useDebounceValue } from 'usehooks-ts';
import { Pagination } from '@/components/shared/composites/Pagination';
import { ZoomableImage } from '@/components/shared/composites/ZoomableImage';
import { NumericCellInput } from '@/components/shared/primitives/NumericCellInput';
import { PermissionGate } from '@/components/shared/primitives/PermissionGate';
import { TableEmpty } from '@/components/shared/primitives/TableEmpty';
import { TableTextCellInput } from '@/components/shared/primitives/TableTextCellInput';
import { Button, LinkButton } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { bomItemSuppliesQueryOptions } from '@/features/products/api/options';
import { CreateSupplyDialog } from '@/features/products/components/composites/CreateSupplyDialog';
import type { UseProductBomResult } from '@/features/products/hooks/use-product-bom';
import { factorFormatter } from '@/lib/currency';
import type { BomItem } from '@/lib/types/bom-item.type';

// Bảng nhỏ trong trang, không có selector đổi cỡ trang (Pagination ẩn selector khi bỏ qua
// `onPageSizeChange`) — cỡ trang cố định.
const PAGE_SIZE = 10;

type BomItemSuppliesTableProps = {
  productId: string;
  bomItem: BomItem;
  // true khi bomItem còn cấu trúc con (COMPONENT) bên dưới — vật tư thêm ở đây là vật tư ngoài
  // cấu trúc (`isOffStructure`), BE không cho gắn vật tư thường cạnh node COMPONENT (`E273`).
  hasChildPart: boolean;
  bom: UseProductBomResult;
};

// Vật tư con trực tiếp của một BomItem (COMPONENT) — bảng bên trong tab
// "Vật tư" của BomItemDetailPage, tách hẳn khỏi cây cấu trúc chính (ProductBomTable
// không còn hiển thị dòng SUPPLY nào nữa). Đọc qua bomItemSuppliesQueryOptions
// (phân trang/tìm kiếm thật ở BE) thay vì lọc client-side từ cây đầy đủ đã tải —
// cây có thể có nhiều node, nhưng bảng này chỉ cần đúng phần con trực tiếp của một
// node. Thêm vật tư qua CreateSupplyDialog (cùng khuôn với
// CreateComponentItemDialog). Sửa không mở dòng/form riêng — bấm "Sửa" chỉ mở khoá 2
// ô Số lượng/Ghi chú ngay tại đúng vị trí của chúng trên dòng đang có, dòng vẫn là
// chính nó, không đổi hình dạng. sortOrder không sửa được ở đây (không có cột riêng)
// — cùng lý do BomItemInfoTab.tsx đã bỏ ô này. Xoá không cần xác nhận, cùng lý do và
// cùng tiền lệ với "Xoá công đoạn" ở ProductOperationsPanel — rủi ro thấp, dễ thêm
// lại nếu lỡ tay.
export function BomItemSuppliesTable({
  productId,
  bomItem,
  hasChildPart,
  bom,
}: BomItemSuppliesTableProps) {
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingSupplyId, setEditingSupplyId] = useState<string | null>(null);
  const [draftQuantity, setDraftQuantity] = useState<number | undefined>(
    undefined,
  );
  const [draftNote, setDraftNote] = useState('');
  const [q, setQ] = useState('');
  const [debouncedQ] = useDebounceValue(q, 300);
  const [page, setPage] = useState(1);
  const columnCount = 6;

  const query = useQuery({
    ...bomItemSuppliesQueryOptions(productId, bomItem.id, {
      page,
      limit: PAGE_SIZE,
      q: debouncedQ.trim() || undefined,
    }),
    placeholderData: keepPreviousData,
  });
  const supplies = query.data?.data ?? [];
  const pagination = query.data?.pagination;

  function startEditing(
    supplyId: string,
    quantity: number,
    note: string | null,
  ) {
    setEditingSupplyId(supplyId);
    setDraftQuantity(quantity);
    setDraftNote(note ?? '');
  }

  function saveEditing(supplyId: string) {
    if (draftQuantity === undefined || draftQuantity <= 0) return;
    bom.updateItem({ quantity: draftQuantity, note: draftNote }, supplyId, () =>
      setEditingSupplyId(null),
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <div className="relative flex-1">
          <Input
            className="pr-9 text-xs placeholder:text-muted-foreground/75"
            placeholder="Tìm theo mã hoặc tên..."
            value={q}
            onChange={(event) => {
              setQ(event.target.value);
              setPage(1);
            }}
          />
          <Magnifier className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground" />
        </div>
        <PermissionGate permission="items:bom-manage">
          <Button
            type="button"
            className="shrink-0 gap-1.5"
            onClick={() => setIsCreateOpen(true)}
          >
            <AddSquare className="size-3.5" />
            Thêm vật tư
          </Button>
        </PermissionGate>
      </div>

      <div className="overflow-x-auto rounded-md border border-border/50 bg-card">
        <Table aria-label="Danh sách vật tư">
          <TableHeader className="[&>tr]:h-12 [&>tr]:hover:bg-muted/45">
            <TableRow>
              <TableHead className="w-14">STT</TableHead>
              <TableHead>VẬT TƯ</TableHead>
              <TableHead className="w-20">ĐVT</TableHead>
              <TableHead className="w-28 text-center">SỐ LƯỢNG</TableHead>
              <TableHead className="min-w-40">GHI CHÚ</TableHead>
              <TableHead className="min-w-52 text-right">THAO TÁC</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {supplies.length === 0 ? (
              <TableRow>
                <TableCell colSpan={columnCount}>
                  <TableEmpty
                    icon={BoxMinimalistic}
                    colSpan={columnCount}
                    title={
                      query.isPending
                        ? 'Đang tải...'
                        : q
                          ? 'Không tìm thấy kết quả'
                          : 'Chưa có vật tư nào'
                    }
                    description={
                      !query.isPending && q
                        ? 'Thử một từ khoá khác hoặc kiểm tra lại chính tả.'
                        : undefined
                    }
                  />
                </TableCell>
              </TableRow>
            ) : (
              supplies.map((supply, idx) => {
                const isEditing = editingSupplyId === supply.id;

                return (
                  <TableRow key={supply.id} id={supply.id} className="h-14">
                    <TableCell className="font-mono font-semibold text-muted-foreground">
                      {(page - 1) * PAGE_SIZE + idx + 1}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-md border border-border/60 bg-muted/40">
                          {supply.image ? (
                            <ZoomableImage
                              image={supply.image}
                              alt={supply.name}
                            />
                          ) : (
                            <Gallery className="size-3.5 text-muted-foreground/50" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="font-mono text-xs font-semibold text-foreground">
                            {supply.code}
                          </p>
                          <p className="truncate text-xs text-muted-foreground">
                            {supply.name}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="font-medium text-muted-foreground">
                      {supply.unit ? (
                        <span title={supply.unit.code}>{supply.unit.name}</span>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </TableCell>
                    <TableCell className="text-center">
                      {isEditing ? (
                        <NumericCellInput
                          value={draftQuantity}
                          decimalScale={6}
                          onValueChange={setDraftQuantity}
                          disabled={bom.isSaving}
                        />
                      ) : (
                        <span className="font-medium text-foreground tabular-nums">
                          {factorFormatter.format(supply.quantity)}
                        </span>
                      )}
                    </TableCell>
                    <TableCell>
                      {isEditing ? (
                        <TableTextCellInput
                          value={draftNote}
                          onValueChange={setDraftNote}
                          placeholder="Ghi chú (nếu có)..."
                          disabled={bom.isSaving}
                        />
                      ) : (
                        <span className="truncate text-xs text-muted-foreground">
                          {supply.note || '—'}
                        </span>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-3">
                        <LinkButton
                          to="/manage/supplies/$supplyId/update"
                          params={{ supplyId: supply.itemId }}
                          variant="ghost"
                          size="sm"
                          className="gap-1 text-muted-foreground hover:text-foreground"
                        >
                          <ArrowRightUp className="size-3.5" />
                          Xem
                        </LinkButton>
                        <PermissionGate permission="items:bom-manage">
                          {isEditing ? (
                            <>
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                className="gap-1 text-muted-foreground hover:text-foreground"
                                onClick={() => setEditingSupplyId(null)}
                                disabled={bom.isSaving}
                              >
                                <CloseCircle className="size-3.5" />
                                Hủy
                              </Button>
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                className="gap-1 text-primary hover:text-primary"
                                disabled={
                                  bom.isSaving ||
                                  draftQuantity === undefined ||
                                  draftQuantity <= 0
                                }
                                onClick={() => saveEditing(supply.id)}
                              >
                                <CheckCircle className="size-3.5" />
                                Lưu
                              </Button>
                            </>
                          ) : (
                            <>
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                className="gap-1 text-muted-foreground hover:text-foreground"
                                onClick={() =>
                                  startEditing(
                                    supply.id,
                                    supply.quantity,
                                    supply.note,
                                  )
                                }
                              >
                                <Pen className="size-3.5" />
                                Sửa
                              </Button>
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                className="gap-1 text-destructive hover:text-destructive"
                                onClick={() => bom.deleteItem(supply.id)}
                              >
                                <TrashBinTrash className="size-3.5" />
                                Xoá
                              </Button>
                            </>
                          )}
                        </PermissionGate>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      {pagination && (
        <Pagination
          page={pagination.currentPage}
          pageSize={pagination.limit}
          total={pagination.totalRecords}
          onPageChange={setPage}
        />
      )}

      <CreateSupplyDialog
        open={isCreateOpen}
        onOpenChange={setIsCreateOpen}
        onSubmit={(values) =>
          bom.createItems(
            values.map((value) => ({
              ...value,
              parentId: bomItem.id,
              isOffStructure: hasChildPart,
            })),
            () => setIsCreateOpen(false),
          )
        }
        isSaving={bom.isSaving}
      />
    </div>
  );
}
