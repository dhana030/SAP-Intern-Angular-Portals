import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-employee-profile',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './employee-profile.component.html',
  styleUrl: './employee-profile.component.css'
})
export class EmployeeProfileComponent {

  profile: any = null;
  errorMessage: string = '';
  loading = false;

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    const employeeId = localStorage.getItem('employeeId');

    if (!employeeId) {
      this.errorMessage = 'No employee ID found in local storage.';
      return;
    }

    this.loading = true;
    this.http.get<any>(`http://localhost:5000/api/employee-profile/${employeeId}`).subscribe({
      next: (response) => {
        this.loading = false;
        if (response.success) {
          this.profile = response.profile;
        } else {
          this.errorMessage = 'Failed to load profile.';
        }
      },
      error: (error) => {
        this.loading = false;
        console.error('Error fetching profile:', error);
        this.errorMessage = 'Server error. Try again later.';
      }
    });
  }
  
}
