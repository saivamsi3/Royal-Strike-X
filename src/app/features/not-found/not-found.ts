/** 404 page for unknown routes. */
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

/** Global 404 page for unknown routes. */
@Component({
  selector: 'app-not-found',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <main class="relative flex min-h-dvh flex-col items-center justify-center gap-4 bg-[#171717] px-4 text-center overflow-hidden">
      <div class="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 h-96 w-96 rounded-full bg-[#A31C18]/20 blur-3xl"></div>

      <div class="relative z-10 flex flex-col items-center">
        <span class="font-heading text-8xl font-black uppercase text-[#A31C18] tracking-widest sm:text-9xl">
          404
        </span>
        <h1 class="mt-2 font-heading text-3xl font-extrabold uppercase tracking-tight text-white sm:text-4xl">
          Out of the Arena
        </h1>
        <p class="mt-2 max-w-md text-sm text-[#A3A3A3]">
          The pitch or gear page you are searching for does not exist or has been relocated.
        </p>
        <a
          routerLink="/"
          class="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#A31C18] px-8 py-3.5 font-heading text-xs font-bold uppercase tracking-wider text-white shadow-xl shadow-[#A31C18]/30 transition-all hover:bg-[#b8231e]"
        >
          Return to Arena Home
        </a>
      </div>
    </main>
  `
})
export class NotFound {}
