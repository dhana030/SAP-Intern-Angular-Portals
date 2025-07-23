import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-vendor-rfq',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './vendor-rfq.component.html',
  styleUrls: ['./vendor-rfq.component.css']
})
export class VendorRfqComponent implements OnInit {

  rfqData: any[] = [];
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

    // ✅ Call fetchRfqData with vendorId
    this.fetchRfqData(vendorId);
  }

  // ✅ Now fetchRfqData accepts vendorId as a parameter
  fetchRfqData(vendorId: string) {
    this.loading = true;

    // ✅ Use BACKTICKS for string interpolation
    this.http.get<any>(`http://localhost:3000/api/rfq/${vendorId}`).subscribe({
      next: (res) => {
        const entries = res?.rfq || []; // match backend JSON structure
        this.rfqData = entries.map((entry: any) => ({
          poNumber: entry.poNumber,
          vendorId: entry.vendorId,
          docDate: entry.docDate,
          itemNumber: entry.itemNumber,
          material: entry.material,
          unit: entry.unit,
          description: entry.description,
          deliveryDate: entry.deliveryDate
        }));
        this.totalPages = Math.ceil(this.rfqData.length / this.pageSize);
        this.setPage(1);
        this.loading = false;
      },
      error: (err) => {
        console.error('Error fetching RFQ:', err);
        this.errorMessage = 'Failed to load RFQ data.';
        this.loading = false;
      }
    });
  }

  setPage(page: number) {
    if (page < 1 || page > this.totalPages) return;
    this.currentPage = page;
    const start = (page - 1) * this.pageSize;
    const end = start + this.pageSize;
    this.pagedData = this.rfqData.slice(start, end);
  }

  formatSAPDate(dateStr: string): string {
    if (!dateStr) return '';
    // Assuming SAP date is YYYYMMDD
    return `${dateStr.slice(6, 8)}/${dateStr.slice(4, 6)}/${dateStr.slice(0, 4)}`;
  }

  get pageNumbers(): number[] {
    return Array(this.totalPages).fill(0).map((_, i) => i + 1);
  }
}
