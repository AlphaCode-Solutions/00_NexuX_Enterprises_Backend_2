export interface newSubCategory{
    name: string;
    categoryId: string;
}

export interface SubCategoryQueryVars {
  name?: string;
  categoryId?: string;
  page?: string | number;
  limit?: string | number;
  [key: string]: any;
}
export interface PaginationResult {
  status: "success" | "error";
  message: string;
  data?: any[];
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}