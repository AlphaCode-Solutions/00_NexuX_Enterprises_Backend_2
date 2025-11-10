export interface newCategory {
  name: string;
}

export interface CategoryQueryVars {
  name?: string;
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


