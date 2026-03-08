export interface SapSystem {
  system_number: string;
  system_id?: string;
  system_name?: string;
  system_role?: string;
  deployment_model?: string;
  installation_name?: string;
  installation_number?: string;
  software_product?: string;
  priority_level?: string;
}

export interface SapSystemCreateRequest {
  system_number: string;
  system_id?: string;
  system_name?: string;
  system_role?: string;
  deployment_model?: string;
  installation_name?: string;
  installation_number?: string;
  software_product?: string;
  priority_level?: string;
}

export interface SapSystemListResponse {
  items: SapSystem[];
  total_rows: number;
  page: number;
  page_size: number;
}