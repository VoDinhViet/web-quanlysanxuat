import { Eye, Gallery } from '@solar-icons/react';
import { useSuspenseQuery } from '@tanstack/react-query';
import type { ReactNode } from 'react';

import { LinkButton } from '@/components/ui/button';
import { itemQueryOptions } from '@/features/products/api';
import { resolveFileUrl, resolveThumbnailUrl } from '@/lib/file-url';
import type { FileResource } from '@/lib/types/file.type';
import type { OqcDetail } from '@/lib/types/oqc.type';

const quantityFormatter = new Intl.NumberFormat('vi-VN');

type OqcFinishedGoodStripProps = {
  oqc: OqcDetail;
};

// Dải thành phẩm nổi bật đầu §1 Lô kiểm tra — cùng khuôn IqcSupplyStrip.tsx. Nhãn/mã đọc từ
// `oqc.bomItem` (snapshot BOM của Job, cùng nguồn cột bảng danh sách OQC) chứ không phải `item`
// sống, để chi tiết và danh sách không bao giờ lệch tên; ảnh vẫn cần gọi `GET /api/items/:id`
// (itemQueryOptions, prefetch phụ thuộc ở route loader — xem $oqcId.tsx).
export function OqcFinishedGoodStrip({ oqc }: OqcFinishedGoodStripProps) {
  const { data: item } = useSuspenseQuery(itemQueryOptions(oqc.item.id));

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
      <ItemImagePreview image={item.image} name={oqc.bomItem.name} />

      <dl className="grid flex-1 grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-5">
        <InfoField
          label="Mã thành phẩm"
          value={
            <span className="font-mono text-primary">{oqc.bomItem.code}</span>
          }
        />
        <InfoField
          label="Phiên bản (Rev)"
          value={
            <span className="font-mono text-primary">{item.revision}</span>
          }
        />
        <InfoField label="Tên thành phẩm" value={oqc.bomItem.name} />
        <InfoField label="Đơn vị" value={oqc.unit.name} />
        <InfoField
          label="Lot size"
          value={
            <span className="font-mono text-primary tabular-nums">
              {quantityFormatter.format(oqc.quantity)}
            </span>
          }
        />
      </dl>

      <LinkButton
        to="/manage/products/$productId"
        params={{ productId: oqc.item.id }}
        search={{ tab: 'info' }}
        variant="ghost"
        size="icon"
        aria-label="Xem thành phẩm"
        className="self-start text-muted-foreground sm:self-center"
      >
        <Eye className="size-4" />
      </LinkButton>
    </div>
  );
}

type InfoFieldProps = {
  label: string;
  value: ReactNode;
};

function InfoField({ label, value }: InfoFieldProps) {
  return (
    <div>
      <dt className="text-xs font-medium text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 truncate text-sm font-medium text-foreground">
        {value}
      </dd>
    </div>
  );
}

type ItemImagePreviewProps = {
  image: FileResource | null;
  name: string;
};

function ItemImagePreview({ image, name }: ItemImagePreviewProps) {
  if (!image) {
    return (
      <div className="flex size-14 shrink-0 items-center justify-center rounded-lg border border-dashed border-border bg-muted/30">
        <Gallery className="size-5 text-muted-foreground/40" />
      </div>
    );
  }

  const imageUrl = resolveFileUrl(image.url);

  return (
    <a
      href={imageUrl}
      target="_blank"
      rel="noreferrer"
      className="block size-14 shrink-0 overflow-hidden rounded-lg border border-border bg-muted/30"
    >
      <img
        src={resolveThumbnailUrl(image)}
        alt={name}
        className="size-full object-cover"
      />
    </a>
  );
}
