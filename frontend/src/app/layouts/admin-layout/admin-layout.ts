/** Admin shell: sidebar navigation + content area; only reachable by admins (route guard). */ 
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { Sidebar } from '../../shared/components/sidebar/sidebar';

/** Admin layout: sidebar navigation, top bar and routed content. */
@Component({
  selector: 'app-admin-layout',
  imports: [RouterOutlet, Sidebar],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './admin-layout.html'
})
export class AdminLayout {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly menuOpen = signal(false);
  protected readonly user = this.auth.currentUser;

  protected logout(): void {
    this.auth.logout();
    void this.router.navigate(['/']);
  }
}
