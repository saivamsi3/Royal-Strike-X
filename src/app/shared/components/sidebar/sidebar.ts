/** Admin sidebar links (dashboard, turfs, products, orders, ...). */ 
import {
  ChangeDetectionStrategy,
  Component,
  booleanAttribute,
  computed,
  input
} from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { APP_NAME } from '../../../core/constants/app.constants';

interface SidebarItem {
  label: string;
  link: string;
}

/**
 * Admin sidebar navigation. Slides over the content on small screens
 * (controlled by the `open` input) and docks statically from `md` upward.
 */
@Component({
  selector: 'app-sidebar',
  imports: [RouterLink, RouterLinkActive],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  templateUrl: './sidebar.html'
})
export class Sidebar {
  readonly open = input(false, { transform: booleanAttribute });

  /** Routes are added here as admin features ship in later phases. */
  protected readonly items: SidebarItem[] = [
    { label: 'Dashboard', link: '/admin' },
    { label: 'Turfs', link: '/admin/turfs' },
    { label: 'Products', link: '/admin/products' },
    { label: 'Bookings', link: '/admin/bookings' },
    { label: 'Orders', link: '/admin/orders' },
    { label: 'Customers', link: '/admin/customers' },
    { label: 'Coupons', link: '/admin/coupons' },
    { label: 'Reports', link: '/admin/reports' }
  ];

  protected readonly appName = APP_NAME;

  protected readonly asideClass = computed(
    () =>
      'fixed inset-y-0 left-0 z-50 h-full w-64 shrink-0 transform overflow-y-auto bg-brand-950 ' +
      'transition-transform duration-200 md:static md:translate-x-0 ' +
      (this.open() ? 'translate-x-0' : '-translate-x-full')
  );
}
