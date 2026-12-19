/** API calls for admin turf management (CRUD, images, slots). */ 
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { ApiService } from './api.service';
import { Turf, TurfDetail, TurfImage, TurfListResult } from '../../shared/models/turf.model';
import {
  AdminSlotList,
  GenerateSlotsPayload,
  GenerateSlotsResult,
  SlotUpdatePayload,
  TurfSlot
} from '../../shared/models/turf-slot.model';

/** Fields sent to POST/PUT /api/admin/turfs. Prices always come from the form,
 * never from the URL, and are revalidated on the server. */
export interface TurfFormPayload {
  name: string;
  description: string | null;
  location: string;
  city: string;
  pricePerHour: number;
  facilities: string[];
  isActive: boolean;
  openTime: string;
  closeTime: string;
  slotDurationMinutes: number;
  /** Map coordinates (Phase 11); both null or both set. */
  latitude: number | null;
  longitude: number | null;
}

/** Admin CRUD + image management for turfs (`/api/admin/turfs`, role-protected). */
@Injectable({ providedIn: 'root' })
export class AdminTurfService {
  private readonly api = inject(ApiService);

  list(page = 1, limit = 50): Observable<TurfListResult> {
    return this.api
      .get<TurfListResult>('/admin/turfs', { page, limit })
      .pipe(map((response) => response.data));
  }

  getById(id: number): Observable<TurfDetail> {
    return this.api
      .get<{ turf: TurfDetail }>(`/admin/turfs/${id}`)
      .pipe(map((response) => response.data.turf));
  }

  create(payload: TurfFormPayload): Observable<Turf> {
    return this.api
      .post<{ turf: Turf }>('/admin/turfs', payload)
      .pipe(map((response) => response.data.turf));
  }

  update(id: number, payload: TurfFormPayload): Observable<Turf> {
    return this.api
      .put<{ turf: Turf }>(`/admin/turfs/${id}`, payload)
      .pipe(map((response) => response.data.turf));
  }

  /** Soft delete — the backend deactivates the turf and keeps booking history. */
  deactivate(id: number): Observable<Turf> {
    return this.api
      .delete<{ turf: Turf }>(`/admin/turfs/${id}`)
      .pipe(map((response) => response.data.turf));
  }

  /** Multipart upload; the backend enforces type/size rules. */
  uploadImage(turfId: number, file: File, altText?: string): Observable<TurfImage> {
    const formData = new FormData();
    formData.set('image', file);
    if (altText) {
      formData.set('altText', altText);
    }
    return this.api
      .postForm<{ image: TurfImage }>(`/admin/turfs/${turfId}/images`, formData)
      .pipe(map((response) => response.data.image));
  }

  deleteImage(turfId: number, imageId: number): Observable<TurfImage> {
    return this.api
      .delete<{ image: TurfImage }>(`/admin/turfs/${turfId}/images/${imageId}`)
      .pipe(map((response) => response.data.image));
  }

  // ---- Slot management (Phase 6) ----

  listSlots(turfId: number, date: string): Observable<AdminSlotList> {
    return this.api
      .get<AdminSlotList>(`/admin/turfs/${turfId}/slots`, { date })
      .pipe(map((response) => response.data));
  }

  generateSlots(turfId: number, payload: GenerateSlotsPayload): Observable<GenerateSlotsResult> {
    return this.api
      .post<GenerateSlotsResult>(`/admin/turfs/${turfId}/slots/generate`, payload)
      .pipe(map((response) => response.data));
  }

  updateSlot(turfId: number, slotId: number, payload: SlotUpdatePayload): Observable<TurfSlot> {
    return this.api
      .patch<{ slot: TurfSlot }>(`/admin/turfs/${turfId}/slots/${slotId}`, payload)
      .pipe(map((response) => response.data.slot));
  }

  deleteSlot(turfId: number, slotId: number): Observable<TurfSlot> {
    return this.api
      .delete<{ slot: TurfSlot }>(`/admin/turfs/${turfId}/slots/${slotId}`)
      .pipe(map((response) => response.data.slot));
  }
}
