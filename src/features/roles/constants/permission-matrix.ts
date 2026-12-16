import type { IconProps } from '@solar-icons/react';
import {
  AddCircle,
  Bag4,
  Box,
  Buildings2,
  Cart3,
  ChartSquare,
  CheckCircle,
  Eye,
  MedalRibbon,
  Pen,
  ShieldCheck,
  TrashBinTrash,
  Widget,
} from '@solar-icons/react';
import type { ComponentType } from 'react';

import type {
  PermissionCatalogueAction,
  PermissionCatalogueResource,
} from '@/features/roles/api/server-functions/get-permission-catalogue.api';
import type { PermissionCode } from '@/lib/types/permission.type';

type Icon = ComponentType<IconProps>;

type GridActionDef = {
  key: string;
  label: string;
  // Icon + màu cùng tone với viền header — nhận diện cột bằng hình trước khi đọc chữ.
  icon: Icon;
  iconClassName: string;
  // Dòng phụ dưới nhãn cột.
  hint: string;
  // Viền dưới cùng tone — kẻ ranh giới cột ngay dưới header (Xem xanh dương thông tin, Tạo xanh
  // lá tạo mới, Sửa hổ phách chỉnh sửa, Duyệt tím xét duyệt, Xoá đỏ cùng tone với nút xoá còn lại
  // trong app), giúp quét nhanh theo cột dễ hơn.
  headerAccentClassName: string;
};

/** The 5 CRUD-shaped actions the matrix renders as columns. Any permission whose action
 *  isn't one of these (items:copy, items:bom-manage, …) becomes a chip on its feature row
 *  instead — see `PermissionFeature.extras`. */
export const gridActions = [
  {
    key: 'read',
    icon: Eye,
    iconClassName: 'text-blue-500',
    hint: 'Xem dữ liệu',
    label: 'Xem',
    headerAccentClassName: 'border-b-blue-500/50',
  },
  {
    key: 'create',
    icon: AddCircle,
    iconClassName: 'text-emerald-500',
    hint: 'Thêm mới',
    label: 'Tạo',
    headerAccentClassName: 'border-b-emerald-500/50',
  },
  {
    key: 'update',
    icon: Pen,
    iconClassName: 'text-amber-500',
    hint: 'Chỉnh sửa',
    label: 'Sửa',
    headerAccentClassName: 'border-b-amber-500/50',
  },
  {
    key: 'approve',
    icon: MedalRibbon,
    iconClassName: 'text-violet-500',
    hint: 'Phê duyệt',
    label: 'Duyệt',
    headerAccentClassName: 'border-b-violet-500/50',
  },
  {
    key: 'delete',
    icon: TrashBinTrash,
    iconClassName: 'text-destructive',
    hint: 'Xoá dữ liệu',
    label: 'Xoá',
    headerAccentClassName: 'border-b-destructive/50',
  },
] as const satisfies GridActionDef[];

export type GridAction = (typeof gridActions)[number]['key'];

function isGridAction(action: string): action is GridAction {
  return gridActions.some((gridAction) => gridAction.key === action);
}

/** Icon per business block — presentation only; the block grouping itself (which feature
 *  belongs to which block, and in what order) comes from the backend catalogue's own
 *  `block`/`blockLabel` fields, not a parallel map kept here. */
const blockIcons: Record<string, Icon> = {
  system: ShieldCheck,
  catalog: Box,
  sales: Cart3,
  warehouse: Buildings2,
  production: Widget,
  purchasing: Bag4,
  quality: CheckCircle,
  reports: ChartSquare,
};

export type PermissionFeature = {
  key: string;
  label: string;
  description: string;
  byAction: Partial<Record<GridAction, PermissionCatalogueAction>>;
  extras: PermissionCatalogueAction[];
};

export type PermissionBlock = {
  key: string;
  label: string;
  icon: Icon;
  features: PermissionFeature[];
};

function buildPermissionFeature(
  catalogueResource: PermissionCatalogueResource,
): PermissionFeature {
  const byAction: Partial<Record<GridAction, PermissionCatalogueAction>> = {};
  const extras: PermissionCatalogueAction[] = [];

  for (const permission of catalogueResource.permissions) {
    if (isGridAction(permission.action) && !byAction[permission.action]) {
      byAction[permission.action] = permission;
    } else {
      extras.push(permission);
    }
  }

  return {
    key: catalogueResource.resource,
    label: catalogueResource.label,
    description: catalogueResource.description,
    byAction,
    extras,
  };
}

/** Buckets the catalogue's flat, already block-ordered feature list into sticky sections —
 *  consecutive features sharing the same `block` become one `PermissionBlock`, in arrival
 *  order, so a new backend block needs no matching change here. */
export function buildPermissionBlocks(
  catalogue: PermissionCatalogueResource[],
): PermissionBlock[] {
  const blocks: PermissionBlock[] = [];

  for (const catalogueResource of catalogue) {
    const current = blocks.at(-1);
    const feature = buildPermissionFeature(catalogueResource);

    if (current && current.key === catalogueResource.block) {
      current.features.push(feature);
    } else {
      blocks.push({
        key: catalogueResource.block,
        label: catalogueResource.blockLabel,
        icon: blockIcons[catalogueResource.block] ?? Box,
        features: [feature],
      });
    }
  }

  return blocks;
}

/** Every permission of a feature — CRUD columns plus extras. `Object.values` on a
 *  `Partial<Record<...>>` types as fully-present (a stdlib quirk), so this indexes
 *  `byAction` via `gridActions` directly instead, which keeps the real `| undefined`. */
function featurePermissions(
  feature: PermissionFeature,
): PermissionCatalogueAction[] {
  return [
    ...gridActions
      .map((gridAction) => feature.byAction[gridAction.key])
      .filter((permission) => permission !== undefined),
    ...feature.extras,
  ];
}

function featureMatches(feature: PermissionFeature, query: string): boolean {
  return [
    feature.label,
    feature.key,
    feature.description,
    ...featurePermissions(feature).flatMap((permission) => [
      permission.label,
      permission.code,
      permission.description ?? '',
    ]),
  ].some((text) => text.toLowerCase().includes(query));
}

/** Filters at feature granularity — a query matching one permission still shows its whole
 *  feature row (the row is the unit of action, not the individual cell), and drops any
 *  block left with no matching features. */
export function filterPermissionBlocks(
  blocks: PermissionBlock[],
  query: string,
): PermissionBlock[] {
  const trimmed = query.trim().toLowerCase();
  if (!trimmed) return blocks;

  return blocks
    .map((block) => ({
      ...block,
      features: block.features.filter((feature) =>
        featureMatches(feature, trimmed),
      ),
    }))
    .filter((block) => block.features.length > 0);
}

/** Every code across a list of feature rows — the whole set, or just one action's. Scoped to
 *  whatever `features` list is passed in (e.g. the currently visible/filtered set) — used
 *  for the block-level select-all, the per-feature count and the toolbar's bulk-grant presets. */
export function permissionCodes(
  features: PermissionFeature[],
  action?: GridAction,
): PermissionCode[] {
  if (action) {
    return features
      .map((feature) => feature.byAction[action])
      .filter((permission) => permission !== undefined)
      .map((permission) => permission.code);
  }

  return features
    .flatMap(featurePermissions)
    .map((permission) => permission.code);
}
