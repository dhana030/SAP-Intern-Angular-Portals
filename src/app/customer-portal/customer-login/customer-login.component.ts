import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-customer-login',
  standalone : true ,
  imports: [CommonModule , FormsModule],
  templateUrl: './customer-login.component.html',
  styleUrl: './customer-login.component.css'
})
export class CustomerLoginComponent {

  username = '';
  password = '';

  constructor(private router: Router) {}

  login() {
    // For now, just navigate to dashboard directly
    this.router.navigate(['/customer/dashboard']);
  }

}
