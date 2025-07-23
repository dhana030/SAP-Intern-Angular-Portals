import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule , ReactiveFormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { AuthService } from '../../auth.service'; // Import AuthService


@Component({
  selector: 'app-vendor-login',
  standalone : true,
  imports: [CommonModule,FormsModule , ReactiveFormsModule],
  templateUrl: './vendor-login.component.html',
  styleUrl: './vendor-login.component.css'
})
export class VendorLoginComponent {
  lifnr = '';
  password = '';
  rememberMe = false; 
  errorMessage = '';
  showPassword = false;

  constructor(
    private http: HttpClient,
    private router: Router,
    private authService: AuthService // ✅ Inject AuthService
  ) {}

  login() {
    this.errorMessage = '';

    if (!this.lifnr || !this.password) {
      this.errorMessage = 'Please enter Vendor ID and Password';
      return;
    }

    const payload = {
      lifnr: this.lifnr,
      password: this.password.trim()
    };

    this.http.post<any>('http://localhost:3000/api/vendor-login', payload).subscribe({
      next: (res) => {
        if (res.status === 'success') {
          // ✅ Store in AuthService
  
          localStorage.setItem('VendorId', this.lifnr);

          this.router.navigate(['vendor/vendor-dashboard']);
        } else {
          this.errorMessage = res.message || 'Invalid credentials';
        }
      },
      error: (err) => {
        this.errorMessage = err.error?.message || 'Server error during login';
      }
    });
  }

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }


}
