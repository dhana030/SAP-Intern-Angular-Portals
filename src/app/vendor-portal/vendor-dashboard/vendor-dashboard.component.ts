import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common'; 


@Component({
  selector: 'app-vendor-dashboard',
  standalone : true,
  imports: [CommonModule ],
  templateUrl: './vendor-dashboard.component.html',
  styleUrl: './vendor-dashboard.component.css'
})
export class VendorDashboardComponent {

  tiles = [
    {
      title: 'PROFILE',
      icon: 'fas fa-user',
      route: '/vendor/vendor-profile',
      description: 'View and manage your vendor profile information'
    },
    {
      title: 'RFQ',
      icon: 'fas fa-file-alt',
      route: '/vendor/vendor-rfq',
      description: 'Request for Quotation management'
    },
    {
      title: 'PURCHASE ORDER',
      icon: 'fas fa-shopping-cart',
      route: '/vendor/vendor-purchase',
      description: 'View and manage purchase orders'
    },
    {
      title: 'GOODS RECEIPT',
      icon: 'fas fa-truck',
      route: '/goods-receipt',
      description: 'Track goods receipt and deliveries'
    },
    {
      title: 'FINANCE SHEET',
      icon: 'fas fa-chart-line',
      route: '/finance',
      description: 'Financial reports and analytics'
    }
  ];

  constructor(private router: Router) {}

  navigateTo(route: string) {
    this.router.navigate([route]);
  }

}
