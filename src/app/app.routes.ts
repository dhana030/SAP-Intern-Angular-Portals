import { Routes } from '@angular/router';
import { PortalSelectionComponent } from './shared/portal-selection/portal-selection.component';
import {CustomerLoginComponent} from './customer-portal/customer-login/customer-login.component';
import {LoginComponent} from './shared/login/login.component';
import {VendorLoginComponent} from './vendor-portal/vendor-login/vendor-login.component';
import {VendorDashboardComponent} from './vendor-portal/vendor-dashboard/vendor-dashboard.component';
import {VendorProfileComponent} from './vendor-portal/vendor-profile/vendor-profile.component';
import { VendorRfqComponent } from './vendor-portal/vendor-rfq/vendor-rfq.component';
import { VendorPurchaseComponent } from './vendor-portal/vendor-purchase/vendor-purchase.component';
import { VendorHeaderComponent } from './vendor-portal/vendor-header/vendor-header.component';
import { VendorGoodsComponent } from './vendor-portal/vendor-goods/vendor-goods.component';
import { VendorFinanceComponent } from './vendor-portal/vendor-finance/vendor-finance.component';

import { CustomerDashboardComponent } from './customer-portal/customer-dashboard/customer-dashboard.component';
import { CustomerHeaderComponent } from './customer-portal/customer-header/customer-header.component';
import { CustomerAgingComponent } from './customer-portal/customer-finance/customer-aging/customer-aging.component';
import { CustomerMemoComponent } from './customer-portal/customer-finance/customer-memo/customer-memo.component';
import { CustomerInvoiceComponent } from './customer-portal/customer-finance/customer-invoice/customer-invoice.component';
import { CustomerOverallsalesComponent } from './customer-portal/customer-finance/customer-overallsales/customer-overallsales.component';
import { EmployeeLoginComponent } from './employee-portal/employee-login/employee-login.component';
import { EmployeeHeaderComponent } from './employee-portal/employee-header/employee-header.component';
import { EmployeeDashboardComponent } from './employee-portal/employee-dashboard/employee-dashboard.component';
import { EmployeeProfileComponent } from './employee-portal/employee-profile/employee-profile.component';
import { EmployeeLeaveComponent } from './employee-portal/employee-leave/employee-leave.component';
import { EmployeePayComponent } from './employee-portal/employee-pay/employee-pay.component';

export const routes: Routes = [

    { path: '', redirectTo: 'portal-selection', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'portal-selection', component: PortalSelectionComponent },
  { path: 'customer/login', component: CustomerLoginComponent },
  {
    path: 'customer',
    component: CustomerHeaderComponent, // Wrapper with navbar & sidebar
    children: [
      {
        path: 'customer-dashboard',
        loadComponent: () =>
          import('./customer-portal/customer-dashboard/customer-dashboard.component')
            .then(m => m.CustomerDashboardComponent)
      },
      {
        path: 'customer-profile',
        loadComponent: () =>
          import('./customer-portal/customer-profile/customer-profile/customer-profile.component')
            .then(m => m.CustomerProfileComponent)
      },
      {
        path: 'customer-inquiry',
        loadComponent: () =>
          import('./customer-portal/customer-inquiry/customer-inquiry/customer-inquiry.component')
            .then(m => m.CustomerInquiryComponent)
      },
      {
        path: 'customer-delivery',
        loadComponent: () =>
          import('./customer-portal/customer-delivery/customer-delivery/customer-delivery.component')
            .then(m => m.CustomerDeliveryComponent)
      },
      {
        path: 'customer-sales',
        loadComponent: () =>
          import('./customer-portal/customer-sales/customer-sales/customer-sales.component')
            .then(m => m.CustomerSalesComponent)
      },
      {
        path: 'customer-finance',
        loadComponent: () =>
          import('./customer-portal/customer-finance/customer-finance.component')
            .then(m => m.CustomerFinanceComponent),
        children: [
          { path: 'aging', component: CustomerAgingComponent },
          { path: 'memo', component: CustomerMemoComponent },
          { path: 'invoice', component: CustomerInvoiceComponent },
          { path: 'overall-sales', component: CustomerOverallsalesComponent },
          { path: '', redirectTo: 'aging', pathMatch: 'full' } // default
        ]
      },
      { path: '', redirectTo: 'customer-dashboard', pathMatch: 'full' }
    ]
  },
  
  //  {
  //   path: 'customer',
  //   component: CustomerNavbarComponent,  // Wrapper with navbar & sidebar
    
  //   children: [
  //     { 
  //       path: 'dashboard', 
  //       loadComponent: () =>
  //         import('./customer-portal/dashboard/dashboard.component')
  //           .then(m => m.DashboardComponent) 
  //     },
  //     { 
  //       path: 'profile',
  //       loadComponent: () =>
  //         import('./customer-portal/profile/profile.component')
  //           .then(m => m.ProfileComponent)
  //     },
  //     { 
  //       path: 'sales-data',
  //       loadComponent: () =>
  //         import('./customer-portal/sales-data/sales-data.component')
  //           .then(m => m.SalesDataComponent)
  //     },
  //     { 
  //       path: 'financial-sheet',
  //       loadComponent: () =>
  //         import('./customer-portal/financial-sheet/financial-sheet.component')
  //           .then(m => m.FinancialSheetComponent)
  //     },
  //     { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
  //   ]
  // },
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

  // Employee Portal Routes
  { path: 'employee/login', component: EmployeeLoginComponent },
  {
    path: 'employee',
    component: EmployeeHeaderComponent, // Wrapper with navbar & sidebar
    children: [
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./employee-portal/employee-dashboard/employee-dashboard.component')
            .then(m => m.EmployeeDashboardComponent)
      },
      {
        path: 'profile',
        loadComponent: () =>
          import('./employee-portal/employee-profile/employee-profile.component')
            .then(m => m.EmployeeProfileComponent)
      },
      {
        path: 'leave',
        loadComponent: () =>
          import('./employee-portal/employee-leave/employee-leave.component')
            .then(m => m.EmployeeLeaveComponent)
      },
      {
        path: 'pay',
        loadComponent: () =>
          import('./employee-portal/employee-pay/employee-pay.component')
            .then(m => m.EmployeePayComponent)
      },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
    ]
  },

  // ✅ Wildcard fallback
  { path: '**', redirectTo: 'login' }
  


];
