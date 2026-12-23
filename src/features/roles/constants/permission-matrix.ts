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
  icon: Icon;
  iconClassName: string;
  hint: string;
  headerAccentClassName: string;
};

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
