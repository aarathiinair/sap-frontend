import { HttpParams } from "@angular/common/http";

export interface ReportRequest {
  source: 'ControlUp' | 'Certificates' | 'PRTG' | 'IMC' | 'Microsoft' | 'SAP' | 'GMS';
  start_date: Date; 
  end_date: Date;
  filter_type?: string | null;
  filter_priority?: string | null;
  responsible_group?: string | null;
  device?: string | null;
  sensor?: string | null;
  page: number;
  page_size: number;
  sort_by?: string;
  sort_order?: 'asc' | 'desc';
}

export interface ReportResponse {
    data: any[]; // Changed to any[] to support dynamic columns
    total_rows: number;
    page: number;
    page_size: number;
    total_pages: number;
}

export class ReportParamBuilder {
  private formatDateTime(date: Date): string {
    return date.toISOString().slice(0, 19); 
  }

  buildParams(request: ReportRequest): HttpParams {
    let params = new HttpParams();

    params = params.set('source', request.source);
    params = params.set('start_date', this.formatDateTime(request.start_date));
    params = params.set('end_date', this.formatDateTime(request.end_date));
    params = params.set('page', request.page.toString());
    params = params.set('page_size', request.page_size.toString());

    if (request.filter_type) params = params.set('filter_type', request.filter_type);
    if (request.filter_priority) params = params.set('filter_priority', request.filter_priority);
    if (request.responsible_group) params = params.set('responsible_group', request.responsible_group);
    
    if (request.sort_by) params = params.set('sort_by', request.sort_by);
    if (request.sort_order) params = params.set('sort_order', request.sort_order);

    return params;
  }
}