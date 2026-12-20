/** Turf domain models mirroring the Phase 5 backend API responses. */

export interface TurfImage {
  id: number;
  turfId: number;
  url: string;
  altText: string | null;
  isPrimary: boolean;
  sortOrder: number;
}

export interface Turf {
  id: number;
  name: string;
  description: string | null;
  location: string;
  city: string;
  pricePerHour: number;
  facilities: string[];
  isActive: boolean;
  primaryImageUrl: string | null;
  openTime: string;
  closeTime: string;
  slotDurationMinutes: number;
  /** Map coordinates (Phase 11); null when the admin has not set them. */
  latitude: number | null;
  longitude: number | null;
  averageRating: number | null;
  reviewCount: number;
  createdAt: string;
}

export interface TurfDetail extends Turf {
  images: TurfImage[];
}

export interface TurfListQuery {
  search?: string;
  city?: string;
  minPrice?: number;
  maxPrice?: number;
  page: number;
  limit: number;
  sort: 'newest' | 'price_asc' | 'price_desc';
}

export interface TurfListResult {
  items: Turf[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface PopularLocation {
  city: string;
  turfCount: number;
}
