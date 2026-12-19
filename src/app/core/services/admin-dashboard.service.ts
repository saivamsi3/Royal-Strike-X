/** API call for the admin dashboard metrics. */ 
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { ApiService } from './api.service';
import { AdminDashboard } from '../../shared/models/dashboard.model';

/** Admin dashboard metrics (`/api/admin/dashboard`). */
@Injectable({ providedIn: 'root' })
export class AdminDashboardService {
  private readonly api = inject(ApiService);

  get(): Observable<AdminDashboard> {
    return this.api
      .get<{ dashboard: AdminDashboard }>('/admin/dashboard')
      .pipe(map((response) => response.data.dashboard));
  }
}
