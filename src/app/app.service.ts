// src/app/app.service.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from '../environments/environment';

export interface LatestResponse {
  base: string;
  conversion_rates: Record<string, number>;
}

export interface ConvertResponse {
  from: string;
  to: string;
  rate: number;
  converted: number;
}

@Injectable({ providedIn: 'root' })
export class AppService {
  // Keep it relative so it works in dev (proxy) and prod (reverse-proxy)
  private readonly apiBase = environment.apiUrl?.replace(/\/+$/, '') || '/fxapi';

  constructor(private http: HttpClient) {}

  /** Simple health check */
  ping(): Observable<{ status: string }> {
    return this.http
      .get<{ status: string }>(`${this.apiBase}/api/ping`)
      .pipe(catchError(this.handleError('ping')));
  }

  /** Latest rates for a base currency (e.g., 'CHF') */
  latest(base: string): Observable<LatestResponse> {
    const params = new HttpParams().set('base', (base || '').toUpperCase());
    return this.http
      .get<LatestResponse>(`${this.apiBase}/api/rates/latest`, { params })
      .pipe(catchError(this.handleError('latest')));
  }

  /** Convert amount from -> to */
  convert(from: string, to: string, amount: number | string): Observable<ConvertResponse> {
    const params = new HttpParams()
      .set('from', (from || '').toUpperCase())
      .set('to', (to || '').toUpperCase())
      .set('amount', String(+amount || 0));
    return this.http
      .get<ConvertResponse>(`${this.apiBase}/api/rates/convert`, { params })
      .pipe(catchError(this.handleError('convert')));
  }

  // --- helpers ---
  private handleError(op: string) {
    return (err: unknown) => {
      // Keep the console noise minimal but useful during dev
      // (You can hook this into a toast/snackbar if you like.)
      // eslint-disable-next-line no-console
      console.error(`[api:${op}]`, err);
      return throwError(() => err);
    };
  }
}