import { createContext } from 'react';

export type BomTreeExpansion = 'default' | 'expanded' | 'collapsed';

export const BomTreeExpansionContext =
  createContext<BomTreeExpansion>('default');
