import { Component, OnInit, AfterViewInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';

interface InvoiceItem {
  invoiceNo: string;
  invoiceDate: string;
  currency: string;
  netValue: string;
  customerId: string;
  salesOrg: string;
  pricingDoc: string;
  invoiceType: string;
  itemNo: string;
  materialNo: string;
  description: string;
  quantity: string;
  unit: string;
  itemNetValue: string;
  pricingDate: string;
  createdDate: string;
  createdBy: string;
}

@Component({
  selector: 'app-customer-invoice',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './customer-invoice.component.html',
  styleUrl: './customer-invoice.component.css'
})
export class CustomerInvoiceComponent implements OnInit, AfterViewInit, OnDestroy {
  invoiceData: InvoiceItem[] = [];
  customerId: string = '';
  loading = false;
  errorMessage = '';

  // Search properties
  searchTerm = '';
  filteredData: InvoiceItem[] = [];

  // Pagination properties
  currentPage = 1;
  itemsPerPage = 6;
  totalPages = 0;

  // Chart properties
  chart: any = null;
  currentChartType: 'invoiceType' | 'date' | 'currency' = 'invoiceType';
  chartData: any = null;

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    const storedId = localStorage.getItem('customerId');
    if (storedId) {
      this.customerId = storedId;
      this.fetchInvoiceData();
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
    if (!materialNo || materialNo === 'N/A') {
      return 'N/A';
    }
    return materialNo.replace(/^0+/, '') || '0';
  }

  fetchInvoiceData(): void {
    this.loading = true;
    this.errorMessage = '';

    this.http.post<any>('http://localhost:4000/api/invoice', { customerId: this.customerId })
      .subscribe({
        next: (res) => {
          this.loading = false;
          if (res.success && res.invoices) {
            this.invoiceData = res.invoices.map((inv: any) => ({
              invoiceNo: inv.invoiceNo || 'N/A',
              invoiceDate: inv.invoiceDate || 'N/A',
              currency: inv.currency || 'N/A',
              netValue: inv.netValue || '0',
              customerId: inv.customerId || 'N/A',
              salesOrg: inv.salesOrg || 'N/A',
              pricingDoc: inv.pricingDoc || 'N/A',
              invoiceType: inv.invoiceType || 'N/A',
              itemNo: inv.itemNo || 'N/A',
              materialNo: this.formatMaterialNumber(inv.materialNo),
              description: inv.description || 'N/A',
              quantity: inv.quantity || '0',
              unit: inv.unit || 'N/A',
              itemNetValue: inv.itemNetValue || '0',
              pricingDate: inv.pricingDate || 'N/A',
              createdDate: inv.createdDate || 'N/A',
              createdBy: inv.createdBy || 'N/A',
            }));
            this.applySearch();
            this.calculateTotalPages();
            this.prepareChartData();
            this.createChart();
          } else {
            this.errorMessage = res.error || 'Failed to fetch invoice data';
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
      case 'invoiceType':
        this.prepareInvoiceTypeChartData();
        break;
      case 'date':
        this.prepareDateChartData();
        break;
      case 'currency':
        this.prepareCurrencyChartData();
        break;
    }
  }

  prepareInvoiceTypeChartData(): void {
    // Group by invoice type
    const typeCounts: { [key: string]: number } = {};
    
    this.invoiceData.forEach(item => {
      const type = item.invoiceType || 'Unknown';
      typeCounts[type] = (typeCounts[type] || 0) + 1;
    });

    const labels = Object.keys(typeCounts);
    const data = labels.map(type => typeCounts[type]);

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
            text: 'Invoices by Type',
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

  prepareDateChartData(): void {
    // Group by invoice date
    const dateCounts: { [key: string]: number } = {};
    
    this.invoiceData.forEach(item => {
      const date = item.invoiceDate || 'Unknown';
      dateCounts[date] = (dateCounts[date] || 0) + 1;
    });

    const labels = Object.keys(dateCounts).sort();
    const data = labels.map(date => dateCounts[date]);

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
            text: 'Invoices by Date',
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

  prepareCurrencyChartData(): void {
    // Group by currency
    const currencyTotals: { [key: string]: number } = {};
    
    this.invoiceData.forEach(item => {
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
            text: 'Invoice Value by Currency',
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

      const canvas = document.getElementById('invoiceChart') as HTMLCanvasElement;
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
      this.filteredData = [...this.invoiceData];
    } else {
      const searchLower = this.searchTerm.toLowerCase().trim();
      this.filteredData = this.invoiceData.filter(item => 
        item.invoiceNo.toLowerCase().includes(searchLower) ||
        item.invoiceType.toLowerCase().includes(searchLower) ||
        item.description.toLowerCase().includes(searchLower)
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

  get paginatedInvoiceData(): InvoiceItem[] {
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
    return this.invoiceData.length;
  }

  get totalNetValue(): number {
    return this.invoiceData.reduce((sum, item) => {
      const value = parseFloat(item.netValue) || 0;
      return sum + value;
    }, 0);
  }

  get totalQuantity(): number {
    return this.invoiceData.reduce((sum, item) => {
      const quantity = parseFloat(item.quantity) || 0;
      return sum + quantity;
    }, 0);
  }

  get currency(): string {
    if (this.invoiceData.length === 0) return 'N/A';
    return this.invoiceData[0].currency || 'N/A';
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


  downloadInvoicePdf(invoiceNo: string): void {
    const url = `http://localhost:4000/api/invoicepdf/${invoiceNo}`;
    
    this.http.get<any>(url).subscribe({
      next: (res) => {
        if (res.success && res.base64) {
          const byteCharacters = atob(res.base64);
          const byteNumbers = new Array(byteCharacters.length);
          for (let i = 0; i < byteCharacters.length; i++) {
            byteNumbers[i] = byteCharacters.charCodeAt(i);
          }
  
          const byteArray = new Uint8Array(byteNumbers);
          const blob = new Blob([byteArray], { type: 'application/pdf' });
          const blobUrl = window.URL.createObjectURL(blob);
  
          const a = document.createElement('a');
          a.href = blobUrl;
          a.download = res.filename || `Invoice_${invoiceNo}.pdf`;
          a.click();
          window.URL.revokeObjectURL(blobUrl);
        } else {
          alert('Failed to retrieve PDF from server.');
        }
      },
      error: (err) => {
        console.error('PDF download error:', err);
        alert('Error downloading PDF. Please try again.');
      }
    });
  }

  
}
