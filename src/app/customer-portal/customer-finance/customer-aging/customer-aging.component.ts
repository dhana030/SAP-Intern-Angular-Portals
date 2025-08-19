import { Component, OnInit, AfterViewInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';

interface AgingItem {
  invoiceNo: string;
  invoiceDate: string;
  dueDate: string;
  netValue: string;
  currency: string;
  agingDays: string;
  meaning: string;
}

@Component({
  selector: 'app-customer-aging',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './customer-aging.component.html',
  styleUrl: './customer-aging.component.css'
})
export class CustomerAgingComponent implements OnInit, AfterViewInit, OnDestroy {
  agingData: AgingItem[] = [];
  customerId: string = '';
  loading = false;
  errorMessage = '';

  // Search properties
  searchTerm = '';
  filteredData: AgingItem[] = [];

  // Pagination properties
  currentPage = 1;
  itemsPerPage = 6;
  totalPages = 0;

  // Chart properties
  chart: any = null;
  currentChartType: 'agingDays' | 'meaning' | 'currency' = 'agingDays';
  chartData: any = null;

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    const storedId = localStorage.getItem('customerId');
    if (storedId) {
      this.customerId = storedId;
      this.fetchAgingData();
    } else {
      this.errorMessage = 'Customer ID not found. Please login again.';
    }
  }

  ngAfterViewInit(): void {
    // Initialize Chart.js
    this.loadChartJS();
  }

  ngOnDestroy(): void {
    if (this.chart) {
      this.chart.destroy();
    }
  }

  async loadChartJS(): Promise<void> {
    try {
      const { Chart, registerables } = await import('chart.js/auto');
      Chart.register(...registerables);
    } catch (error) {
      console.error('Error loading Chart.js:', error);
    }
  }

  fetchAgingData(): void {
    this.loading = true;
    this.errorMessage = '';

    this.http.post<any>('http://localhost:4000/api/aging', { customerId: this.customerId })
      .subscribe({
        next: (res) => {
          this.loading = false;
          if (res.success && res.aging) {
            this.agingData = res.aging.map((item: any) => ({
              invoiceNo: item.invoiceNo || 'N/A',
              invoiceDate: item.invoiceDate || 'N/A',
              dueDate: item.dueDate || 'N/A',
              netValue: item.netValue || '0',
              currency: item.currency || 'N/A',
              agingDays: item.agingDays || '0',
              meaning: item.meaning || 'N/A'
            }));
            this.applySearch();
            this.calculateTotalPages();
            this.prepareChartData();
            this.createChart();
          } else {
            this.errorMessage = res.error || 'Failed to fetch aging data';
          }
        },
        error: (err) => {
          this.loading = false;
          this.errorMessage = 'Failed to connect to server. Please try again.';
          console.error('HTTP Error:', err);
        }
      });
  }

  // Chart methods
  prepareChartData(): void {
    switch (this.currentChartType) {
      case 'agingDays':
        this.prepareAgingDaysChartData();
        break;
      case 'meaning':
        this.prepareMeaningChartData();
        break;
      case 'currency':
        this.prepareCurrencyChartData();
        break;
    }
  }

  prepareAgingDaysChartData(): void {
    // Group by aging days ranges
    const agingRanges: { [key: string]: number } = {
      '0-30 days': 0,
      '31-60 days': 0,
      '61-90 days': 0,
      '91+ days': 0
    };

    this.agingData.forEach(item => {
      const days = parseInt(item.agingDays) || 0;
      if (days <= 30) {
        agingRanges['0-30 days']++;
      } else if (days <= 60) {
        agingRanges['31-60 days']++;
      } else if (days <= 90) {
        agingRanges['61-90 days']++;
      } else {
        agingRanges['91+ days']++;
      }
    });

    const labels = Object.keys(agingRanges);
    const data = labels.map(range => agingRanges[range]);

    this.chartData = {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [{
          label: 'Invoices',
          data: data,
          backgroundColor: '#f9b79b',
          borderColor: '#f9b79b',
          borderWidth: 2,
          borderRadius: 4,
          borderSkipped: false,
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          title: {
            display: true,
            text: 'Aging Analysis by Days',
            color: '#2f507b',
            font: {
              size: 16,
              weight: 'bold'
            }
          },
          legend: {
            display: false
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              color: '#2f507b',
              font: {
                size: 12
              }
            },
            grid: {
              color: 'rgba(47, 80, 123, 0.1)'
            }
          },
          x: {
            ticks: {
              color: '#2f507b',
              font: {
                size: 11
              },
              maxRotation: 45,
              minRotation: 0
            },
            grid: {
              color: 'rgba(47, 80, 123, 0.1)'
            }
          }
        }
      }
    };
  }

  prepareMeaningChartData(): void {
    // Group by meaning (aging categories)
    const meaningCounts: { [key: string]: number } = {};
    
    this.agingData.forEach(item => {
      const meaning = item.meaning || 'Unknown';
      meaningCounts[meaning] = (meaningCounts[meaning] || 0) + 1;
    });

    const labels = Object.keys(meaningCounts);
    const data = labels.map(meaning => meaningCounts[meaning]);

    // Generate colors for pie chart
    const colors = [
      '#f58979', '#e67e6f', '#d47365', '#c3685b',
      '#bbdefb', '#90caf9', '#64b5f6', '#42a5f5'
    ];

    this.chartData = {
      type: 'pie',
      data: {
        labels: labels,
        datasets: [{
          data: data,
          backgroundColor: colors.slice(0, labels.length),
          borderColor: '#ffffff',
          borderWidth: 2,
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          title: {
            display: true,
            text: 'Aging by Category',
            color: '#2f507b',
            font: {
              size: 16,
              weight: 'bold'
            }
          },
          legend: {
            position: 'bottom',
            labels: {
              color: '#2f507b',
              font: {
                size: 12
              },
              padding: 15
            }
          }
        },
        layout: {
          padding: {
            top: 20,
            bottom: 20
          }
        }
      }
    };
  }

  prepareCurrencyChartData(): void {
    // Group by currency
    const currencyTotals: { [key: string]: number } = {};
    
    this.agingData.forEach(item => {
      const currency = item.currency || 'Unknown';
      const value = parseFloat(item.netValue) || 0;
      currencyTotals[currency] = (currencyTotals[currency] || 0) + value;
    });

    const labels = Object.keys(currencyTotals);
    const data = labels.map(currency => currencyTotals[currency]);

    this.chartData = {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [{
          label: 'Total Value',
          data: data,
          backgroundColor: '#f9b79b',
          borderColor: '#f9b79b',
          borderWidth: 2,
          borderRadius: 4,
          borderSkipped: false,
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          title: {
            display: true,
            text: 'Aging Value by Currency',
            color: '#2f507b',
            font: {
              size: 16,
              weight: 'bold'
            }
          },
          legend: {
            display: false
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              color: '#2f507b',
              font: {
                size: 12
              }
            },
            grid: {
              color: 'rgba(47, 80, 123, 0.1)'
            }
          },
          x: {
            ticks: {
              color: '#2f507b',
              font: {
                size: 11
              },
              maxRotation: 45,
              minRotation: 0
            },
            grid: {
              color: 'rgba(47, 80, 123, 0.1)'
            }
          }
        }
      }
    };
  }

  async createChart(): Promise<void> {
    if (!this.chartData) return;

    try {
      const { Chart } = await import('chart.js/auto');
      
      // Destroy existing chart
      if (this.chart) {
        this.chart.destroy();
      }

      const canvas = document.getElementById('agingChart') as HTMLCanvasElement;
      if (canvas) {
        this.chart = new Chart(canvas, this.chartData);
      }
    } catch (error) {
      console.error('Error creating chart:', error);
    }
  }

  onChartTypeChange(): void {
    this.prepareChartData();
    this.createChart();
  }

  // Search functionality
  onSearchChange(): void {
    this.currentPage = 1; // Reset to first page when searching
    this.applySearch();
    this.calculateTotalPages();
  }

  applySearch(): void {
    if (!this.searchTerm.trim()) {
      this.filteredData = [...this.agingData];
    } else {
      const searchLower = this.searchTerm.toLowerCase().trim();
      this.filteredData = this.agingData.filter(item => 
        item.invoiceNo.toLowerCase().includes(searchLower) ||
        item.meaning.toLowerCase().includes(searchLower)
      );
    }
  }

  clearSearch(): void {
    this.searchTerm = '';
    this.onSearchChange();
  }

  // Pagination methods
  calculateTotalPages(): void {
    this.totalPages = Math.ceil(this.filteredData.length / this.itemsPerPage);
    if (this.currentPage > this.totalPages && this.totalPages > 0) {
      this.currentPage = 1;
    }
  }

  get paginatedAgingData(): AgingItem[] {
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    const endIndex = startIndex + this.itemsPerPage;
    return this.filteredData.slice(startIndex, endIndex);
  }

  get startIndex(): number {
    return (this.currentPage - 1) * this.itemsPerPage + 1;
  }

  get endIndex(): number {
    const end = this.currentPage * this.itemsPerPage;
    return Math.min(end, this.filteredData.length);
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
    }
  }

  goToFirstPage(): void {
    this.currentPage = 1;
  }

  goToLastPage(): void {
    this.currentPage = this.totalPages;
  }

  goToPreviousPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
    }
  }

  goToNextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
    }
  }

  getPageNumbers(): number[] {
    const pages: number[] = [];
    const maxVisiblePages = 5;
    
    if (this.totalPages <= maxVisiblePages) {
      for (let i = 1; i <= this.totalPages; i++) {
        pages.push(i);
      }
    } else {
      if (this.currentPage <= 3) {
        for (let i = 1; i <= 5; i++) {
          pages.push(i);
        }
      } else if (this.currentPage >= this.totalPages - 2) {
        for (let i = this.totalPages - 4; i <= this.totalPages; i++) {
          pages.push(i);
        }
      } else {
        for (let i = this.currentPage - 2; i <= this.currentPage + 2; i++) {
          pages.push(i);
        }
      }
    }
    
    return pages;
  }

  // Summary card methods
  get totalInvoices(): number {
    return this.agingData.length;
  }

  get totalNetValue(): number {
    return this.agingData.reduce((sum, item) => {
      const value = parseFloat(item.netValue) || 0;
      return sum + value;
    }, 0);
  }

  get averageAgingDays(): number {
    if (this.agingData.length === 0) return 0;
    
    const totalDays = this.agingData.reduce((sum, item) => {
      const days = parseInt(item.agingDays) || 0;
      return sum + days;
    }, 0);
    
    return Math.round(totalDays / this.agingData.length);
  }

  get currency(): string {
    if (this.agingData.length === 0) return 'N/A';
    return this.agingData[0].currency || 'N/A';
  }

  formatCurrency(value: number): string {
    const currencySymbols: { [key: string]: string } = {
      'EUR': '€',
      'USD': '$',
      'INR': '₹',
      'GBP': '£'
    };
    
    const symbol = currencySymbols[this.currency] || this.currency;
    return `${symbol}${value.toFixed(2)}`;
  }
}
