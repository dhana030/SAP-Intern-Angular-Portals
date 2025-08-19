import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-vendor-header',
  imports: [RouterModule],
  templateUrl: './vendor-header.component.html',
  styleUrl: './vendor-header.component.css'
})
export class VendorHeaderComponent {

  constructor(private router: Router) {}

  onLogout() {
    this.router.navigate(['/portal-selection']);
  }

}
