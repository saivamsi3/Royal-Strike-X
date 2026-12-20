/** Review domain models mirroring the Phase 11 backend API responses. */

export interface Review {
  id: number;
  userId: number;
  userName: string;
  turfId: number | null;
  productId: number | null;
  rating: number;
  comment: string | null;
  createdAt: string;
}

export interface ReviewStats {
  averageRating: number | null;
  reviewCount: number;
}

export interface ReviewListResult {
  items: Review[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  stats: ReviewStats;
}

export interface ReviewPayload {
  /** Exactly one of turfId / productId is sent. */
  turfId?: number;
  productId?: number;
  rating: number;
  comment?: string;
}
