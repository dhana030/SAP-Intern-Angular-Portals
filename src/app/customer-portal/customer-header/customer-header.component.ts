import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-customer-header',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './customer-header.component.html',
  styleUrl: './customer-header.component.css'
})
export class CustomerHeaderComponent implements OnInit {
  selectedNavItem = 'dashboard';

  constructor(private router: Router) {}

  ngOnInit() {
    // Set active nav item based on current route
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((event: NavigationEnd) => {
      const url = event.url;
      if (url.includes('customer-dashboard')) {
        this.selectedNavItem = 'dashboard';
      } else if (url.includes('customer-profile')) {
        this.selectedNavItem = 'profile';
      } else if (url.includes('customer-inquiry')) {
        this.selectedNavItem = 'inquiry';
      } else if (url.includes('customer-delivery')) {
        this.selectedNavItem = 'delivery';
      } else if (url.includes('customer-sales')) {
        this.selectedNavItem = 'sales';
      } else if (url.includes('customer-finance')) {
        this.selectedNavItem = 'finance';
      }
    });
  }

  setActiveNavItem(item: string) {
    this.selectedNavItem = item;
  }

  logout() {
    // Navigate back to login page
    this.router.navigate(['/portal-selection']);
  }
}
