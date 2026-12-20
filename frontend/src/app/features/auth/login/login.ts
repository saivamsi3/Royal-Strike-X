/** Login page; returns you to the page you came from. */ 
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { ReactiveFormsModule, NonNullableFormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { extractApiErrorMessage } from '../../../shared/utils/api.utils';
import { Card } from '../../../shared/components/card/card';
import { FormField } from '../../../shared/components/form-field/form-field';
import { Button } from '../../../shared/components/button/button';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink, Card, FormField, Button],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './login.html'
})
export class Login {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  protected readonly form = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]]
  });

  protected readonly submitting = signal(false);
  protected readonly errorMessage = signal<string | null>(null);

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
    return 'Password is required.';
  }

  protected onSubmit(): void {
    this.errorMessage.set(null);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitting.set(true);
    this.auth.login(this.form.getRawValue()).subscribe({
      next: (user) => {
        // Return to the guarded page (e.g. booking flow) when present.
        const raw = this.route.snapshot.queryParamMap.get('returnUrl');
        const target =
          raw && raw.startsWith('/') ? raw : user.role === 'admin' ? '/admin' : '/';
        void this.router.navigateByUrl(target);
      },
      error: (error: unknown) => {
        this.errorMessage.set(extractApiErrorMessage(error));
        this.submitting.set(false);
      }
    });
  }
}
