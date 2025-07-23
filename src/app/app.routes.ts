import { Routes } from '@angular/router';
import { PortalSelectionComponent } from './shared/portal-selection/portal-selection.component';
import {CustomerLoginComponent} from './customer-portal/customer-login/customer-login.component';
import {LoginComponent} from './shared/login/login.component';
import { CustomerNavbarComponent } from './customer-portal/customer-navbar/customer-navbar.component';
import {VendorLoginComponent} from './vendor-portal/vendor-login/vendor-login.component';
import {VendorDashboardComponent} from './vendor-portal/vendor-dashboard/vendor-dashboard.component';
import {VendorProfileComponent} from './vendor-portal/vendor-profile/vendor-profile.component';
import { VendorRfqComponent } from './vendor-portal/vendor-rfq/vendor-rfq.component';
import { VendorPurchaseComponent } from './vendor-portal/vendor-purchase/vendor-purchase.component';
import { VendorHeaderComponent } from './vendor-portal/vendor-header/vendor-header.component';
import { VendorGoodsComponent } from './vendor-portal/vendor-goods/vendor-goods.component';
import { VendorFinanceComponent } from './vendor-portal/vendor-finance/vendor-finance.component';

export const routes: Routes = [

    { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'portal-selection', component: PortalSelectionComponent },
  { path: 'customer/login', component: CustomerLoginComponent },
   {
    path: 'customer',
    component: CustomerNavbarComponent,  // Wrapper with navbar & sidebar
    
    children: [
      { 
        path: 'dashboard', 
        loadComponent: () =>
          import('./customer-portal/dashboard/dashboard.component')
            .then(m => m.DashboardComponent) 
      },
      { 
        path: 'profile',
        loadComponent: () =>
          import('./customer-portal/profile/profile.component')
            .then(m => m.ProfileComponent)
      },
      { 
        path: 'sales-data',
        loadComponent: () =>
          import('./customer-portal/sales-data/sales-data.component')
            .then(m => m.SalesDataComponent)
      },
      { 
        path: 'financial-sheet',
        loadComponent: () =>
          import('./customer-portal/financial-sheet/financial-sheet.component')
            .then(m => m.FinancialSheetComponent)
      },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
    ]
  },
 { path: 'vendor/login', component: VendorLoginComponent },
  {
    path: 'vendor',
    component: VendorHeaderComponent, // Wrapper with navbar & sidebar
    children: [
      {
        path: 'vendor-dashboard',
        loadComponent: () =>
          import('./vendor-portal/vendor-dashboard/vendor-dashboard.component')
            .then(m => m.VendorDashboardComponent)
      },
      {
        path: 'vendor-profile',
        loadComponent: () =>
          import('./vendor-portal/vendor-profile/vendor-profile.component')
            .then(m => m.VendorProfileComponent)
      },
      {
        path: 'vendor-purchase',
        loadComponent: () =>
          import('./vendor-portal/vendor-purchase/vendor-purchase.component')
            .then(m => m.VendorPurchaseComponent)
      },
      {
        path: 'vendor-rfq',
        loadComponent: () =>
          import('./vendor-portal/vendor-rfq/vendor-rfq.component')
            .then(m => m.VendorRfqComponent)
      },
      {
        path: 'vendor-goods-receipt',
        loadComponent: () =>
          import('./vendor-portal/vendor-goods/vendor-goods.component')
            .then(m => m.VendorGoodsComponent)
      },
      {
        path: 'vendor-financial-sheet',
        loadComponent: () =>
          import('./vendor-portal/vendor-finance/vendor-finance.component')
            .then(m => m.VendorFinanceComponent)
      },
      { path: '', redirectTo: 'vendor-dashboard', pathMatch: 'full' }
    ]
  },


  // ✅ Wildcard fallback
  { path: '**', redirectTo: 'login' }
  


];
