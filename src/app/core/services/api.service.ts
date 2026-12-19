/** The single HTTP client wrapper every service uses: relative /api paths + the standard {success, data, message} envelope. */ 
import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_BASE_URL } from '../constants/app.constants';
import { ApiResponse } from '../../shared/models/api-response.model';

/** Values allowed in query strings. `undefined` entries are skipped. */
export type QueryParams = Record<string, string | number | boolean | undefined>;

/**
 * Thin typed wrapper around HttpClient for the `/api` endpoints.
 * Real endpoints are added phase by phase; nothing here fakes data.
 */
@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);

  get<T>(path: string, params?: QueryParams): Observable<ApiResponse<T>> {
    return this.http.get<ApiResponse<T>>(`${API_BASE_URL}${path}`, {
      params: this.toHttpParams(params)
    });
  }

  post<T>(path: string, body: unknown): Observable<ApiResponse<T>> {
    return this.http.post<ApiResponse<T>>(`${API_BASE_URL}${path}`, body);
  }

  /** Sends a prepared FormData (e.g. multipart image uploads) — no content type. */
  postForm<T>(path: string, formData: FormData): Observable<ApiResponse<T>> {
    return this.http.post<ApiResponse<T>>(`${API_BASE_URL}${path}`, formData);
  }

  put<T>(path: string, body: unknown): Observable<ApiResponse<T>> {
    return this.http.put<ApiResponse<T>>(`${API_BASE_URL}${path}`, body);
  }

  patch<T>(path: string, body: unknown): Observable<ApiResponse<T>> {
    return this.http.patch<ApiResponse<T>>(`${API_BASE_URL}${path}`, body);
  }

  delete<T>(path: string): Observable<ApiResponse<T>> {
    return this.http.delete<ApiResponse<T>>(`${API_BASE_URL}${path}`);
  }

  private toHttpParams(params?: QueryParams): HttpParams | undefined {
    if (!params) {
      return undefined;
    }
    let httpParams = new HttpParams();
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined) {
        httpParams = httpParams.set(key, String(value));
      }
    }
    return httpParams;
  }
}
