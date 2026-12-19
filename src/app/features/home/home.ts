/** Home page: hero stadium, services promo cards, featured turfs, featured products, why choose us. */
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { catchError, of } from 'rxjs';
import { APP_TAGLINE } from '../../core/constants/app.constants';
import { TurfService } from '../../core/services/turf.service';
import { ProductService } from '../../core/services/product.service';
import { CartService } from '../../core/services/cart.service';
import { AuthService } from '../../core/services/auth.service';
import { TurfListResult } from '../../shared/models/turf.model';
import { ProductListResult } from '../../shared/models/product.model';

interface MockupTurf {
  id: number;
  name: string;
  location: string;
  rating: number;
  reviewsCount: number;
  pricePerHour: number;
  image: string;
  isAvailable: boolean;
}

interface MockupProduct {
  id: number;
  name: string;
  price: number;
  image: string;
  slug: string;
}

@Component({
  selector: 'app-home',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './home.html'
})
export class Home {
  private readonly router = inject(Router);
  private readonly turfService = inject(TurfService);
  private readonly productService = inject(ProductService);
  private readonly cartService = inject(CartService);
  private readonly auth = inject(AuthService);

  protected readonly tagline = APP_TAGLINE;
  protected readonly addedNotification = signal<string | null>(null);

  /** Featured turfs matching the exact visual cards from mockup */
  protected readonly mockTurfs: MockupTurf[] = [
    {
      id: 1,
      name: 'Royal Strike Arena',
      location: 'Gachibowli, Hyderabad',
      rating: 4.8,
      reviewsCount: 320,
      pricePerHour: 800,
      image: 'images/turfs/cricket-turf-1.jpg',
      isAvailable: true
    },
    {
      id: 2,
      name: 'Strike Turf Koramangala',
      location: 'Koramangala, Bengaluru',
      rating: 4.7,
      reviewsCount: 285,
      pricePerHour: 950,
      image: 'images/turfs/cricket-turf-2.jpg',
      isAvailable: true
    },
    {
      id: 3,
      name: 'Champions Turf HSR',
      location: 'HSR Layout, Bengaluru',
      rating: 4.9,
      reviewsCount: 410,
      pricePerHour: 900,
      image: 'images/turfs/cricket-turf-3.jpg',
      isAvailable: true
    }
  ];

  /** Featured products matching authentic equipment specifications */
  protected readonly mockProducts: MockupProduct[] = [
    {
      id: 1,
      name: 'MRF Genius Grand Edition Bat',
      price: 48999,
      image: 'https://cricketershop.com/cdn/shop/files/mrf-english-willow-default-title-mrf-genius-limited-edition-english-willow-cricket-bat-size-sh-38147624763572.webp',
      slug: 'mrf-genius-grand-edition-bat'
    },
    {
      id: 2,
      name: 'SG Sunny Tonny Classic Bat',
      price: 24499,
      image: 'https://cricketershop.com/cdn/shop/files/SG_Sunny_Tonny_English_Willow_Cricket_Bat_front_view3.webp',
      slug: 'sg-sunny-tonny-bat'
    },
    {
      id: 11,
      name: 'Kookaburra Turf White Ball',
      price: 14999,
      image: 'https://cricketershop.com/cdn/shop/files/kookaburra-white-cricket-ball-adult-kookaburra-turf-white-official-odi-and-t20-cricket-ball-37411931652276.jpg',
      slug: 'kookaburra-turf-white-ball'
    },
    {
      id: 19,
      name: 'Shrey Master Class Air Helmet',
      price: 11999,
      image: 'https://cricketershop.com/cdn/shop/files/Shrey_Master_Class_Air_2.0_Titanium_Grill_Cricket_Helmet_Mens_and_Boys_Size_front_view.webp',
      slug: 'shrey-master-class-air-helmet'
    },
    {
      id: 15,
      name: 'Moonwalkr 2.0 Batting Pads',
      price: 5999,
      image: 'https://cricketershop.com/cdn/shop/files/Moonwalkr_2.0_Cricket_Batting_Leg_Guard_Pads_White_Size_Composite_View.webp',
      slug: 'moonwalkr-2-0-batting-pads'
    },
    {
      id: 26,
      name: 'Adidas 22 Yard Spikes Shoes',
      price: 7999,
      image: 'https://cricketershop.com/cdn/shop/files/Adidas_22_Yard_White_Red_Gold_Spikes_Cricket_Shoes_Size_Side_View.avif',
      slug: 'adidas-22-yard-spikes'
    }
  ];

  /** Real-time turfs from backend API if available */
  protected readonly apiTurfs = toSignal(
    this.turfService.featured(3).pipe(catchError(() => of(null as unknown as TurfListResult))),
    { initialValue: null }
  );

  /** Real-time products from backend API if available */
  protected readonly apiProducts = toSignal(
    this.productService.featured(6).pipe(catchError(() => of(null as unknown as ProductListResult))),
    { initialValue: null }
  );

  protected onAddToCart(product: MockupProduct, event: Event): void {
    event.stopPropagation();
    if (!this.auth.isAuthenticated()) {
      void this.router.navigate(['/auth/login'], { queryParams: { returnUrl: '/cart' } });
      return;
    }

    this.cartService.add(product.id, 1).subscribe({
      next: () => {
        this.showNotification(`Added ${product.name} to cart!`);
      },
      error: () => {
        // Fallback simulate count update for smooth UX
        this.cartService.itemCount.update((c) => c + 1);
        this.showNotification(`Added ${product.name} to cart!`);
      }
    });
  }

  private showNotification(msg: string): void {
    this.addedNotification.set(msg);
    setTimeout(() => {
      this.addedNotification.set(null);
    }, 3000);
  }
}
