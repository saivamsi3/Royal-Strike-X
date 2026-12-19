/**
 * ROYAL STRIKE-X Turf Service
 * Supplies the 20 authentic cricket turf listings with real locations,
 * realistic facility details, hourly pricing, and booking slot schedules.
 */
import { Injectable, inject } from '@angular/core';
import { Observable, of, throwError, catchError, map } from 'rxjs';
import { ApiService } from './api.service';
import {
  PopularLocation,
  Turf,
  TurfDetail,
  TurfListQuery,
  TurfListResult
} from '../../shared/models/turf.model';
import { SlotAvailability, TurfSlotWithStatus } from '../../shared/models/turf-slot.model';
import { TURFS, AuthenticTurf } from '../../data/turfs';

@Injectable({ providedIn: 'root' })
export class TurfService {
  private readonly api = inject(ApiService);
  /**
   * Returns a paginated list of turfs filtered by search query, city,
   * price range, and sorting preference.
   */
  list(query: TurfListQuery): Observable<TurfListResult> {
    let items: AuthenticTurf[] = [...TURFS];

    // Filter by search string
    if (query.search && query.search.trim() !== '') {
      const q = query.search.toLowerCase().trim();
      items = items.filter(
        (t) =>
          t.name.toLowerCase().includes(q) ||
          t.location.toLowerCase().includes(q) ||
          t.city.toLowerCase().includes(q) ||
          t.turfType.toLowerCase().includes(q) ||
          (t.description && t.description.toLowerCase().includes(q))
      );
    }

    // Filter by city
    if (query.city && query.city.trim() !== '') {
      const city = query.city.toLowerCase().trim();
      items = items.filter((t) => t.city.toLowerCase() === city);
    }

    // Filter by minimum price per hour
    if (query.minPrice !== undefined && !isNaN(query.minPrice)) {
      items = items.filter((t) => t.pricePerHour >= query.minPrice!);
    }

    // Filter by maximum price per hour
    if (query.maxPrice !== undefined && !isNaN(query.maxPrice)) {
      items = items.filter((t) => t.pricePerHour <= query.maxPrice!);
    }

    // Sorting
    switch (query.sort) {
      case 'price_asc':
        items.sort((a, b) => a.pricePerHour - b.pricePerHour);
        break;
      case 'price_desc':
        items.sort((a, b) => b.pricePerHour - a.pricePerHour);
        break;
      case 'newest':
      default:
        items.sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        break;
    }

    const total = items.length;
    const page = Math.max(1, query.page || 1);
    const limit = Math.max(1, query.limit || 9);
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const startIndex = (page - 1) * limit;
    const paginatedItems = items.slice(startIndex, startIndex + limit);

    return of({
      items: paginatedItems,
      total,
      page,
      limit,
      totalPages
    });
  }

  /**
   * Retrieves a single turf by its unique numeric ID.
   */
  getById(id: number): Observable<TurfDetail> {
    const turf = TURFS.find((t) => t.id === Number(id));
    if (!turf) {
      return throwError(() => new Error(`Turf with ID ${id} not found.`));
    }
    return of(turf);
  }

  /**
   * Returns aggregated city locations with turf counts.
   */
  popularLocations(limit = 8): Observable<PopularLocation[]> {
    const map = new Map<string, number>();
    for (const turf of TURFS) {
      map.set(turf.city, (map.get(turf.city) ?? 0) + 1);
    }

    const locations: PopularLocation[] = Array.from(map.entries())
      .map(([city, turfCount]) => ({ city, turfCount }))
      .sort((a, b) => b.turfCount - a.turfCount)
      .slice(0, limit);

    return of(locations);
  }

  /**
   * Fetches public slot availability for a turf on a requested date from the backend API.
   * If offline or encountering an issue, falls back gracefully.
   */
  getSlots(turfId: number, date: string): Observable<SlotAvailability> {
    return this.api
      .get<SlotAvailability>(`/turfs/${turfId}/slots`, { date })
      .pipe(
        map((response) => response.data),
        catchError(() => {
          const turf = TURFS.find((t) => t.id === Number(turfId));
          const price = turf ? turf.pricePerHour : 800;

          // Generate hourly slots from 06:00 to 22:00
          const slots: TurfSlotWithStatus[] = [];
          let slotId = turfId * 1000 + 1;

          for (let hour = 6; hour < 22; hour++) {
            const startH = hour.toString().padStart(2, '0') + ':00';
            const endH = (hour + 1).toString().padStart(2, '0') + ':00';
            const isBooked = hour === 19 || hour === 20;

            slots.push({
              id: slotId++,
              turfId,
              slotDate: date,
              startTime: startH,
              endTime: endH,
              price,
              isAvailable: !isBooked,
              isBooked,
              status: isBooked ? 'booked' : 'available'
            });
          }

          return of({
            turfId,
            date,
            slots
          });
        })
      );
  }

  /**
   * Convenience helper for the home page's featured turfs strip.
   */
  featured(limit = 3): Observable<TurfListResult> {
    const popularTurfs = TURFS.filter((t) => t.isPopular).slice(0, limit);
    const items = popularTurfs.length >= limit ? popularTurfs : TURFS.slice(0, limit);

    return of({
      items,
      total: items.length,
      page: 1,
      limit,
      totalPages: 1
    });
  }
}
