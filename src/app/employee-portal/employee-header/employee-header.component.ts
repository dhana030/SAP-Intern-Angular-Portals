import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-employee-header',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './employee-header.component.html',
  styleUrl: './employee-header.component.css'
})
export class EmployeeHeaderComponent {
  sidebarOpen = true;
  activeRoute = 'dashboard';
  employeeId: string = '';

  constructor(private router: Router) {
    // Get employee ID from localStorage
    const storedId = localStorage.getItem('employeeId');
    if (storedId) {
      this.employeeId = storedId;
    }

    // Track active route
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((event: any) => {
      const url = event.url;
      if (url.includes('dashboard')) this.activeRoute = 'dashboard';
      else if (url.includes('profile')) this.activeRoute = 'profile';
      else if (url.includes('leave')) this.activeRoute = 'leave';
      else if (url.includes('pay')) this.activeRoute = 'pay';
    });
  }

  toggleSidebar(): void {
    this.sidebarOpen = !this.sidebarOpen;
  }

  logout(): void {
    localStorage.removeItem('employeeId');
    this.router.navigate(['/portal-selection']);
  }

  isActive(route: string): boolean {
    return this.activeRoute === route;
  }
}
