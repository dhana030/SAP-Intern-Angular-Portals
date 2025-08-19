import { Component, OnInit, AfterViewInit, OnDestroy } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface InquiryItem {
  inquiryNo: string;
  createdOn: string;
  inquiryType: string;
  netValue: string;
  currency: string;
  reqDeliveryDate: string;
  itemNo: string;
  materialNo: string;
  description: string;
  quantity: string;
  unit: string;
}

@Component({
  selector: 'app-customer-inquiry',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './customer-inquiry.component.html',
  styleUrl: './customer-inquiry.component.css'
})
export class CustomerInquiryComponent implements OnInit, AfterViewInit, OnDestroy {
  inquiryData: InquiryItem[] = [];
  filteredInquiryData: InquiryItem[] = [];
  customerId: string = '';
  loading = false;
  errorMessage = '';
  searchInquiryNo: string = '';

  // Chart properties
  chart: any = null;
  currentChartType: 'materialTrend' | 'netValueTrend' | 'quantityPerMaterial' = 'materialTrend';
  chartData: any = null;

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    const storedId = localStorage.getItem('customerId');
    if (storedId) {
      this.customerId = storedId;
      this.fetchInquiryData();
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

  fetchInquiryData(): void {
    this.loading = true;
    this.errorMessage = '';
    this.http.post<any>('http://localhost:4000/api/inquiry', { customerId: this.customerId })
      .subscribe({
        next: (res) => {
          this.loading = false;
          if (res.success) {
            this.inquiryData = res.inquiries.map((item: any) => ({
              inquiryNo: item.inquiryNo || 'N/A',
              createdOn: item.createdOn || 'N/A',
              inquiryType: item.inquiryType || 'N/A',
              netValue: item.netValue || 'N/A',
              currency: item.currency || 'N/A',
              reqDeliveryDate: item.reqDeliveryDate || 'N/A',
              itemNo: item.itemNo || 'N/A',
              materialNo: this.formatMaterialNumber(item.materialNo),
              description: item.description || 'N/A',
              quantity: item.quantity || 'N/A',
              unit: item.unit || 'N/A',
            }));
            // Initialize filtered data with all data
            this.filteredInquiryData = [...this.inquiryData];
            this.prepareChartData();
            this.createChart();
          } else {
            this.errorMessage = res.error || 'Failed to fetch inquiry data';
          }
        },
        error: (err) => {
          this.loading = false;
          this.errorMessage = 'Failed to connect to server. Please try again.';
        }
      });
  }

  formatMaterialNumber(materialNo: string): string {
    if (!materialNo || materialNo === 'N/A') {
      return 'N/A';
    }
    const cleanNumber = materialNo.replace(/^0+/, '');
    return cleanNumber || '0';
  }

  // Chart methods
  prepareChartData(): void {
    switch (this.currentChartType) {
      case 'materialTrend':
        this.prepareMaterialTrendChart();
        break;
      case 'netValueTrend':
        this.prepareNetValueTrendChart();
        break;
      case 'quantityPerMaterial':
        this.prepareQuantityPerMaterialChart();
        break;
    }
  }

  prepareMaterialTrendChart(): void {
    // Group inquiries by material and date
    const materialInquiriesByDate: { [key: string]: { [key: string]: number } } = {};
    
    this.inquiryData.forEach(inquiry => {
      const material = inquiry.materialNo;
      const date = inquiry.createdOn;
      
      if (!materialInquiriesByDate[material]) {
        materialInquiriesByDate[material] = {};
      }
      
      if (!materialInquiriesByDate[material][date]) {
        materialInquiriesByDate[material][date] = 0;
      }
      
      materialInquiriesByDate[material][date]++;
    });

    // Get all unique dates
    const allDates = [...new Set(this.inquiryData.map(inquiry => inquiry.createdOn))].sort();
    
    // Get top 5 materials by total inquiries
    const materialTotals = Object.keys(materialInquiriesByDate).map(material => ({
      material,
      total: Object.values(materialInquiriesByDate[material]).reduce((sum: number, count: number) => sum + count, 0)
    })).sort((a, b) => b.total - a.total).slice(0, 5);

    // Generate colors for bar chart
    const colors = [
      '#f9b79b', '#f9b79b', '#f9b79b', '#f9b79b', '#f9b79b'
    ];

    const datasets = materialTotals.map((item, index) => {
      const data = allDates.map(date => materialInquiriesByDate[item.material][date] || 0);
      
      return {
        label: `Material ${item.material}`,
        data: data,
        backgroundColor: colors[index],
        borderColor: colors[index],
        borderWidth: 2,
        borderRadius: 4,
        borderSkipped: false,
      };
    });

    this.chartData = {
      type: 'bar',
      data: {
        labels: allDates,
        datasets: datasets
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          title: {
            display: true,
            text: 'Material-Wise Inquiry Trend',
            color: '#2f507b',
            font: {
              size: 16,
              weight: 'bold'
            }
          },
          legend: {
            position: 'top',
            labels: {
              color: '#2f507b',
              font: {
                size: 12
              },
              usePointStyle: true,
              padding: 20
            }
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

  prepareNetValueTrendChart(): void {
    // Group inquiries by date and sum net values
    const netValueByDate: { [key: string]: number } = {};
    
    this.inquiryData.forEach(inquiry => {
      const date = inquiry.createdOn;
      const netValue = parseFloat(inquiry.netValue) || 0;
      
      if (!netValueByDate[date]) {
        netValueByDate[date] = 0;
      }
      
      netValueByDate[date] += netValue;
    });

    const labels = Object.keys(netValueByDate).sort();
    const data = labels.map(date => netValueByDate[date]);

    this.chartData = {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [{
          label: 'Net Value',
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
            text: 'Net Value Trend',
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

  prepareQuantityPerMaterialChart(): void {
    // Group inquiries by material and sum quantities
    const quantityByMaterial: { [key: string]: number } = {};
    
    this.inquiryData.forEach(inquiry => {
      const material = inquiry.materialNo;
      const quantity = parseFloat(inquiry.quantity) || 0;
      
      if (!quantityByMaterial[material]) {
        quantityByMaterial[material] = 0;
      }
      
      quantityByMaterial[material] += quantity;
    });

    // Get top 8 materials by total quantity
    const materialTotals = Object.keys(quantityByMaterial)
      .map(material => ({
        material,
        quantity: quantityByMaterial[material]
      }))
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 8);

    const labels = materialTotals.map(item => item.material);
    const data = materialTotals.map(item => item.quantity);

    this.chartData = {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [{
          label: 'Total Quantity',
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
            text: 'Quantity per Material',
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

      const canvas = document.getElementById('inquiryChart') as HTMLCanvasElement;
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

  // Filter methods
  filterInquiries(): void {
    if (!this.searchInquiryNo.trim()) {
      this.filteredInquiryData = [...this.inquiryData];
    } else {
      this.filteredInquiryData = this.inquiryData.filter(item => 
        item.inquiryNo.toLowerCase().includes(this.searchInquiryNo.toLowerCase())
      );
    }
  }

  clearFilter(): void {
    this.searchInquiryNo = '';
    this.filteredInquiryData = [...this.inquiryData];
  }

  isFiltered(): boolean {
    return this.searchInquiryNo.trim() !== '';
  }

  // Summary card methods
  get totalInquiries(): number {
    return this.inquiryData.length;
  }

  get totalNetValue(): number {
    return this.inquiryData.reduce((sum, inquiry) => {
      const value = parseFloat(inquiry.netValue) || 0;
      return sum + value;
    }, 0);
  }

  get latestInquiryDate(): string {
    if (this.inquiryData.length === 0) return 'N/A';
    
    const dates = this.inquiryData
      .map(inquiry => inquiry.createdOn)
      .filter(date => date !== 'N/A')
      .sort();
    
    return dates.length > 0 ? dates[dates.length - 1] : 'N/A';
  }

  get currency(): string {
    if (this.inquiryData.length === 0) return 'N/A';
    return this.inquiryData[0].currency || 'N/A';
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
