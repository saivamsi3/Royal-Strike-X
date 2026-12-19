/** Every page route in one place: titles, lazy-loaded feature areas, guards (login required / admin only), layouts. */ 
import { Routes } from '@angular/router';
import { authGuard, adminGuard, guestGuard } from './core/guards/auth.guard';

/**
 * Route map. Layouts and pages are lazy-loaded so each feature ships its own
 * chunk. The admin area is protected by guards (real JWT checks in Phase 4;
 * guards still enforce the client-side rule set now).
 */
export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./layouts/main-layout/main-layout').then((m) => m.MainLayout),
    children: [
      {
        path: '',
        pathMatch: 'full',
        loadComponent: () => import('./features/home/home').then((m) => m.Home),
        title: 'ROYAL STRIKE-X — Book Your Turf. Play Your Game.'
      },
      {
        path: 'turfs',
        loadComponent: () =>
          import('./features/turf/turf-list/turf-list').then((m) => m.TurfList),
        title: 'Browse turfs — ROYAL STRIKE-X'
      },
      {
        path: 'turfs/:id',
        loadComponent: () =>
          import('./features/turf/turf-detail/turf-detail').then((m) => m.TurfDetailPage),
        title: 'Turf details — ROYAL STRIKE-X'
      },
      {
        path: 'store',
        loadComponent: () =>
          import('./features/store/store-home/store-home').then((m) => m.StoreHome),
        title: 'Cricket equipment store — ROYAL STRIKE-X'
      },
      {
        path: 'store/category/:category',
        loadComponent: () =>
          import('./features/store/category-brands/category-brands').then((m) => m.CategoryBrands),
        title: 'Select Brand — ROYAL STRIKE-X Store'
      },
      {
        path: 'store/category/:category/:brand',
        loadComponent: () =>
          import('./features/store/product-list/product-list').then((m) => m.ProductList),
        title: 'Shop Cricket Gear — ROYAL STRIKE-X'
      },
      {
        path: 'store/products',
        loadComponent: () =>
          import('./features/store/product-list/product-list').then((m) => m.ProductList),
        title: 'Shop cricket gear — ROYAL STRIKE-X'
      },
      {
        path: 'store/products/:slug',
        loadComponent: () =>
          import('./features/store/product-detail/product-detail').then((m) => m.ProductDetailPage),
        title: 'Product details — ROYAL STRIKE-X'
      },
      {
        path: 'account/bookings',
        canActivate: [authGuard],
        loadComponent: () =>
          import('./features/account/my-bookings/my-bookings').then((m) => m.MyBookingsPage),
        title: 'My bookings — ROYAL STRIKE-X'
      },
      {
        path: 'account',
        canActivate: [authGuard],
        loadComponent: () =>
          import('./features/account/account-home/account-home').then((m) => m.AccountHome),
        title: 'My dashboard — ROYAL STRIKE-X'
      },
      {
        path: 'account/profile',
        canActivate: [authGuard],
        loadComponent: () =>
          import('./features/account/profile/profile-page').then((m) => m.ProfilePage),
        title: 'Profile settings — ROYAL STRIKE-X'
      },
      {
        path: 'cart',
        canActivate: [authGuard],
        loadComponent: () =>
          import('./features/cart/cart-page/cart-page').then((m) => m.CartPage),
        title: 'Your cart — ROYAL STRIKE-X'
      },
      {
        path: 'checkout',
        canActivate: [authGuard],
        loadComponent: () =>
          import('./features/checkout/checkout/checkout').then((m) => m.Checkout),
        title: 'Checkout — ROYAL STRIKE-X'
      },
      {
        path: 'account/orders',
        canActivate: [authGuard],
        loadComponent: () =>
          import('./features/orders/order-list/order-list').then((m) => m.OrderList),
        title: 'My orders — ROYAL STRIKE-X'
      },
      {
        path: 'account/orders/:id',
        canActivate: [authGuard],
        loadComponent: () =>
          import('./features/orders/order-detail/order-detail').then((m) => m.OrderDetail),
        title: 'Order details — ROYAL STRIKE-X'
      },
      {
        path: 'invoice',
        loadComponent: () =>
          import('./features/orders/invoice-view/invoice-view').then((m) => m.InvoiceView),
        title: 'Invoice Preview — ROYAL STRIKE-X'
      },
      {
        path: 'account/orders/:id/invoice',
        canActivate: [authGuard],
        loadComponent: () =>
          import('./features/orders/invoice-view/invoice-view').then((m) => m.InvoiceView),
        title: 'Tax Invoice — ROYAL STRIKE-X'
      }
    ]
  },
  {
    path: 'auth',
    loadComponent: () =>
      import('./layouts/auth-layout/auth-layout').then((m) => m.AuthLayout),
    canActivate: [guestGuard],
    children: [
      {
        path: 'login',
        loadComponent: () => import('./features/auth/login/login').then((m) => m.Login),
        title: 'Sign in — ROYAL STRIKE-X'
      },
      {
        path: 'register',
        loadComponent: () => import('./features/auth/register/register').then((m) => m.Register),
        title: 'Create account — ROYAL STRIKE-X'
      }
    ]
  },
  {
    path: 'admin',
    loadComponent: () =>
      import('./layouts/admin-layout/admin-layout').then((m) => m.AdminLayout),
    canActivate: [authGuard, adminGuard],
    children: [
      {
        path: '',
        pathMatch: 'full',
        loadComponent: () =>
          import('./features/admin/admin-dashboard/admin-dashboard').then(
            (m) => m.AdminDashboardPage
          ),
        title: 'Admin — ROYAL STRIKE-X'
      },
      {
        path: 'turfs',
        loadComponent: () =>
          import('./features/admin/turfs/admin-turfs/admin-turfs').then(
            (m) => m.AdminTurfs
          ),
        title: 'Admin turfs — ROYAL STRIKE-X'
      },
      {
        path: 'turfs/new',
        loadComponent: () =>
          import('./features/admin/turfs/admin-turf-form/admin-turf-form').then(
            (m) => m.AdminTurfForm
          ),
        title: 'Add turf — ROYAL STRIKE-X'
      },
      {
        path: 'turfs/:id/edit',
        loadComponent: () =>
          import('./features/admin/turfs/admin-turf-form/admin-turf-form').then(
            (m) => m.AdminTurfForm
          ),
        title: 'Edit turf — ROYAL STRIKE-X'
      },
      {
        path: 'turfs/:id/slots',
        loadComponent: () =>
          import('./features/admin/turfs/admin-turf-slots/admin-turf-slots').then(
            (m) => m.AdminTurfSlots
          ),
        title: 'Manage slots — ROYAL STRIKE-X'
      },
      {
        path: 'products',
        loadComponent: () =>
          import('./features/admin/products/admin-products/admin-products').then(
            (m) => m.AdminProducts
          ),
        title: 'Admin products — ROYAL STRIKE-X'
      },
      {
        path: 'products/new',
        loadComponent: () =>
          import('./features/admin/products/admin-product-form/admin-product-form').then(
            (m) => m.AdminProductForm
          ),
        title: 'Add product — ROYAL STRIKE-X'
      },
      {
        path: 'products/:id/edit',
        loadComponent: () =>
          import('./features/admin/products/admin-product-form/admin-product-form').then(
            (m) => m.AdminProductForm
          ),
        title: 'Edit product — ROYAL STRIKE-X'
      },
      {
        path: 'orders',
        loadComponent: () =>
          import('./features/admin/orders/admin-orders/admin-orders').then((m) => m.AdminOrders),
        title: 'Admin orders — ROYAL STRIKE-X'
      },
      {
        path: 'bookings',
        loadComponent: () =>
          import('./features/admin/bookings/admin-bookings/admin-bookings').then(
            (m) => m.AdminBookings
          ),
        title: 'Admin bookings — ROYAL STRIKE-X'
      },
      {
        path: 'customers',
        loadComponent: () =>
          import('./features/admin/customers/admin-customers/admin-customers').then(
            (m) => m.AdminCustomers
          ),
        title: 'Admin customers — ROYAL STRIKE-X'
      },
      {
        path: 'coupons',
        loadComponent: () =>
          import('./features/admin/coupons/admin-coupons/admin-coupons').then(
            (m) => m.AdminCoupons
          ),
        title: 'Admin coupons — ROYAL STRIKE-X'
      },
      {
        path: 'reports',
        loadComponent: () =>
          import('./features/admin/reports/admin-reports/admin-reports').then(
            (m) => m.AdminReportsPage
          ),
        title: 'Admin reports — ROYAL STRIKE-X'
      }
    ]
  },
  {
    path: '**',
    loadComponent: () => import('./features/not-found/not-found').then((m) => m.NotFound),
    title: 'Page not found — ROYAL STRIKE-X'
  }
];
