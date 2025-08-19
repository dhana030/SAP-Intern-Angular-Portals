import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';

@Component({
  selector: 'app-employee-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './employee-login.component.html',
  styleUrl: './employee-login.component.css'
})
export class EmployeeLoginComponent {
  employeeId: string = '';
  password: string = '';
  errorMessage: string = '';
  showPassword: boolean = false;

  constructor(private http: HttpClient, private router: Router) {}

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  onSubmit(): void {
    const payload = {
      employeeId: this.employeeId,
      password: this.password
    };

    this.http.post<any>('http://localhost:5000/api/employee-login', payload).subscribe({
      next: (response) => {
                 if (response.success && response.status.toLowerCase().includes('success')) {
           localStorage.setItem('employeeId', this.employeeId);
           this.router.navigate(['/employee/dashboard']);
        } else {
          this.errorMessage = 'Invalid credentials. Please try again.';
        }
      },
      error: (error) => {
        console.error('Login error:', error);
        this.errorMessage = 'Server error. Please try again later.';
      }
    });
    
  }
}
