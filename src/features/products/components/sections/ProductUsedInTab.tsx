import { Layers } from '@solar-icons/react';
import { useQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';

import { TableEmpty } from '@/components/shared/primitives/TableEmpty';
import { TableQueryBoundary } from '@/components/shared/sections/TableQueryBoundary';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { productsUsingItemQueryOptions } from '@/features/products/api/options';
import { factorFormatter } from '@/lib/currency';
import type { Item } from '@/lib/types/item.type';

type ProductUsedInTabProps = {
  product: Item;
};

// Products whose own BOM lists this one as a line, so a change here can be checked
// against every product it goes into.
export function ProductUsedInTab({ product }: ProductUsedInTabProps) {
  const parentProductsQuery = useQuery(
    productsUsingItemQueryOptions(product.id),
  );

  return (
    <TableQueryBoundary query={parentProductsQuery} loadingRows={4}>
      {(parentProducts) =>
        parentProducts.length === 0 ? (
          <TableEmpty
            icon={Layers}
            title="Chưa sản phẩm nào dùng sản phẩm này"
            description="Khi sản phẩm này được thêm vào BOM của sản phẩm khác, sản phẩm đó sẽ hiện ở đây."
          />
        ) : (
          <div className="px-4 py-5 sm:px-5">
            <div className="overflow-x-auto rounded-md border border-border/50 bg-card">
              <Table aria-label="Sản phẩm đang dùng sản phẩm này">
                <TableHeader className="[&>tr]:h-11 [&>tr]:hover:bg-muted/45">
                  <TableRow>
                    <TableHead className="min-w-64">SẢN PHẨM CHA</TableHead>
                    <TableHead>KHÁCH HÀNG</TableHead>
                    <TableHead className="w-32 text-right">
                      SỐ LƯỢNG / SP
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {parentProducts.map((parentProduct) => (
                    <TableRow key={parentProduct.bomLineId} className="h-14">
                      <TableCell>
                        <Link
                          to="/manage/products/$productId"
                          params={{ productId: parentProduct.productId }}
                          search={{ tab: 'boms' }}
                          className="group block min-w-0"
                          title="Mở BOM của sản phẩm cha"
                        >
                          <span className="block font-mono text-xs font-semibold text-foreground group-hover:text-primary">
                            {parentProduct.code} · {parentProduct.revision}
                          </span>
                          <span className="block truncate text-xs text-muted-foreground group-hover:underline">
                            {parentProduct.name}
                          </span>
                        </Link>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {parentProduct.partner?.name ?? '—'}
                      </TableCell>
                      <TableCell className="text-right font-medium tabular-nums">
                        {factorFormatter.format(parentProduct.quantity)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        )
      }
    </TableQueryBoundary>
  );
}
