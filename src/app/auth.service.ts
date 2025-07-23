import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  getVendorId(): string | null {
    return localStorage.getItem('lifnr');
  }

  setVendorId(lifnr: string): void {
    localStorage.setItem('lifnr', lifnr);
  }

  logout(): void {
    localStorage.removeItem('lifnr');
  }
}
