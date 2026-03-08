import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { SapSystem, SapSystemCreateRequest, SapSystemListResponse } from '../../shared/models/sap-system.model';

@Injectable({
  providedIn: 'root'
})
export class SapSystemService {
  private apiUrl = `${environment.apiUrl}/sap-systems`;

  constructor(private http: HttpClient) {}

  getSapSystems(page: number, pageSize: number): Observable<SapSystemListResponse> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('page_size', pageSize.toString());

    return this.http.get<SapSystemListResponse>(`${this.apiUrl}/`, { params });
  }

  createSapSystem(data: SapSystemCreateRequest): Observable<SapSystem> {
    return this.http.post<SapSystem>(`${this.apiUrl}/`, data);
  }

  updateSapSystem(systemNumber: string, data: Partial<SapSystemCreateRequest>): Observable<SapSystem> {
    return this.http.put<SapSystem>(`${this.apiUrl}/${systemNumber}`, data);
  }

  deleteSapSystem(systemNumber: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${systemNumber}`);
  }
}