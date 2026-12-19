/** Create-account page. */ 
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { AbstractControl, NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { extractApiErrorMessage } from '../../../shared/utils/api.utils';
import { Card } from '../../../shared/components/card/card';
import { FormField } from '../../../shared/components/form-field/form-field';
import { Button } from '../../../shared/components/button/button';

function passwordMatch(control: AbstractControl): { passwordMismatch: true } | null {
  const password = control.get('password')?.value as string | undefined;
  const confirmPassword = control.get('confirmPassword')?.value as string | undefined;
  if (!confirmPassword) {
    return null;
  }
  return password === confirmPassword ? null : { passwordMismatch: true };
}

@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule, RouterLink, Card, FormField, Button],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './register.html'
})
export class Register {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly form = this.fb.group(
    {
      name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [
        Validators.required,
        Validators.minLength(8),
        Validators.maxLength(72),
        Validators.pattern(/^(?=.*[A-Za-z])(?=.*\d).+$/)
      ]],
      confirmPassword: ['', [Validators.required]]
    },
    { validators: [passwordMatch] }
  );

  protected readonly submitting = signal(false);
  protected readonly errorMessage = signal<string | null>(null);

  protected nameError(): string | undefined {
    const control = this.form.controls.name;
    if (!control.touched || !control.errors) {
      return undefined;
    }
    if (control.errors['required']) {
      return 'Name is required.';
    }
    return 'Name must be between 2 and 100 characters.';
  }

  protected emailError(): string | undefined {
    const control = this.form.controls.email;
    if (!control.touched || !control.errors) {
      return undefined;
    }
    if (control.errors['required']) {
      return 'Email is required.';
    }
    return 'Enter a valid email address.';
  }

  protected passwordError(): string | undefined {
    const control = this.form.controls.password;
    if (!control.touched || !control.errors) {
      return undefined;
    }
    if (control.errors['required']) {
      return 'Password is required.';
    }
    if (control.errors['minlength'] || control.errors['maxlength']) {
      return 'Password must be between 8 and 72 characters.';
    }
    return 'Password must contain at least one letter and one number.';
  }

  protected confirmPasswordError(): string | undefined {
    const control = this.form.controls.confirmPassword;
    if (!control.touched) {
      return undefined;
    }
    if (control.errors?.['required']) {
      return 'Please confirm your password.';
    }
    if (this.form.errors?.['passwordMismatch']) {
      return 'Passwords do not match.';
    }
    return undefined;
  }

  protected onSubmit(): void {
    this.errorMessage.set(null);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { name, email, password } = this.form.getRawValue();
    this.submitting.set(true);
    this.auth.register({ name, email, password }).subscribe({
      next: () => {
        void this.router.navigate(['/']);
      },
      error: (error: unknown) => {
        this.errorMessage.set(extractApiErrorMessage(error));
        this.submitting.set(false);
      }
    });
  }
}
