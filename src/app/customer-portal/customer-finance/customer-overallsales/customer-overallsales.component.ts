import { Component, OnInit, AfterViewInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';

interface OverallSalesItem {
  customerNo: string;
  currency: string;
  orderType: string;
  salesOrg: string;
  recordType: string;
  documentNo: string;
  documentDate: string;
  totalOrders: string;
  totalOrderValue: string;
  totalBilled: string;
}

@Component({
  selector: 'app-customer-overallsales',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './customer-overallsales.component.html',
  styleUrl: './customer-overallsales.component.css'
})
export class CustomerOverallsalesComponent implements OnInit, AfterViewInit, OnDestroy {
  overallSalesData: OverallSalesItem[] = [];
  customerId: string = '';
  loading = false;
  errorMessage = '';

  // Search properties
  searchTerm = '';
  filteredData: OverallSalesItem[] = [];

  // Pagination properties
  currentPage = 1;
  itemsPerPage = 6;
  totalPages = 0;

  // Chart properties
  chart: any = null;
  currentChartType: 'orderType' | 'salesOrg' | 'currency' = 'orderType';
  chartData: any = null;

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    const storedId = localStorage.getItem('customerId');
    if (storedId) {
      this.customerId = storedId;
      this.fetchOverallSalesData();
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

  fetchOverallSalesData(): void {
    this.loading = true;
    this.errorMessage = '';

    this.http.post<any>('http://localhost:4000/api/overall-sales', { customerId: this.customerId })
      .subscribe({
        next: (res) => {
          this.loading = false;
          if (res.success && res.overallSales) {
            this.overallSalesData = res.overallSales.map((item: any) => ({
              customerNo: item.customerNo || 'N/A',
              currency: item.currency || 'N/A',
              orderType: item.orderType || 'N/A',
              salesOrg: item.salesOrg || 'N/A',
              recordType: item.recordType || 'N/A',
              documentNo: item.documentNo || 'N/A',
              documentDate: item.documentDate || 'N/A',
              totalOrders: item.totalOrders || '0',
              totalOrderValue: item.totalOrderValue || '0',
              totalBilled: item.totalBilled || '0'
            }));
            this.applySearch();
            this.calculateTotalPages();
            this.prepareChartData();
            this.createChart();
          } else {
            this.errorMessage = res.error || 'Failed to fetch overall sales data';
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
      case 'orderType':
        this.prepareOrderTypeChartData();
        break;
      case 'salesOrg':
        this.prepareSalesOrgChartData();
        break;
      case 'currency':
        this.prepareCurrencyChartData();
        break;
    }
  }

  prepareOrderTypeChartData(): void {
    // Group by order type
    const orderTypeTotals: { [key: string]: number } = {};
    
    this.overallSalesData.forEach(item => {
      const orderType = item.orderType || 'Unknown';
      const value = parseFloat(item.totalOrderValue) || 0;
      orderTypeTotals[orderType] = (orderTypeTotals[orderType] || 0) + value;
    });

    const labels = Object.keys(orderTypeTotals);
    const data = labels.map(type => orderTypeTotals[type]);

    this.chartData = {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [{
          label: 'Total Order Value',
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
            text: 'Sales by Order Type',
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

  prepareSalesOrgChartData(): void {
    // Group by sales organization
    const salesOrgTotals: { [key: string]: number } = {};
    
    this.overallSalesData.forEach(item => {
      const salesOrg = item.salesOrg || 'Unknown';
      const value = parseFloat(item.totalOrderValue) || 0;
      salesOrgTotals[salesOrg] = (salesOrgTotals[salesOrg] || 0) + value;
    });

    const labels = Object.keys(salesOrgTotals);
    const data = labels.map(org => salesOrgTotals[org]);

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
            text: 'Sales by Organization',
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
    
    this.overallSalesData.forEach(item => {
      const currency = item.currency || 'Unknown';
      const value = parseFloat(item.totalOrderValue) || 0;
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
            text: 'Sales Value by Currency',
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

      const canvas = document.getElementById('overallSalesChart') as HTMLCanvasElement;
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
      this.filteredData = [...this.overallSalesData];
    } else {
      const searchLower = this.searchTerm.toLowerCase().trim();
      this.filteredData = this.overallSalesData.filter(item => 
        item.documentNo.toLowerCase().includes(searchLower) ||
        item.orderType.toLowerCase().includes(searchLower) ||
        item.salesOrg.toLowerCase().includes(searchLower)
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

  get paginatedOverallSalesData(): OverallSalesItem[] {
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
  get totalDocuments(): number {
    return this.overallSalesData.length;
  }

  get totalOrderValue(): number {
    return this.overallSalesData.reduce((sum, item) => {
      const value = parseFloat(item.totalOrderValue) || 0;
      return sum + value;
    }, 0);
  }

  get totalBilledAmount(): number {
    return this.overallSalesData.reduce((sum, item) => {
      const value = parseFloat(item.totalBilled) || 0;
      return sum + value;
    }, 0);
  }

  get currency(): string {
    if (this.overallSalesData.length === 0) return 'N/A';
    return this.overallSalesData[0].currency || 'N/A';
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
