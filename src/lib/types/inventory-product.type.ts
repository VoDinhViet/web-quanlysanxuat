import type { FileResource } from '@/lib/types/file.type';
import type { UnitRef } from '@/lib/types/unit.type';

export type ProductInventoryItem = {
  id: string;
  code: string;
  revision: string;
  name: string;
  unit: UnitRef;
  image: Pick<FileResource, 'url' | 'thumbnailUrl'> | null;
  onHand: number;
  okOnHand: number;
  ngOnHand: number;
  reserved: number;
  bomDemand: number;
  available: number;
};
