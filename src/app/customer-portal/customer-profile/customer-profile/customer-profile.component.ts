import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';

interface ProfileResponse {
  success: boolean;
  profile: {
    name: string;
    city: string;
    country: string;
    postcode: string;
    street: string;
  };
  error?: string;
}

interface CustomerData {
  name: string;
  city: string;
  country: string;
  postcode: string;
  street: string;
}

@Component({
  selector: 'app-customer-profile',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './customer-profile.component.html',
  styleUrl: './customer-profile.component.css'
})
export class CustomerProfileComponent implements OnInit {
  customerData: CustomerData | null = null;
  loading = false;
  error = '';

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.loadProfileData();
  }

  loadProfileData() {
    this.loading = true;
    this.error = '';

    // Get customer ID from localStorage
    const customerId = localStorage.getItem('customerId');
    
    console.log('Retrieved customerId from localStorage:', customerId);
    console.log('All localStorage items:', Object.keys(localStorage));
    
    if (!customerId) {
      this.error = 'Customer ID not found. Please login again.';
      this.loading = false;
      return;
    }

    const apiUrl = `http://localhost:4000/api/profile/${customerId}`;
    console.log('Calling API:', apiUrl);

    this.http.get<ProfileResponse>(apiUrl).subscribe({
      next: (response) => {
        console.log('Profile API response:', response);
        if (response.success) {
          this.customerData = response.profile;
        } else {
          this.error = response.error || 'Failed to load profile data.';
        }
        this.loading = false;
      },
      error: (err) => {
        console.error('Profile API error:', err);
        this.error = 'Failed to load profile data. Please try again.';
        this.loading = false;
      }
    });
  }
}
