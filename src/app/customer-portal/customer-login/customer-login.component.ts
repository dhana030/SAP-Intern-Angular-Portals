import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';

interface LoginResponse {
  success: boolean;
  message: string;
  kunnr?: string; // customerId returned from backend
}

@Component({
  selector: 'app-customer-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './customer-login.component.html',
  styleUrl: './customer-login.component.css'
})
export class CustomerLoginComponent {

  loginForm: FormGroup;
  loading = false;
  responseMessage = '';
  loginSuccess: boolean | null = null;
  showPassword = false;

  private apiUrl = 'http://localhost:4000/api/login'; // Adjust if different

  constructor(private fb: FormBuilder, private http: HttpClient, private router: Router) {
    this.loginForm = this.fb.group({
      customerId: ['', Validators.required],  // ✅ Use customerId instead of username
      password: ['', Validators.required],
    });
  }

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }

  onSubmit() {
    if (this.loginForm.invalid) return;

    const { customerId, password } = this.loginForm.value;
    this.loading = true;
    this.responseMessage = '';
    this.loginSuccess = null;

    this.http.post<LoginResponse>(this.apiUrl, { customerId, password }).subscribe({
      next: (res) => {
        this.loading = false;
        this.responseMessage = res.message;
        this.loginSuccess = res.success;

        console.log('Full login response:', res);

        if (res.success) {
          const storedCustomerId = res.kunnr || customerId;
          localStorage.setItem('customerId', storedCustomerId);
          console.log('Customer ID saved to localStorage:', storedCustomerId);
  
          // Navigate to customer dashboard
          this.router.navigate(['/customer/customer-dashboard']);
        } else {
          // Show invalid credentials
          this.responseMessage = res.message || 'Invalid credentials';
        }
      },
      error: (err) => {
        this.loading = false;
        this.loginSuccess = false;
        this.responseMessage = 'SAP connection failed. Please try again.';
        console.error('Login error:', err);
      },
    });
  }

}
