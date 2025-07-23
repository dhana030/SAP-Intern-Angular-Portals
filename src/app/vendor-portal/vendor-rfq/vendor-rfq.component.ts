import { Component, OnInit , AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import Chart from 'chart.js/auto';

@Component({
  selector: 'app-vendor-rfq',
  standalone: true,
  imports: [CommonModule , FormsModule],
  templateUrl: './vendor-rfq.component.html',
  styleUrls: ['./vendor-rfq.component.css']
})
export class VendorRfqComponent implements OnInit {

  rfqData: any[] = [];
  filteredData: any[] = [];
  pagedData: any[] = [];


  currentPage = 1;
  pageSize = 7;
  totalPages = 1;
  loading = true;
  errorMessage = '';

   // ✅ Search filters
   searchPO: string = '';
   searchMaterial: string = '';
   searchDate: string = '';

    // ✅ Chart instance
  rfqChart: any;

  highlightedPO: string = ''; // ✅ to highlight the searched PO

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
          deliveryDate: entry.deliveryDate && entry.deliveryDate.trim() !== '' ? entry.deliveryDate : 'N/A'
        }));
        this.filteredData = [...this.rfqData];
        this.totalPages = Math.ceil(this.filteredData.length / this.pageSize);
        //this.totalPages = Math.ceil(this.rfqData.length / this.pageSize);
        this.setPage(1);
        this.loading = false;
        // ✅ Draw chart after loading data
        this.renderRfqChart();
      },
      error: (err) => {
        console.error('Error fetching RFQ:', err);
        this.errorMessage = 'Failed to load RFQ data.';
        this.loading = false;
      }
    });
  }

  // ✅ Apply filters
  applyFilters() {

    const isFiltering = this.searchPO.trim() || this.searchMaterial.trim() || this.searchDate.trim();

    this.filteredData = this.rfqData.filter((rfq) => {
      const matchPO = this.searchPO ? rfq.poNumber.includes(this.searchPO.trim()) : true;
      const matchMaterial = this.searchMaterial ? rfq.material.toLowerCase().includes(this.searchMaterial.toLowerCase()) : true;
      const matchDate = this.searchDate 
      ? new Date(rfq.docDate).toISOString().split('T')[0] === this.searchDate 
      : true;
      return matchPO && matchMaterial && matchDate;
    });

    if (isFiltering) {
      // ✅ Show ALL filtered results (no pagination)
      this.pagedData = [...this.filteredData];
      this.totalPages = 1;
      this.currentPage = 1;
    } else {
      // ✅ Default pagination
      this.totalPages = Math.ceil(this.filteredData.length / this.pageSize);
      this.setPage(1);
    }

    // ✅ Update chart after filtering
    this.renderRfqChart();
  }

  setPage(page: number) {
    if (page < 1 || page > this.totalPages) return;
    this.currentPage = page;
    const start = (page - 1) * this.pageSize;
    const end = start + this.pageSize;
    this.pagedData = this.filteredData.slice(start, end);
  }

  formatSAPDate(dateStr: string): string {
    if (!dateStr) return '';
    // Assuming SAP date is YYYYMMDD
    return `${dateStr.slice(6, 8)}/${dateStr.slice(4, 6)}/${dateStr.slice(0, 4)}`;
  }

  isMaterialMatch(material: string): boolean {
    if (!this.searchMaterial || this.searchMaterial.trim() === '') return false;
    return material.toLowerCase().includes(this.searchMaterial.toLowerCase());
  }
  
  isDateMatch(dateStr: string): boolean {
    if (!this.searchDate || this.searchDate.trim() === '') return false;
  
    const normalized = new Date(dateStr).toISOString().split('T')[0];
    return normalized === this.searchDate;
  }
  
  

  

 // ✅ Chart.js for RFQ trend
 renderRfqChart() {
  if (!document.getElementById('rfqChart')) return;

  if (this.rfqChart) {
    this.rfqChart.destroy(); // Destroy previous chart instance before re-rendering
  }

  // Group by docDate
  const grouped = this.filteredData.reduce((acc, curr) => {
    acc[curr.docDate] = (acc[curr.docDate] || 0) + 1;
    return acc;
  }, {});

  const labels = Object.keys(grouped).sort(); // sorted dates
  const dataCounts = Object.values(grouped);

  const ctx = document.getElementById('rfqChart') as HTMLCanvasElement;

  this.rfqChart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels,
      datasets: [{
        label: 'RFQs per Date',
        data: dataCounts,
        backgroundColor: 'rgba(54, 162, 235, 0.6)'
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: { display: false },
        title: {
          display: true,
          text: 'RFQ Trend Over Time'
        }
      }
    }
  });
}

get pageNumbers(): number[] {
  return Array(this.totalPages).fill(0).map((_, i) => i + 1);
}
}

