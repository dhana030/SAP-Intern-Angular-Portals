import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-portal-selection',
   standalone: true,
  imports: [CommonModule],
  templateUrl: './portal-selection.component.html',
  styleUrls : ['./portal-selection.component.css']
})
export class PortalSelectionComponent {

  constructor(private router: Router) {}

  goToCustomerLogin() {
    this.router.navigate(['/customer/login']);
  }
  goToVendorLogin() {
    this.router.navigate(['/vendor/login']);
  }
  goToEmployeeLogin() {
    alert('Employee login not implemented yet!');
  }

}
