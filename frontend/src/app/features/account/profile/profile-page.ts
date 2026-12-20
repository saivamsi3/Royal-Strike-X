/** Profile: change name/phone and password. */ 
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { extractApiErrorMessage } from '../../../shared/utils/api.utils';
import { Card } from '../../../shared/components/card/card';
import { FormField } from '../../../shared/components/form-field/form-field';
import { Button } from '../../../shared/components/button/button';

/** Profile settings: update name/phone, change password (Phase 10). */
@Component({
  selector: 'app-profile-page',
  imports: [ReactiveFormsModule, RouterLink, Card, FormField, Button],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './profile-page.html'
})
export class ProfilePage {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly auth = inject(AuthService);

  protected readonly user = this.auth.currentUser;

  protected readonly profileForm = this.fb.group({
    name: [this.user()?.name ?? '', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
    phone: [this.user()?.phone ?? '', [Validators.pattern(/^[+]?[\d\s-]{7,15}$/)]]
  });

  protected readonly passwordForm = this.fb.group({
    currentPassword: ['', [Validators.required]],
    newPassword: [
      '',
      [
        Validators.required,
        Validators.minLength(8),
        Validators.maxLength(72),
        Validators.pattern(/^(?=.*[A-Za-z])(?=.*\d).+$/)
      ]
    ],
    confirmPassword: ['', [Validators.required]]
  });

  protected readonly savingProfile = signal(false);
  protected readonly profileMessage = signal<string | null>(null);
  protected readonly profileError = signal<string | null>(null);

  protected readonly changingPassword = signal(false);
  protected readonly passwordMessage = signal<string | null>(null);
  protected readonly passwordError = signal<string | null>(null);

  protected profileErrorFor(name: 'name' | 'phone'): string | undefined {
    const control = this.profileForm.controls[name];
    if (!control.touched || !control.errors) {
      return undefined;
    }
    if (control.errors['required']) {
      return 'Name is required.';
    }
    if (control.errors['minlength']) {
      return 'Name must be at least 2 characters.';
    }
    if (control.errors['maxlength']) {
      return 'Name must be at most 100 characters.';
    }
    return 'Enter a valid phone number (7-15 digits).';
  }

  protected async saveProfile(): Promise<void> {
    this.profileMessage.set(null);
    this.profileError.set(null);
    if (this.profileForm.invalid) {
      this.profileForm.markAllAsTouched();
      return;
    }
    this.savingProfile.set(true);
    try {
      const { name, phone } = this.profileForm.getRawValue();
      await new Promise<void>((resolve, reject) =>
        this.auth
          .updateProfile({ name, phone: phone.trim() === '' ? undefined : phone.trim() })
          .subscribe({ next: () => resolve(), error: reject })
      );
      this.profileMessage.set('Profile updated successfully.');
    } catch (error: unknown) {
      this.profileError.set(extractApiErrorMessage(error));
    } finally {
      this.savingProfile.set(false);
    }
  }

  protected passwordErrorFor(name: 'currentPassword' | 'newPassword' | 'confirmPassword'): string | undefined {
    const control = this.passwordForm.controls[name];
    if (!control.touched || !control.errors) {
      return undefined;
    }
    if (control.errors['required']) {
      return 'This field is required.';
    }
    if (control.errors['minlength']) {
      return 'Must be at least 8 characters.';
    }
    if (control.errors['maxlength']) {
      return 'Must be at most 72 characters.';
    }
    if (control.errors['pattern']) {
      return 'Must contain at least one letter and one number.';
    }
    return undefined;
  }

  protected confirmPasswordError(): string | undefined {
    const control = this.passwordForm.controls.confirmPassword;
    if (!control.touched || control.value === '') {
      return undefined;
    }
    if (control.value !== this.passwordForm.controls.newPassword.value) {
      return 'Passwords do not match.';
    }
    return undefined;
  }

  protected async changePassword(): Promise<void> {
    this.passwordMessage.set(null);
    this.passwordError.set(null);
    if (this.passwordForm.invalid || this.confirmPasswordError() !== undefined) {
      this.passwordForm.markAllAsTouched();
      return;
    }
    const { currentPassword, newPassword, confirmPassword } = this.passwordForm.getRawValue();
    if (newPassword !== confirmPassword) {
      this.passwordError.set('Passwords do not match.');
      return;
    }
    this.changingPassword.set(true);
    try {
      await new Promise<void>((resolve, reject) =>
        this.auth.changePassword({ currentPassword, newPassword }).subscribe({
          next: () => resolve(),
          error: reject
        })
      );
      this.passwordMessage.set('Password changed successfully.');
      this.passwordForm.reset();
    } catch (error: unknown) {
      this.passwordError.set(extractApiErrorMessage(error));
    } finally {
      this.changingPassword.set(false);
    }
  }
}
