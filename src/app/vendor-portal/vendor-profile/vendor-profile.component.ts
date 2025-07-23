import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule , ReactiveFormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import {VendorHeaderComponent} from '../vendor-header/vendor-header.component';

@Component({
  selector: 'app-vendor-profile',
  standalone : true,
  imports: [CommonModule],
  templateUrl: './vendor-profile.component.html',
  styleUrl: './vendor-profile.component.css'
})
export class VendorProfileComponent implements OnInit {
  

  loading = true;
errorMessage = '';
profile: any = null;

  // ✅ Inject HttpClient via constructor
  constructor(private http: HttpClient) {
    
  }

ngOnInit(): void {
  const vendorId = localStorage.getItem('VendorId')?.trim();

  if (!vendorId) {
    this.loading = false;
    this.errorMessage = 'VendorId not found in localStorage.';
    return;
  }

  const url = `http://localhost:3000/api/vendor-profile/${vendorId}`;

  this.http.get<any>(url).subscribe({
    next: (data) => {
      console.log('API Response:', data); // ✅ Debug log
      this.profile = data.profile;        // ✅ Always inside profile key
      this.loading = false;
    },
    error: (err) => {
      console.error('Error fetching profile:', err);
      this.errorMessage = 'Failed to load vendor profile.';
      this.loading = false;
    }
  });
}




   
}
