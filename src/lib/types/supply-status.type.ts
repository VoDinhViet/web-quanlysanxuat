/** Mirrors the backend's `SupplyStatusRes`. */
export type OperationSupplyStatus = {
  shortages: {
    itemId: string;
    code: string;
    name: string;
    unitName: string;
    requiredQuantity: number;
    issuedQuantity: number;
    missingQuantity: number;
  }[];
};
