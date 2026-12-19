/** One turf preview card for listings (image, city, price). */
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  signal
} from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Turf } from '../../../shared/models/turf.model';

/**
 * Reusable turf summary card for grids.
 * Premium dark cricket stadium styling with hover zoom, crimson accents,
 * and high-contrast typography.
 */
@Component({
  selector: 'app-turf-card',
  imports: [CurrencyPipe, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block h-full' },
  template: `
    <a
      [routerLink]="['/turfs', turf().id]"
      class="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#303030] bg-[#202020] shadow-lg shadow-black/40 transition-all duration-300 hover:-translate-y-1 hover:border-[#A31C18] hover:shadow-xl hover:shadow-[#A31C18]/10"
    >
      <div class="relative h-48 w-full overflow-hidden bg-[#06110C]">
        <img
          [src]="turf().primaryImageUrl || 'images/ui/turf-arena.jpg'"
          [alt]="turf().name"
          class="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
          (error)="onImgError($event)"
        />

        <!-- Dark Gradient Overlay -->
        <div class="absolute inset-0 bg-gradient-to-t from-[#202020] via-transparent to-black/30 pointer-events-none"></div>

        <!-- City Badge -->
        <div class="absolute left-3 top-3">
          <span class="inline-flex items-center gap-1 rounded-full border border-white/10 bg-black/60 px-2.5 py-1 text-[11px] font-bold tracking-wide text-white backdrop-blur-md">
            <span class="h-1.5 w-1.5 rounded-full bg-[#A31C18]"></span>
            {{ turf().city }}
          </span>
        </div>

        @if (!turf().isActive) {
          <div class="absolute right-3 top-3">
            <span class="rounded-full bg-[#A31C18] px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-white">
              Inactive
            </span>
          </div>
        }
      </div>

      <div class="flex flex-1 flex-col p-5">
        <div class="flex items-start justify-between gap-2">
          <h3 class="font-heading text-xl font-bold uppercase tracking-wide text-white transition-colors group-hover:text-[#A31C18]">
            {{ turf().name }}
          </h3>
        </div>

        <p class="mt-1 flex items-center gap-1.5 text-xs text-[#A3A3A3]">
          <svg class="h-3.5 w-3.5 shrink-0 text-[#A31C18]" viewBox="0 0 20 20" fill="currentColor">
            <path fill-rule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clip-rule="evenodd" />
          </svg>
          <span class="truncate">{{ turf().location }}, {{ turf().city }}</span>
        </p>

        @if (visibleFacilities().length > 0) {
          <ul class="mt-4 flex flex-wrap gap-1.5">
            @for (facility of visibleFacilities(); track facility) {
              <li class="rounded-lg border border-[#303030] bg-[#171717] px-2.5 py-1 text-[11px] font-medium text-[#A3A3A3]">
                {{ facility }}
              </li>
            }
          </ul>
        }

        <div class="mt-auto flex items-center justify-between border-t border-[#303030] pt-4">
          <div>
            <span class="text-[11px] uppercase tracking-wider text-[#A3A3A3]">Rate</span>
            <div class="flex items-baseline gap-1">
              <span class="font-heading text-2xl font-bold text-white group-hover:text-[#A31C18] transition-colors">
                {{ turf().pricePerHour | currency: 'INR' : '₹' : '1.0-0' }}
              </span>
              <span class="text-xs text-[#A3A3A3]">/ hr</span>
            </div>
          </div>
          <span class="inline-flex items-center gap-1.5 rounded-xl bg-[#A31C18] px-4 py-2 font-heading text-xs font-bold uppercase tracking-wider text-white shadow-md shadow-[#A31C18]/30 transition-all duration-300 hover:bg-[#b8231e] group-hover:bg-[#b8231e] group-hover:shadow-lg group-hover:shadow-[#A31C18]/50 group-hover:translate-x-0.5">
            Book <span aria-hidden="true">&rarr;</span>
          </span>
        </div>
      </div>
    </a>
  `
})
export class TurfCard {
  readonly turf = input.required<Turf>();
  readonly maxFacilities = input(3);

  protected readonly imageFailed = signal(false);

  protected readonly visibleFacilities = computed(() =>
    this.turf().facilities.slice(0, this.maxFacilities())
  );

  protected onImgError(event: Event): void {
    const target = event.target as HTMLImageElement;
    if (target && !target.src.includes('cricket-turf-1.jpg')) {
      target.src = 'images/turfs/cricket-turf-1.jpg';
    }
  }
}
