/** Admin create/edit turf form (incl. latitude/longitude as a validated pair). */ 
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  signal,
  untracked
} from '@angular/core';
import {
  NonNullableFormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { firstValueFrom } from 'rxjs';
import { AdminTurfService, TurfFormPayload } from '../../../../core/services/admin-turf.service';
import { TurfDetail, TurfImage } from '../../../../shared/models/turf.model';
import { extractApiErrorMessage } from '../../../../shared/utils/api.utils';
import { Card } from '../../../../shared/components/card/card';
import { FormField } from '../../../../shared/components/form-field/form-field';
import { Button } from '../../../../shared/components/button/button';
import { Loading } from '../../../../shared/components/loading/loading';

const PRICE_PATTERN = /^\d+(\.\d{1,2})?$/;
const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;
const SLOT_DURATIONS = [15, 30, 60, 90, 120];

/**
 * Admin create/edit turf form. In edit mode it also manages turf images
 * (upload + delete). All values are validated here and revalidated by the
 * backend — the client never decides prices the server trusts.
 */
@Component({
  selector: 'app-admin-turf-form',
  imports: [ReactiveFormsModule, RouterLink, Card, FormField, Button, Loading],  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './admin-turf-form.html'
})
export class AdminTurfForm {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly adminTurfService = inject(AdminTurfService);

  protected readonly params = toSignal(this.route.paramMap);

  protected readonly mode = computed<'create' | 'edit'>(() =>
    this.params()?.get('id') ? 'edit' : 'create'
  );
  protected readonly turfId = computed(() => Number(this.params()?.get('id') ?? 0));

  protected readonly form = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(150)]],
    description: ['', [Validators.maxLength(2000)]],
    location: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(255)]],
    city: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
    pricePerHour: [
      '',
      [Validators.required, Validators.pattern(PRICE_PATTERN), Validators.min(1), Validators.max(100000)]
    ],
    facilities: [''],
    isActive: [true],
    openTime: ['06:00', [Validators.required, Validators.pattern(TIME_PATTERN)]],
    closeTime: ['22:00', [Validators.required, Validators.pattern(TIME_PATTERN)]],
    slotDurationMinutes: [60, [Validators.required]],
    latitude: ['', [Validators.min(-90), Validators.max(90)]],
    longitude: ['', [Validators.min(-180), Validators.max(180)]]
  });

  protected readonly loading = signal(false);
  protected readonly loadError = signal<string | null>(null);
  protected readonly submitting = signal(false);
  protected readonly formErrors = signal<string[]>([]);
  protected readonly savedTurf = signal<TurfDetail | null>(null);

  // Image management (edit mode only).
  protected readonly images = signal<TurfImage[]>([]);
  protected readonly uploadImageName = signal<string | null>(null);
  protected readonly deletingImageId = signal<number | null>(null);
  protected readonly imageError = signal<string | null>(null);

  protected readonly heading = computed(() =>
    this.mode() === 'create' ? 'Add turf' : 'Edit turf'
  );

  protected readonly slotDurations = SLOT_DURATIONS;

  private readonly loadRef = effect(() => {
    if (this.mode() !== 'edit') {
      return;
    }
    const id = this.turfId();
    if (!Number.isInteger(id) || id <= 0) {
      untracked(() => this.loadError.set('Invalid turf id.'));
      return;
    }
    untracked(async () => {
      this.loading.set(true);
      this.loadError.set(null);
      try {
        const turf = await firstValueFrom(this.adminTurfService.getById(id));
        this.savedTurf.set(turf);
        this.images.set(turf.images);
        this.form.setValue({
          name: turf.name,
          description: turf.description ?? '',
          location: turf.location,
          city: turf.city,
          pricePerHour: String(turf.pricePerHour),
          facilities: turf.facilities.join(', '),
          isActive: turf.isActive,
          openTime: turf.openTime,
          closeTime: turf.closeTime,
          slotDurationMinutes: turf.slotDurationMinutes,
          latitude: turf.latitude === null ? '' : String(turf.latitude),
          longitude: turf.longitude === null ? '' : String(turf.longitude)
        });
      } catch (error: unknown) {
        this.loadError.set(extractApiErrorMessage(error, 'Turf not found.'));
      } finally {
        this.loading.set(false);
      }
    });
  });

  protected nameError(): string | undefined {
    const control = this.form.controls.name;
    if (!control.touched || !control.errors) {
      return undefined;
    }
    if (control.errors['required']) {
      return 'Name is required.';
    }
    if (control.errors['minlength']) {
      return 'Name must be at least 2 characters.';
    }
    return 'Name must be at most 150 characters.';
  }

  protected locationError(): string | undefined {
    const control = this.form.controls.location;
    if (!control.touched || !control.errors) {
      return undefined;
    }
    if (control.errors['required']) {
      return 'Location is required.';
    }
    return 'Location must be between 2 and 255 characters.';
  }

  protected cityError(): string | undefined {
    const control = this.form.controls.city;
    if (!control.touched || !control.errors) {
      return undefined;
    }
    if (control.errors['required']) {
      return 'City is required.';
    }
    return 'City must be between 2 and 100 characters.';
  }

  protected priceError(): string | undefined {
    const control = this.form.controls.pricePerHour;
    if (!control.touched || !control.errors) {
      return undefined;
    }
    if (control.errors['required']) {
      return 'Price per hour is required.';
    }
    if (control.errors['pattern']) {
      return 'Enter a number (e.g. 800 or 850.50).';
    }
    return 'Price must be between 1 and 100000.';
  }

  protected timeError(controlName: 'openTime' | 'closeTime'): string | undefined {
    const control = this.form.controls[controlName];
    if (!control.touched || !control.errors) {
      return undefined;
    }
    if (control.errors['required']) {
      return 'This time is required.';
    }
    return 'Use 24-hour HH:MM format (e.g. 06:00).';
  }

  protected latitudeError(): string | undefined {
    return this.coordinateError('latitude', -90, 90, 'Latitude');
  }

  protected longitudeError(): string | undefined {
    return this.coordinateError('longitude', -180, 180, 'Longitude');
  }

  private coordinateError(
    name: 'latitude' | 'longitude',
    min: number,
    max: number,
    label: string
  ): string | undefined {
    const control = this.form.controls[name];
    if (!control.touched || !control.errors) {
      return undefined;
    }
    if (control.errors['min']) {
      return `${label} must be at least ${min}.`;
    }
    if (control.errors['max']) {
      return `${label} must be at most ${max}.`;
    }
    return 'Enter a decimal number (e.g. 17.4401).';
  }

  protected hoursInvalid(): boolean {
    const { openTime, closeTime } = this.form.getRawValue();
    return TIME_PATTERN.test(openTime) && TIME_PATTERN.test(closeTime) && openTime >= closeTime;
  }

  /** Map coordinates are optional but must be given as a pair. */
  protected coordinatesInvalid(): boolean {
    const { latitude, longitude } = this.form.getRawValue();
    return (latitude.trim() === '') !== (longitude.trim() === '');
  }

  protected async onSubmit(): Promise<void> {
    this.formErrors.set([]);
    if (this.form.invalid || this.hoursInvalid() || this.coordinatesInvalid()) {
      this.form.markAllAsTouched();
      const errors: string[] = [];
      if (this.hoursInvalid()) {
        errors.push('Open time must be earlier than close time.');
      }
      if (this.coordinatesInvalid()) {
        errors.push('Provide both latitude and longitude (or leave both empty).');
      }
      if (errors.length > 0) {
        this.formErrors.set(errors);
      }
      return;
    }

    const value = this.form.getRawValue();
    const payload: TurfFormPayload = {
      name: value.name.trim(),
      description: value.description.trim() || null,
      location: value.location.trim(),
      city: value.city.trim(),
      pricePerHour: Number(value.pricePerHour),
      facilities: value.facilities
        .split(',')
        .map((facility) => facility.trim())
        .filter((facility) => facility.length > 0),
      isActive: value.isActive,
      openTime: value.openTime,
      closeTime: value.closeTime,
      slotDurationMinutes: Number(value.slotDurationMinutes),
      latitude: value.latitude.trim() === '' ? null : Number(value.latitude),
      longitude: value.longitude.trim() === '' ? null : Number(value.longitude)
    };

    this.submitting.set(true);
    try {
      if (this.mode() === 'create') {
        await firstValueFrom(this.adminTurfService.create(payload));
      } else {
        await firstValueFrom(this.adminTurfService.update(this.turfId(), payload));
      }
      void this.router.navigate(['/admin/turfs']);
    } catch (error: unknown) {
      this.formErrors.set([extractApiErrorMessage(error)]);
    } finally {
      this.submitting.set(false);
    }
  }

  /** Upload happens immediately on file selection; type/size rules are
   * enforced by the backend (JPEG/PNG/WebP, max 5 MB). */
  protected async onImageSelected(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) {
      return;
    }

    const turf = this.savedTurf();
    if (!turf) {
      return;
    }

    this.imageError.set(null);
    this.uploadImageName.set(file.name);
    try {
      const image = await firstValueFrom(this.adminTurfService.uploadImage(turf.id, file));
      this.images.update((list) => [...list, image]);
    } catch (error: unknown) {
      this.imageError.set(extractApiErrorMessage(error));
    } finally {
      this.uploadImageName.set(null);
    }
  }

  protected async deleteImage(image: TurfImage): Promise<void> {
    const turf = this.savedTurf();
    if (!turf) {
      return;
    }
    this.imageError.set(null);
    this.deletingImageId.set(image.id);
    try {
      await firstValueFrom(this.adminTurfService.deleteImage(turf.id, image.id));
      this.images.update((list) => list.filter((item) => item.id !== image.id));
    } catch (error: unknown) {
      this.imageError.set(extractApiErrorMessage(error));
    } finally {
      this.deletingImageId.set(null);
    }
  }
}
