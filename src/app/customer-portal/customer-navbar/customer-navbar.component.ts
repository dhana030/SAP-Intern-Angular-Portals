import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-customer-navbar',
  standalone : true ,
  imports: [CommonModule , RouterModule],
  templateUrl: './customer-navbar.component.html',
  styleUrls : ['./customer-navbar.component.css']
})
export class CustomerNavbarComponent {
  sidebarOpen = false;

  toggleSidebar(): void {
    this.sidebarOpen = !this.sidebarOpen;
  }

  closeSidebar(): void {
    this.sidebarOpen = false;
  }

  logout(): void {
    console.log('Logout clicked');
  }

}
