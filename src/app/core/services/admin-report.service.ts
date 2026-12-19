/** API call for the admin sales reports. */ 
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { ApiService } from './api.service';
import { AdminReports } from '../../shared/models/reports.model';

/** Admin sales analytics (`/api/admin/reports`). */
@Injectable({ providedIn: 'root' })
export class AdminReportService {
  private readonly api = inject(ApiService);

  get(): Observable<AdminReports> {
    return this.api
      .get<AdminReports>('/admin/reports')
      .pipe(map((response) => response.data));
  }
}
