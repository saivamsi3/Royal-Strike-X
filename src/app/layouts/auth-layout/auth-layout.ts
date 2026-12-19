/** Centered card shell for login/register pages. */
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { APP_NAME, APP_TAGLINE } from '../../core/constants/app.constants';

/** Centered, brand-stamped layout for login and register pages. */
@Component({
  selector: 'app-auth-layout',
  imports: [RouterLink, RouterOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <main class="relative flex min-h-dvh items-center justify-center bg-[#171717] px-4 py-12 overflow-hidden">
      <!-- Stadium Ambient Lighting -->
      <div class="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 h-96 w-96 rounded-full bg-[#A31C18]/15 blur-3xl"></div>
      <div class="pointer-events-none absolute -bottom-40 right-10 h-96 w-96 rounded-full bg-[#06110C] blur-3xl"></div>

      <div class="relative z-10 w-full max-w-md">
        <div class="mb-8 text-center">
          <a routerLink="/" class="group inline-flex items-center gap-3">
            <div class="flex h-14 w-14 items-center justify-center transition-transform group-hover:scale-105 outline-none border-none">
              <img
                src="images/ui/logo-crown.png"
                alt="ROYAL STRIKE-X"
                class="h-full w-full object-contain outline-none border-none select-none"
                onerror="this.src='logo.png'"
              />
            </div>
            <span class="font-heading text-2xl font-extrabold uppercase tracking-wider text-white">
              ROYAL STRIKE<span class="text-[#A31C18]">-X</span>
            </span>
          </a>
          <p class="mt-2 font-heading text-xs font-bold uppercase tracking-widest text-[#A31C18]">
            {{ tagline }}
          </p>
        </div>

        <router-outlet />
      </div>
    </main>
  `
})
export class AuthLayout {
  protected readonly appName = APP_NAME;
  protected readonly tagline = APP_TAGLINE;
}
