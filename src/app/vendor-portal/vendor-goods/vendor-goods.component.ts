import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-vendor-goods',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './vendor-goods.component.html',
  styleUrl: './vendor-goods.component.css'
})
export class VendorGoodsComponent {
  goodsData: any[] = [];     // full goods receipt data
  pagedData: any[] = [];     // current page data
  currentPage = 1;
  pageSize = 7;              // ✅ 7 rows per page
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

    // ✅ Fetch goods data from backend
    this.fetchGoods(vendorId);
  }

  fetchGoods(vendorId: string) {
    this.loading = true;

    // ✅ Correct backend URL
    this.http.get<any>(`http://localhost:3000/api/goods/${vendorId}`).subscribe({
      next: (res) => {
        const entries = res?.goods || [];

        // ✅ Map only required fields (exclude vendorId)
        this.goodsData = entries.map((item: any) => ({
          materialDoc: item.materialDoc,
          docYear: item.docYear,
          postDate: this.formatDate(item.postDate),
          entryDate: this.formatDate(item.entryDate),
          poNumber: item.poNumber,
          poItem: item.poItem,
          material: item.material,
          quantity: item.quantity,
          unit: item.unit
        }));

        // ✅ Pagination setup
        this.totalPages = Math.ceil(this.goodsData.length / this.pageSize);
        this.setPage(1);
        this.loading = false;
      },
      error: (err) => {
        console.error('Error fetching goods data:', err);
        this.errorMessage = 'Failed to load goods receipt data.';
        this.loading = false;
      }
    });
  }

  formatDate(dateStr: string): string {
    const timestamp = Number(dateStr.match(/\d+/)?.[0] || '0');
    return new Date(timestamp).toLocaleDateString();
  }

  setPage(page: number) {
    if (page < 1 || page > this.totalPages) return;
    this.currentPage = page;
    const start = (page - 1) * this.pageSize;
    const end = start + this.pageSize;
    this.pagedData = this.goodsData.slice(start, end);
  }

  get pageNumbers(): number[] {
    return Array(this.totalPages).fill(0).map((_, i) => i + 1);
  }

}
