import { Component  , OnInit, AfterViewInit, OnDestroy} from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';

interface SalesItem {
  salesNo: string;        // Sales Document Number
  createdDate: string;    // Created Date
  orderType: string;      // Order Type
  netValue: string;       // Net Value
  currency: string;       // Currency
  requestedDate: string;  // Requested Delivery Date
  createdBy: string;      // Created By
  itemNo: string;         // Item Number
  materialNo: string;     // Material Number
  description: string;    // Description
  quantity: string;       // Quantity
  unit: string;          // Unit of Measure
}

@Component({
  selector: 'app-customer-sales',
  standalone : true,
  imports: [CommonModule, FormsModule],
  templateUrl: './customer-sales.component.html',
  styleUrl: './customer-sales.component.css'
})
export class CustomerSalesComponent implements OnInit, AfterViewInit, OnDestroy {

  salesData: SalesItem[] = [];
  customerId: string = '';
  loading = false;
  errorMessage = '';

  // Pagination properties
  currentPage = 1;
  itemsPerPage = 6;
  totalPages = 0;

  // Search properties
  searchTerm = '';
  filteredData: SalesItem[] = [];

  // Chart properties
  chart: any = null;
  currentChartType: 'orderType' | 'date' | 'material' = 'orderType';
  chartData: any = null;

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    const storedId = localStorage.getItem('customerId');
    if (storedId) {
      this.customerId = storedId;
      this.fetchSalesData();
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

  formatMaterialNumber(materialNo: string): string {
    if (!materialNo || materialNo === 'N/A') return 'N/A';
    return materialNo.replace(/^0+/, '') || '0';
  }

  fetchSalesData(): void {
    this.loading = true;
    this.errorMessage = '';

    this.http.post<any>('http://localhost:4000/api/sales', { customerId: this.customerId })
      .subscribe({
        next: (res) => {
          this.loading = false;
          if (res.success) {
            this.salesData = res.sales.map((sale: any) => ({
              salesNo: sale.salesNo || 'N/A',
              createdDate: sale.createdDate || 'N/A',
              orderType: sale.orderType || 'N/A',
              netValue: sale.netValue || '0.00',
              currency: sale.currency || 'N/A',
              requestedDate: sale.requestedDate || 'N/A',
              createdBy: sale.createdBy || 'N/A',
              itemNo: sale.itemNo || 'N/A',
              materialNo: this.formatMaterialNumber(sale.materialNo),
              description: sale.description || 'N/A',
              quantity: sale.quantity || '0',
              unit: sale.unit || 'N/A'
            }));
            this.applySearch();
            this.calculateTotalPages();
            this.prepareChartData();
            this.createChart();
          } else {
            this.errorMessage = res.error || 'Failed to fetch sales data';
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
        this.preparePieChartData();
        break;
      case 'date':
        this.prepareBarChartData();
        break;
      case 'material':
        this.prepareLineChartData();
        break;
    }
  }

  prepareBarChartData(): void {
    // Group sales by created date
    const salesByDate = this.salesData.reduce((acc: any, sale) => {
      const date = sale.createdDate;
      acc[date] = (acc[date] || 0) + 1;
      return acc;
    }, {});

    const labels = Object.keys(salesByDate).sort();
    const data = labels.map(date => salesByDate[date]);

    this.chartData = {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [{
          label: 'Sales Documents',
          data: data,
          backgroundColor: 'rgba(245, 137, 121, 0.8)',
          borderColor: '#f58979',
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
            text: 'Sales Documents by Date',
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
                size: 12
              }
            },
            grid: {
              color: 'rgba(47, 80, 123, 0.1)'
            }
          }
        }
      }
    };
  }

  preparePieChartData(): void {
    // Group sales by order type
    const salesByOrderType = this.salesData.reduce((acc: any, sale) => {
      const orderType = sale.orderType;
      acc[orderType] = (acc[orderType] || 0) + 1;
      return acc;
    }, {});

    const labels = Object.keys(salesByOrderType);
    const data = labels.map(type => salesByOrderType[type]);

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
            text: 'Sales by Order Type',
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

  prepareLineChartData(): void {
    // Group sales by material description
    const materialSalesByDescription: { [key: string]: number } = {};
    
    this.salesData.forEach(sale => {
      const description = sale.description || 'Unknown Material';
      
      if (!materialSalesByDescription[description]) {
        materialSalesByDescription[description] = 0;
      }
      
      materialSalesByDescription[description]++;
    });

    // Get top 8 materials by sales count
    const materialTotals = Object.keys(materialSalesByDescription)
      .map(description => ({
        description,
        count: materialSalesByDescription[description]
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);

    const labels = materialTotals.map(item => item.description);
    const data = materialTotals.map(item => item.count);

    // Generate colors for bar chart - consistent peach shade
    const colors = [
      '#f9b79b', '#f9b79b', '#f9b79b', '#f9b79b',
      '#f9b79b', '#f9b79b', '#f9b79b', '#f9b79b'
    ];

    this.chartData = {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [{
          label: 'Sales Count',
          data: data,
          backgroundColor: colors.slice(0, labels.length),
          borderColor: colors.slice(0, labels.length),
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
            text: 'Sales by Material Description',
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

      const canvas = document.getElementById('salesChart') as HTMLCanvasElement;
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
      this.filteredData = [...this.salesData];
    } else {
      const searchLower = this.searchTerm.toLowerCase().trim();
      this.filteredData = this.salesData.filter(item => 
        item.salesNo.toLowerCase().includes(searchLower)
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

  get paginatedSalesData(): SalesItem[] {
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
  get totalSalesOrders(): number {
    return this.salesData.length;
  }

  get totalNetValue(): number {
    return this.salesData.reduce((sum, sale) => {
      const value = parseFloat(sale.netValue) || 0;
      return sum + value;
    }, 0);
  }

  get uniqueMaterialsSold(): number {
    const uniqueMaterials = new Set(this.salesData.map(sale => sale.materialNo));
    return uniqueMaterials.size;
  }

  get topOrderType(): string {
    const orderTypeCounts: { [key: string]: number } = {};
    
    this.salesData.forEach(sale => {
      const orderType = sale.orderType;
      orderTypeCounts[orderType] = (orderTypeCounts[orderType] || 0) + 1;
    });

    let topType = 'N/A';
    let maxCount = 0;

    Object.keys(orderTypeCounts).forEach(type => {
      if (orderTypeCounts[type] > maxCount) {
        maxCount = orderTypeCounts[type];
        topType = type;
      }
    });

    return topType;
  }

  get currency(): string {
    if (this.salesData.length === 0) return 'N/A';
    return this.salesData[0].currency || 'N/A';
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
