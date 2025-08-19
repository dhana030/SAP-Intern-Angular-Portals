import { Component , Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

// Chart.js
import { NgChartsModule } from 'ng2-charts';
import { ChartConfiguration, ChartData } from 'chart.js';

@Component({
  selector: 'app-vendor-aging',
  standalone: true,
  imports: [CommonModule, FormsModule, NgChartsModule],
  templateUrl: './vendor-aging.component.html',
  styleUrl: './vendor-aging.component.css'
})
export class VendorAgingComponent {

  @Input() vendorId!: string;

  agingData: any[] = [];
  loading = true;

  searchDoc = '';  // for document search
  filteredData: any[] = [];  // store filtered list
  pagedData: any[] = [];    // current page data
  currentPage = 1;
  pageSize = 7;
  totalPages = 1;

  // Summary
  totalPaid = 0;
  avgAging = 0;
  overdueCount = 0;
  nextDueDate = '';

  // Chart data
  agingBucketChart!: ChartData<'bar'>;
  overduePieChart!: ChartData<'pie'>;

  // Filter properties
  selectedVendor = '';
  showOverdueOnly = false;
  vendors: string[] = [];
  errorMessage = '';

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.fetchAgingData();
  }

  fetchAgingData() {
    this.loading = true;
    this.http.get<any>(`http://localhost:3000/api/aging/${this.vendorId}`).subscribe({
      next: (res) => {
        const entries = res?.aging || [];
        const today = new Date();

        
        
        this.agingData = entries.map((item: any) => {
          const dueDateObj = item.dueDate ? new Date(item.dueDate) : null;
          const paymentDateObj = item.paymentDate ? new Date(item.paymentDate) : null;
          let aging: number | string = 'N/A';
          let status: string = 'Unknown';
        
          // ✅ Calculate aging only if due date exists
          if (dueDateObj && !isNaN(dueDateObj.getTime())) {
            const today = new Date();
            const diffInMs = today.getTime() - dueDateObj.getTime();
            aging = Math.floor(diffInMs / (1000 * 60 * 60 * 24));
          }
        
          // ✅ Calculate status carefully
          if (paymentDateObj && dueDateObj) {
            const diffInMs = paymentDateObj.getTime() - dueDateObj.getTime();
            const daysDiff = Math.floor(diffInMs / (1000 * 60 * 60 * 24));
            status = daysDiff > 0 ? 'Overdue' : 'On Time';
          } 
          else if (!paymentDateObj && dueDateObj) {
            // No payment yet → compare with today
            const diffInMs = new Date().getTime() - dueDateObj.getTime();
            const daysDiff = Math.floor(diffInMs / (1000 * 60 * 60 * 24));
            status = daysDiff > 0 ? 'Overdue' : 'On Time';
          } 
          else {
            status = 'N/A';
          }
        
          return {
            paymentDoc: item.paymentDoc,
            docYear: item.docYear,
            paymentDate: this.formatDate(item.paymentDate),
            entryDate: this.formatDate(item.enrtyDate), // API typo handled
            vendorId: item.vendorId,
            amountPaid: parseFloat(item.amountPaid),
            currency: item.currency,
            dueDate: this.formatDate(item.dueDate),
            aging: aging,
            status: status // ✅ New field for status
          };
        });
        
        
        this.filteredData = [...this.agingData];
        this.totalPages = Math.ceil(this.filteredData.length / this.pageSize);
        this.setPage(1);
        this.extractVendors();
        this.calculateSummary();
        this.prepareCharts();
        this.loading = false;
      },
      error: (err) => {
        console.error('Aging fetch error', err);
        this.errorMessage = 'Failed to load aging data.';
        this.loading = false;
      }
    });
  }

  formatDate(dateStr: string): string {
    const timestamp = Number(dateStr.match(/\d+/)?.[0] || '0');
    return new Date(timestamp).toLocaleDateString();
  }

  barChartOptions: ChartConfiguration['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { 
        display: false,
        labels: {
          font: {
            size: 12,
            weight: 'bold'
          }
        }
      },
      title: { 
        display: true, 
        text: 'Aging Bucket Distribution',
        font: {
          size: 16,
          weight: 'bold'
        }
      }
    },
    scales: {
      x: {
        ticks: {
          font: {
            size: 12,
            weight: 'bold'
          }
        }
      },
      y: {
        ticks: {
          font: {
            size: 12,
            weight: 'bold'
          }
        }
      }
    }
  };
  
  pieChartOptions: ChartConfiguration['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { 
        position: 'bottom',
        labels: {
          font: {
            size: 12,
            weight: 'bold'
          },
          padding: 15,
          usePointStyle: true
        }
      },
      title: { 
        display: true, 
        text: 'Overdue vs On-Time',
        font: {
          size: 16,
          weight: 'bold'
        }
      }
    }
  };
  

  extractVendors() {
    const vendorSet = new Set(this.agingData.map(item => item.vendorId));
    this.vendors = Array.from(vendorSet).sort();
  }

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

  // Highlighting for filtered columns/rows
  isDocMatch(row: any): boolean {
    if (!this.searchDoc || this.searchDoc.trim() === '') return false;
    return (
      (row.paymentDoc && row.paymentDoc.toString().includes(this.searchDoc)) ||
      (row.refDocNo && row.refDocNo.toString().includes(this.searchDoc))
    );
  }

  applyFilters() {
    this.filteredData = this.agingData.filter(row => {
      const matchesDoc = this.searchDoc
        ? (row.paymentDoc?.toString().includes(this.searchDoc) ||
           row.refDocNo?.toString().includes(this.searchDoc))
        : true;
  
      const matchesOverdue = this.showOverdueOnly ? row.aging > 0 : true;
  
      return matchesDoc && matchesOverdue;
    });
  
    // After filtering, also recalc summary & charts based on filtered data
    this.totalPages = Math.ceil(this.filteredData.length / this.pageSize);
    this.setPage(1);
    this.calculateSummary(this.filteredData);
    this.prepareCharts(this.filteredData);
  }

  calculateSummary(data = this.agingData) {
    if (!data.length) return;
  
    const total = data.reduce((sum, e) => sum + e.amountPaid, 0);
    const avg = data.reduce((sum, e) => sum + e.aging, 0) / data.length;
    const overdue = data.filter(e => e.aging > 0).length;
    const nextDue = new Date(Math.min(...data.map(e => new Date(e.dueDate).getTime()))).toLocaleDateString();
  
    this.totalPaid = total;
    this.avgAging = Number(avg.toFixed(1));
    this.overdueCount = overdue;
    this.nextDueDate = nextDue;
  }
  

  prepareCharts(filtered?: any[]) {
    const data = filtered || this.filteredData;
    // ✅ Bar Chart: Aging Buckets
    const bucketCounts = { '0-30': 0, '31-60': 0, '61-90': 0, '>90': 0 };
    data.forEach(e => {
      let aging = e.aging;

      // ✅ Treat NaN or null as 0 (on time)
    if (isNaN(aging) || aging === null) aging = 0;

    // ✅ Bucket logic
    if (aging <= 30) bucketCounts['0-30']++;
    else if (aging <= 60) bucketCounts['31-60']++;
    else if (aging <= 90) bucketCounts['61-90']++;
    else bucketCounts['>90']++;
    });

    this.agingBucketChart = {
      labels: Object.keys(bucketCounts),
      datasets: [
        {
          label: 'Invoice Count',
          data: Object.values(bucketCounts),
          backgroundColor: ['#326273', '#E39774', '#b3c9d1', '#fbe3d3']
        }
      ]
    };

    // ✅ Pie Chart: Overdue vs On-Time
    const overdue = data.filter(e => e.aging > 0).length;
    const onTime = data.length - overdue;

    this.overduePieChart = {
      labels: ['On Time', 'Overdue'],
      datasets: [
        {
          data: [onTime, overdue],
          backgroundColor: ['#326273', '#E39774']
        }
      ]
    };
  }
}


