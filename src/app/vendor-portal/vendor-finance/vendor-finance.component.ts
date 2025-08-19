import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

// Import children for tabs
import { VendorAgingComponent } from './vendor-aging/vendor-aging.component';
import { VendorCdmemoComponent } from './vendor-cdmemo/vendor-cdmemo.component';
import { VendorInvoiceComponent } from './vendor-invoice/vendor-invoice.component';

@Component({
  selector: 'app-vendor-finance',
  standalone: true,
  imports: [
    CommonModule,
    VendorAgingComponent,
    VendorCdmemoComponent ,
    VendorInvoiceComponent 
  ],
  templateUrl: './vendor-finance.component.html',
  styleUrls: ['./vendor-finance.component.css']
})
export class VendorFinanceComponent implements OnInit {
  vendorId: string = '';
  activeTab: string = 'aging'; // default tab

  ngOnInit(): void {
    const id = localStorage.getItem('VendorId');
    if (id) this.vendorId = id.trim();
  }

  switchTab(tab: string) {
    this.activeTab = tab;
  }
}
