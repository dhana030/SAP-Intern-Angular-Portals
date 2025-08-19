import { Component, OnInit, AfterViewInit, OnDestroy } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface DeliveryItem {
  deliveryNo: string;        // Delivery Number
  createdDate: string;       // Created Date
  shippingPoint: string;     // Shipping Point
  salesOrg: string;          // Sales Organization
  type: string;              // Delivery Type
  deliveryDate: string;      // Delivery Date
  itemNo: string;            // Item Number
  materialNo: string;        // Material Number
  description: string;       // Description
  quantity: string;          // Quantity
}

@Component({
  selector: 'app-customer-delivery',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './customer-delivery.component.html',
  styleUrl: './customer-delivery.component.css'
})
export class CustomerDeliveryComponent implements OnInit, AfterViewInit, OnDestroy {
  deliveryData: DeliveryItem[] = [];
  customerId: string = '';
  loading = false;
  errorMessage = '';

  // Search properties
  searchTerm = '';
  filteredData: DeliveryItem[] = [];

  // Pagination properties
  currentPage = 1;
  itemsPerPage = 6;
  totalPages = 0;

  // Chart properties
  chart: any = null;
  currentChartType: 'deliveryType' | 'date' | 'material' = 'deliveryType';
  chartData: any = null;

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    const storedId = localStorage.getItem('customerId');
    if (storedId) {
      this.customerId = storedId;
      this.fetchDeliveryData();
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

  fetchDeliveryData(): void {
    this.loading = true;
    this.errorMessage = '';

    this.http.post<any>('http://localhost:4000/api/delivery', { customerId: this.customerId })
      .subscribe({
        next: (res) => {
          this.loading = false;
          if (res.success) {
            this.deliveryData = res.deliveries.map((delivery: any) => ({
              deliveryNo: delivery.deliveryNo || 'N/A',
              createdDate: delivery.createdDate || 'N/A',
              shippingPoint: delivery.shippingPoint || 'N/A',
              salesOrg: delivery.salesOrg || 'N/A',
              type: delivery.type || 'N/A',
              deliveryDate: delivery.deliveryDate || 'N/A',
              itemNo: delivery.itemNo || 'N/A',
              materialNo: this.formatMaterialNumber(delivery.materialNo),
              description: delivery.description || 'N/A',
              quantity: delivery.quantity || '0'
            }));
            this.applySearch();
            this.calculateTotalPages();
            this.prepareChartData();
            this.createChart();
          } else {
            this.errorMessage = res.error || 'Failed to fetch delivery data';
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
      case 'deliveryType':
        this.preparePieChartData();
        break;
      case 'date':
        this.prepareBarChartData();
        break;
      case 'material':
        this.prepareMaterialChartData();
        break;
    }
  }

  preparePieChartData(): void {
    // Group deliveries by type
    const deliveriesByType = this.deliveryData.reduce((acc: any, delivery) => {
      const type = delivery.type;
      acc[type] = (acc[type] || 0) + 1;
      return acc;
    }, {});

    const labels = Object.keys(deliveriesByType);
    const data = labels.map(type => deliveriesByType[type]);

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
            text: 'Deliveries by Type',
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

  prepareBarChartData(): void {
    // Group deliveries by created date
    const deliveriesByDate = this.deliveryData.reduce((acc: any, delivery) => {
      const date = delivery.createdDate;
      acc[date] = (acc[date] || 0) + 1;
      return acc;
    }, {});

    const labels = Object.keys(deliveriesByDate).sort();
    const data = labels.map(date => deliveriesByDate[date]);

    this.chartData = {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [{
          label: 'Deliveries',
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
            text: 'Deliveries by Date',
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

  prepareMaterialChartData(): void {
    // Group deliveries by material description
    const deliveriesByDescription: { [key: string]: number } = {};
    
    this.deliveryData.forEach(delivery => {
      const description = delivery.description || 'Unknown Material';
      
      if (!deliveriesByDescription[description]) {
        deliveriesByDescription[description] = 0;
      }
      
      deliveriesByDescription[description]++;
    });

    // Get top 8 materials by delivery count
    const materialTotals = Object.keys(deliveriesByDescription)
      .map(description => ({
        description,
        count: deliveriesByDescription[description]
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);

    const labels = materialTotals.map(item => item.description);
    const data = materialTotals.map(item => item.count);

    this.chartData = {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [{
          label: 'Delivery Count',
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
            text: 'Deliveries by Material Description',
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

      const canvas = document.getElementById('deliveryChart') as HTMLCanvasElement;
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
      this.filteredData = [...this.deliveryData];
    } else {
      const searchLower = this.searchTerm.toLowerCase().trim();
      this.filteredData = this.deliveryData.filter(item => 
        item.deliveryNo.toLowerCase().includes(searchLower)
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

  get paginatedDeliveryData(): DeliveryItem[] {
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
  get totalDeliveries(): number {
    return this.deliveryData.length;
  }

  get totalQuantity(): number {
    return this.deliveryData.reduce((sum, delivery) => {
      const quantity = parseFloat(delivery.quantity) || 0;
      return sum + quantity;
    }, 0);
  }

  get latestDeliveryDate(): string {
    if (this.deliveryData.length === 0) return 'N/A';
    
    const dates = this.deliveryData
      .map(delivery => delivery.deliveryDate)
      .filter(date => date !== 'N/A')
      .sort();
    
    return dates.length > 0 ? dates[dates.length - 1] : 'N/A';
  }
}
