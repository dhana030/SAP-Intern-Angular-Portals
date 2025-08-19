import { Component , OnInit, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import Chart from 'chart.js/auto';

interface MemoItem {
  memoId: string;
  memoType: string;
  referenceDoc: string;
  customerId: string;
  customerName: string;
  billingDate: string;
  createdDate: string;
  createdBy: string;
  currency: string;
  netValue: string;
  taxAmount: string;
  salesOrg: string;
  distChannel: string;
  division: string;
  memoDirection: string;
}

@Component({
  selector: 'app-customer-memo',
  standalone : true , 
  imports: [CommonModule, FormsModule],
  templateUrl: './customer-memo.component.html',
  styleUrl: './customer-memo.component.css'
})
export class CustomerMemoComponent implements OnInit, AfterViewInit {

  memoData: MemoItem[] = [];
  filteredData: MemoItem[] = [];
  paginatedMemoData: MemoItem[] = [];
  customerId: string = '';
  loading = false;
  errorMessage = '';
  searchTerm: string = '';
  currentPage: number = 1;
  pageSize: number = 10;
  totalPages: number = 1;
  chart: any;
  chartInitialized = false;

  @ViewChild('memoChart', { static: false }) memoChartRef!: ElementRef;

  // Summary values
  get totalNetValue(): number {
    return this.filteredData.reduce((sum, m) => sum + parseFloat(m.netValue || '0'), 0);
  }
  get totalTaxAmount(): number {
    return this.filteredData.reduce((sum, m) => sum + parseFloat(m.taxAmount || '0'), 0);
  }
  get debitCount(): number {
    return this.filteredData.filter(m => m.memoDirection === 'Debit').length;
  }
  get creditCount(): number {
    return this.filteredData.filter(m => m.memoDirection === 'Credit').length;
  }

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    const storedId = localStorage.getItem('customerId');
    if (storedId) {
      this.customerId = storedId;
      this.fetchMemoData();
    } else {
      this.errorMessage = 'Customer ID not found. Please login again.';
    }
  }

  ngAfterViewInit(): void {
    // Chart will be initialized after data is loaded
  }

  fetchMemoData(): void {
    this.loading = true;
    this.errorMessage = '';
    this.http.post<any>('http://localhost:4000/api/cdmemo', { customerId: this.customerId })
      .subscribe({
        next: (res) => {
          this.loading = false;
          if (res.success && res.memos) {
            this.memoData = res.memos.map((memo: any) => ({
              memoId: memo.memoId || 'N/A',
              memoType: memo.memoType || 'N/A',
              referenceDoc: memo.referenceDoc || 'N/A',
              customerId: memo.customerId || 'N/A',
              customerName: memo.customerName || 'N/A',
              billingDate: memo.billingDate || 'N/A',
              createdDate: memo.createdDate || 'N/A',
              createdBy: memo.createdBy || 'N/A',
              currency: memo.currency || 'N/A',
              netValue: memo.netValue || '0',
              taxAmount: memo.taxAmount || '0',
              salesOrg: memo.salesOrg || 'N/A',
              distChannel: memo.distChannel || 'N/A',
              division: memo.division || 'N/A',
              memoDirection: memo.memoDirection || 'N/A'
            }));
            this.applyFilter();
            // Only render chart once after data is loaded
            setTimeout(() => {
              if (!this.chartInitialized) {
                this.renderChart();
                this.chartInitialized = true;
              }
            }, 100);
          } else {
            this.errorMessage = res.error || 'Failed to fetch memo data';
          }
        },
        error: (err) => {
          this.loading = false;
          this.errorMessage = 'Failed to connect to server. Please try again.';
        }
      });
  }

  onSearchChange(): void {
    this.currentPage = 1;
    this.applyFilter();
    // Update chart data instead of re-rendering
    this.updateChartData();
  }

  clearSearch(): void {
    this.searchTerm = '';
    this.currentPage = 1;
    this.applyFilter();
    // Update chart data instead of re-rendering
    this.updateChartData();
  }

  applyFilter(): void {
    if (this.searchTerm) {
      this.filteredData = this.memoData.filter(memo =>
        memo.memoId.toLowerCase().includes(this.searchTerm.toLowerCase())
      );
    } else {
      this.filteredData = [...this.memoData];
    }
    this.totalPages = Math.ceil(this.filteredData.length / this.pageSize) || 1;
    this.paginate();
  }

  paginate(): void {
    const start = (this.currentPage - 1) * this.pageSize;
    const end = start + this.pageSize;
    this.paginatedMemoData = this.filteredData.slice(start, end);
  }

  updateChartData(): void {
    if (!this.chart || !this.chartInitialized) return;
    
    // Bar Chart: Net Value by Memo Type (L2, G2, etc.)
    const typeMap: { [type: string]: number } = {};
    this.filteredData.forEach(m => {
      const type = m.memoType;
      const value = parseFloat(m.netValue || '0');
      typeMap[type] = (typeMap[type] || 0) + value;
    });
    
    this.chart.data.labels = Object.keys(typeMap);
    this.chart.data.datasets[0].data = Object.values(typeMap);
    this.chart.update('none');
  }

  renderChart(): void {
    if (!this.filteredData.length) return;
    
    const ctx = (document.getElementById('memoChart') as HTMLCanvasElement)?.getContext('2d');
    if (!ctx) return;
    
    // Destroy existing chart
    if (this.chart) {
      this.chart.destroy();
      this.chart = null;
    }
    
    // Bar Chart: Net Value by Memo Type (L2, G2, etc.)
    const typeMap: { [type: string]: number } = {};
    this.filteredData.forEach(m => {
      const type = m.memoType;
      const value = parseFloat(m.netValue || '0');
      typeMap[type] = (typeMap[type] || 0) + value;
    });
    
    this.chart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: Object.keys(typeMap),
        datasets: [{
          label: 'Net Value',
          data: Object.values(typeMap),
          backgroundColor: '#2f507b',
          borderRadius: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: {
          duration: 0
        },
        plugins: {
          legend: { display: false },
          title: {
            display: false
          }
        },
        scales: {
          x: {
            title: { display: true, text: 'Memo Type', color: '#2f507b', font: { weight: 'bold' } },
            ticks: { color: '#2f507b' }
          },
          y: {
            title: { display: true, text: 'Net Value', color: '#2f507b', font: { weight: 'bold' } },
            ticks: { color: '#2f507b' }
          }
        }
      }
    });
  }

  formatCurrency(value: any): string {
    if (isNaN(value)) return value;
    return '€' + (+value).toLocaleString('en-US', { minimumFractionDigits: 2 });
  }
}
