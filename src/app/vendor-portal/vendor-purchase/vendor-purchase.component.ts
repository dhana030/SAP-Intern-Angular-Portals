import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-vendor-purchase',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './vendor-purchase.component.html',
  styleUrl: './vendor-purchase.component.css'
})
export class VendorPurchaseComponent {

  purchaseData: any[] = [];
  pagedData: any[] = [];
  currentPage = 1;
  pageSize = 7;
  totalPages = 1;
  loading = true;
  errorMessage = '';

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    const vendorId = localStorage.getItem('VendorId')?.trim();
    if (!vendorId) {
      this.loading = false;
      this.errorMessage = 'VendorId not found in localStorage.';
      return;
    }

    // ✅ Call backend with vendorId
    this.fetchPurchaseOrders(vendorId);
  }

  fetchPurchaseOrders(vendorId: string) {
    this.loading = true;

    this.http.get<any>(`http://localhost:3000/api/purchase/${vendorId}`).subscribe({
      next: (res) => {
        const entries = res?.purchase || [];
        this.purchaseData = entries.map((entry: any) => ({
          vendorId: entry.vendorId,
          poNumber: entry.poNumber,
          docDate: entry.docDate,
          deliveryDate: entry.deliveryDate,
          material: entry.material,
          itemNumber: entry.itemNumber,
          unit: entry.unit
        }));
        this.totalPages = Math.ceil(this.purchaseData.length / this.pageSize);
        this.setPage(1);
        this.loading = false;
      },
      error: (err) => {
        console.error('Error fetching purchase orders:', err);
        this.errorMessage = 'Failed to load purchase order data.';
        this.loading = false;
      }
    });
  }

  setPage(page: number) {
    if (page < 1 || page > this.totalPages) return;
    this.currentPage = page;
    const start = (page - 1) * this.pageSize;
    const end = start + this.pageSize;
    this.pagedData = this.purchaseData.slice(start, end);
  }

  get pageNumbers(): number[] {
    return Array(this.totalPages).fill(0).map((_, i) => i + 1);
  }

}
