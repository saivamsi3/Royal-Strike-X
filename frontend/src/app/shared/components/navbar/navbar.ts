/** Top navigation: logo, links, cart badge, search, login/logout and admin link. */ 
import { ChangeDetectionStrategy, Component, effect, inject, signal, HostListener, OnInit } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { APP_NAME, APP_TAGLINE } from '../../../core/constants/app.constants';
import { AuthService } from '../../../core/services/auth.service';
import { CartService } from '../../../core/services/cart.service';

/** Responsive main navigation with exact brand styling from mockup. */
@Component({
  selector: 'app-navbar',
  imports: [RouterLink, RouterLinkActive, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block h-16 relative z-[100]' },
  templateUrl: './navbar.html'
})
export class Navbar implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly cartService = inject(CartService);

  protected readonly appName = APP_NAME;
  protected readonly tagline = APP_TAGLINE;
  protected readonly menuOpen = signal(false);
  protected readonly searchOpen = signal(false);
  protected readonly searchQuery = signal('');
  protected readonly isAuthenticated = this.auth.isAuthenticated;
  protected readonly currentUser = this.auth.currentUser;
  /** Header background toggle: transparent at top, solid #171717 when reaching background text */
  protected readonly isScrolled = signal(false);
  /** Total units in the cart; shown as a badge on the Cart link. */
  protected readonly cartCount = this.cartService.itemCount;

  constructor() {
    effect(() => {
      if (this.auth.isAuthenticated()) {
        this.cartService.refreshCount();
      } else {
        this.cartService.itemCount.set(0);
      }
    });
  }

  ngOnInit(): void {
    this.checkScroll();
  }

  @HostListener('window:scroll')
  protected onWindowScroll(): void {
    this.checkScroll();
  }

  private checkScroll(): void {
    if (typeof window !== 'undefined') {
      this.isScrolled.set(window.scrollY > 40);
    }
  }

  protected toggleMenu(): void {
    this.menuOpen.update((open) => !open);
  }

  protected closeMenu(): void {
    this.menuOpen.set(false);
  }

  protected toggleSearch(): void {
    this.searchOpen.update((open) => !open);
  }

  protected executeSearch(): void {
    const q = this.searchQuery().trim();
    if (q) {
      this.searchOpen.set(false);
      void this.router.navigate(['/turfs'], { queryParams: { q } });
    }
  }

  protected logout(): void {
    this.auth.logout();
    this.menuOpen.set(false);
    void this.router.navigate(['/']);
  }
}
