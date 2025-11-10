export interface loginData {
  userPassword: string;
  userEmail: string;
}
export interface authResult {
  status: "success" | "error";
  message: string;
  result?: { user: any; token: string };
}

export interface newUserData{
  name: string;
  email:string,
  country: string;
  userPassword: string;
  icon: string;
  entityId?: string;
}
export interface userDataUpdate {
  name_or_social_reason?: string;
  email?:string,
  country?: string;
  password?: string;
  icon?: string;
  entityId?: string;
}

export interface UserQueryVars {
  id?: string;
  email?: string;
  name_or_social_reason?: string;
  password?: string;
  icon?: string;
  country?: string;
  page?: string | number;
  limit?: string | number;
  [key: string]: any;
}

export interface PaginationResult {
  status: "success" | "error",
  message: string,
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