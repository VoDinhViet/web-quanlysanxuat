export type ItemCategoryRef = {
  id: string;
  code: string;
  name: string;
};

export type ItemCategory = ItemCategoryRef & {
  description: string | null;
  updatedAt: string;
};
