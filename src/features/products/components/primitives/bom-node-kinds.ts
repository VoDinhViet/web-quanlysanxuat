import type { IconProps } from '@solar-icons/react';
import { Box, Layers, Widget } from '@solar-icons/react';
import type { ComponentType } from 'react';

export type BomNodeKind = 'finished' | 'product' | 'supply';

type BomNodeKindStyle = {
  label: string;
  placeholderClassName: string;
  icon: ComponentType<IconProps>;
};

export const bomNodeKinds: Record<BomNodeKind, BomNodeKindStyle> = {
  finished: {
    label: 'Thành phẩm',
    placeholderClassName: 'from-success-soft text-success-ink/70',
    icon: Box,
  },
  product: {
    label: 'Sản phẩm',
    placeholderClassName: 'from-violet-soft text-violet-ink/70',
    icon: Layers,
  },
  supply: {
    label: 'Vật tư',
    placeholderClassName: 'from-warning-soft text-warning-ink/70',
    icon: Widget,
  },
};
