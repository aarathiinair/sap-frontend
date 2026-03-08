import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ReportResponse, ReportRequest, ReportParamBuilder } from '../../shared/models/report.model';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ReportService {
  private readonly baseUrl = `${environment.apiUrl}/data/`;
  private paramBuilder = new ReportParamBuilder();

  constructor(private http: HttpClient) { }

  private formatDateTime(date: Date | null): string {
    if (!date) return ''; // Or handle as a default string
    // Ensure it's a Date object before calling toISOString
    const d = new Date(date);
    return isNaN(d.getTime()) ? '' : d.toISOString().slice(0, 19);
  }

  private formatRequestBody(request: ReportRequest): any {
    // Use fallbacks for dates just like you do in fetchData()
    const startDate = request.start_date || new Date(1970, 0, 1);
    const endDate = request.end_date || new Date(2099, 11, 31);

    const body: any = {
      ...request,
      start_date: this.formatDateTime(startDate),
      end_date: this.formatDateTime(endDate)
    };

    body.filter_type = body.filter_type || null;
    body.filter_priority = body.filter_priority || null;
    body.responsible_group = body.responsible_group || null;

    return body;
  }

  getReportData(request: ReportRequest): Observable<ReportResponse> {
    const params = this.paramBuilder.buildParams(request);
    return this.http.get<ReportResponse>(this.baseUrl, { params });
  }

  downloadReport(request: ReportRequest): Observable<Blob> {
    const url = `${this.baseUrl}/download`;
    const formattedBody = this.formatRequestBody(request);

    // Explicitly get token if you're not using an interceptor that handles POST
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });

    return this.http.post(url, formattedBody, {
      headers: headers, // Ensure headers are passed
      responseType: 'blob' as 'json'
    }) as Observable<Blob>;
  }

  triggerFileDownload(data: Blob, filename: string) {
    const url = window.URL.createObjectURL(data);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  }
}