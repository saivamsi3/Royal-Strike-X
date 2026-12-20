/** Main shell for customer pages: navbar on top, footer at the bottom (home page only), page content in between. */
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter, map, startWith } from 'rxjs';
import { Navbar } from '../../shared/components/navbar/navbar';
import { Footer } from '../../shared/components/footer/footer';

/** Public customer layout: navbar on top, routed content, footer below (displayed only on the home page). */
@Component({
  selector: 'app-main-layout',
  imports: [RouterOutlet, Navbar, Footer],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex min-h-dvh flex-col bg-[#171717] text-white">
      <app-navbar />
      <main class="flex-1">
        <router-outlet />
      </main>
      @if (isHome()) {
        <app-footer />
      }
    </div>
  `
})
export class MainLayout {
  private readonly router = inject(Router);

  protected readonly isHome = toSignal(
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      map((e) => this.isHomeUrl(e.urlAfterRedirects)),
      startWith(this.isHomeUrl(this.router.url))
    ),
    { initialValue: this.isHomeUrl(this.router.url) }
  );

  private isHomeUrl(url: string): boolean {
    const cleanUrl = url.split('?')[0].split('#')[0];
    return cleanUrl === '' || cleanUrl === '/';
  }
}

