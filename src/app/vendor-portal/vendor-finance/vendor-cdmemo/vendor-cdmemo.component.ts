import { Component ,Input, OnInit  } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { NgChartsModule } from 'ng2-charts';
import { ChartData, ChartConfiguration } from 'chart.js';

@Component({
  selector: 'app-vendor-cdmemo',
  standalone: true,
  imports: [CommonModule, FormsModule, NgChartsModule],
  templateUrl: './vendor-cdmemo.component.html',
  styleUrl: './vendor-cdmemo.component.css'
})
export class VendorCdmemoComponent {
  @Input() vendorId!: string;

  memoData: any[] = [];
  filteredData: any[] = [];
  loading = true;
  errorMessage = '';

  // Filters
  searchMemo = '';
  showOnlyDebit = false;
  showOnlyCredit = false;

  // Summary
  totalAmount = 0;
  totalCount = 0;
  debitCount = 0;
  creditCount = 0;
  recentMemoDate = '';

  // Pagination
  pagedData: any[] = [];
  currentPage = 1;
  pageSize = 7;
  totalPages = 1;

  // Charts
  debitCreditPieChart!: ChartData<'pie'>;
  memoTypeBarChart!: ChartData<'bar'>;

  pieChartOptions: ChartConfiguration['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { 
        position: 'bottom',
        labels: {
          font: {
            size: 10,
            weight: 'bold'
          },
          padding: 8,
          usePointStyle: true,
          boxWidth: 12,
          boxHeight: 12
        }
      },
      title: { 
        display: true, 
        text: 'Debit vs Credit Memos',
        font: {
          size: 14,
          weight: 'bold'
        }
      }
    }
  };
  
  barChartOptions: ChartConfiguration['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { 
        display: false,
        labels: {
          font: {
            size: 10,
            weight: 'bold'
          }
        }
      },
      title: { 
        display: true, 
        text: 'Document Type Distribution',
        font: {
          size: 14,
          weight: 'bold'
        }
      }
    },
    scales: {
      x: {
        ticks: {
          font: {
            size: 10,
            weight: 'bold'
          },
          maxRotation: 45,
          minRotation: 0
        }
      },
      y: {
        ticks: {
          font: {
            size: 10,
            weight: 'bold'
          }
        }
      }
    }
  };

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.fetchMemoData();
  }

  fetchMemoData() {
    this.loading = true;
    this.http.get<any>(`http://localhost:3000/api/memo/${this.vendorId}`).subscribe({
      next: (res) => {
        const entries = res?.memo || [];
        this.memoData = entries.map((entry: any) => {
          const docType = entry.docType; // RE, KR, etc.
          const mappedMemoType = this.mapMemoType(docType);

          return {
            memoDoc: entry.memoDoc,
            docYear: entry.docYear,
            entryDate: this.formatDate(entry.entryDate),
            memoType: mappedMemoType,  // ✅ now Debit or Credit
            amount: parseFloat(entry.amount),
            currency: entry.currency,
            docType: entry.docType, // keep original code for chart by doc type
            companyCode: entry.companyCode
          };
        });

        this.filteredData = [...this.memoData]; // initial copy
        this.totalPages = Math.ceil(this.filteredData.length / this.pageSize);
        this.setPage(1);
        this.calculateSummary(this.filteredData);
        this.prepareCharts(this.filteredData);
        this.loading = false;
      },
      error: (err) => {
        console.error('Memo fetch error', err);
        this.errorMessage = 'Failed to load memo data.';
        this.loading = false;
      }
    });
  }

  formatDate(dateStr: string): string {
    const timestamp = Number(dateStr.match(/\d+/)?.[0] || '0');
    return new Date(timestamp).toLocaleDateString();
  }

  // ✅ Helper function to map document types to Debit/Credit
  mapMemoType(docType: string): string {
    const debitTypes = ['RE', 'DG', 'DR'];  // treat as Debit
    const creditTypes = ['KR', 'KN', 'KG']; // treat as Credit

    if (debitTypes.includes(docType)) return 'Debit';
    if (creditTypes.includes(docType)) return 'Credit';
    return 'Unknown'; // fallback if new types appear
  }

  // ✅ Filter by search + debit/credit toggle
  applyFilters() {
    this.filteredData = this.memoData.filter(memo => {
      const matchesSearch = this.searchMemo
        ? memo.memoDoc?.toString().includes(this.searchMemo)
        : true;

      const matchesType = this.showOnlyDebit
        ? memo.memoType.toLowerCase() === 'debit'
        : this.showOnlyCredit
        ? memo.memoType.toLowerCase() === 'credit'
        : true;

      return matchesSearch && matchesType;
    });

    // Refresh summary + charts after filtering
    this.totalPages = Math.ceil(this.filteredData.length / this.pageSize);
    this.setPage(1);
    this.calculateSummary(this.filteredData);
    this.prepareCharts(this.filteredData);
  }

  // ✅ Summary Cards
  calculateSummary(data = this.memoData) {
    if (!data.length) return;

    this.totalAmount = data.reduce((sum, m) => sum + m.amount, 0);
    this.totalCount = data.length;
    this.debitCount = data.filter(m => m.memoType.toLowerCase() === 'debit').length;
    this.creditCount = data.filter(m => m.memoType.toLowerCase() === 'credit').length;

    const latest = Math.max(...data.map(m => new Date(m.entryDate).getTime()));
    this.recentMemoDate = new Date(latest).toLocaleDateString();
  }

  // ✅ Pagination methods
  setPage(page: number) {
    if (page < 1 || page > this.totalPages) return;
    this.currentPage = page;
    const start = (page - 1) * this.pageSize;
    const end = start + this.pageSize;
    this.pagedData = this.filteredData.slice(start, end);
  }

  get pageNumbers(): number[] {
    return Array(this.totalPages).fill(0).map((_, i) => i + 1);
  }

  // ✅ Highlighting for filtered memo documents
  isMemoMatch(row: any): boolean {
    if (!this.searchMemo || this.searchMemo.trim() === '') return false;
    return row.memoDoc?.toString().includes(this.searchMemo);
  }

  // ✅ Charts
  prepareCharts(data = this.memoData) {
    const debit = data.filter(m => m.memoType.toLowerCase() === 'debit').length;
    const credit = data.filter(m => m.memoType.toLowerCase() === 'credit').length;

    this.debitCreditPieChart = {
      labels: ['Debit Memos', 'Credit Memos'],
      datasets: [{
        data: [debit, credit],
        backgroundColor: ['#E39774', '#326273']
      }]
    };

    // Count by docType
    const docTypeCounts: Record<string, number> = {};
    data.forEach(m => {
      docTypeCounts[m.docType] = (docTypeCounts[m.docType] || 0) + 1;
    });

    this.memoTypeBarChart = {
      labels: Object.keys(docTypeCounts),
      datasets: [{
        label: 'Memo Count',
        data: Object.values(docTypeCounts),
        backgroundColor: ['#326273', '#E39774', '#b3c9d1', '#fbe3d3']
      }]
    };
  }

}
