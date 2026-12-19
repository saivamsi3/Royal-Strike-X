/** API calls for admin customer management (list, deactivate/reactivate). */ 
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { ApiService } from './api.service';
import { UserRole } from '../../shared/models/user.model';
import {
  AdminUserListResult,
  AdminUserSummary
} from '../../shared/models/dashboard.model';

/** Admin customer management (`/api/admin/users`). */
@Injectable({ providedIn: 'root' })
export class AdminUserService {
  private readonly api = inject(ApiService);

  list(params: {
    search?: string;
    role?: UserRole;
    page?: number;
    limit?: number;
  }): Observable<AdminUserListResult> {
    return this.api
      .get<AdminUserListResult>('/admin/users', params)
      .pipe(map((response) => response.data));
  }

  getById(id: number): Observable<{
    user: AdminUserSummary;
    stats: { bookingCount: number; orderCount: number; totalSpent: number };
  }> {
    return this.api
      .get<{
        user: AdminUserSummary;
        stats: { bookingCount: number; orderCount: number; totalSpent: number };
      }>(`/admin/users/${id}`)
      .pipe(map((response) => response.data));
  }

  setActive(id: number, isActive: boolean): Observable<AdminUserSummary> {
    return this.api
      .patch<{ user: AdminUserSummary }>(`/admin/users/${id}/status`, { isActive })
      .pipe(map((response) => response.data.user));
  }
}
