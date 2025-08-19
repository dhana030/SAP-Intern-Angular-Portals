import { Component, OnInit, AfterViewInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import Chart from 'chart.js/auto';

interface RfqItem {
  poNumber: string;
  vendorId: string;
  docDate: string;
  itemNumber: string;
  material: string;
  unit: string;
  description: string;
  deliveryDate: string;
}

@Component({
  selector: 'app-vendor-rfq',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './vendor-rfq.component.html',
  styleUrls: ['./vendor-rfq.component.css']
})
export class VendorRfqComponent implements OnInit, AfterViewInit, OnDestroy {
  rfqData: RfqItem[] = [];
  filteredData: RfqItem[] = [];
  pagedData: RfqItem[] = [];

  currentPage = 1;
  pageSize = 7;
  totalPages = 1;
  loading = true;
  errorMessage = '';

  // Search filters
  searchPO: string = '';
  searchMaterial: string = '';
  searchDate: string = '';

  // Chart instances
  rfqChart: any;
  materialChart: any;

  highlightedPO: string = '';

  // Summary card data
  totalRfqs = 0;
  uniqueMaterials = 0;
  averageDeliveryDays = 0;
  latestRfqDate = '';

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    const vendorId = localStorage.getItem('VendorId')?.trim();

    if (!vendorId) {
      this.loading = false;
      this.errorMessage = 'VendorId not found in localStorage.';
      return;
    }

    this.fetchRfqData(vendorId);
  }

  ngAfterViewInit(): void {
    // Initialize charts after view is ready
    // Use setTimeout to ensure DOM is fully rendered
    setTimeout(() => {
      if (this.rfqData.length > 0) {
        this.renderCharts();
      }
    }, 100);
  }

  // Method to handle chart rendering when data is available
  private ensureChartsRendered() {
    if (this.rfqData.length > 0 && !this.loading) {
      setTimeout(() => {
        this.renderCharts();
      }, 100);
    }
  }

  ngOnDestroy(): void {
    if (this.rfqChart) {
      this.rfqChart.destroy();
    }
    if (this.materialChart) {
      this.materialChart.destroy();
    }
  }

  fetchRfqData(vendorId: string) {
    this.loading = true;

    this.http.get<any>(`http://localhost:3000/api/rfq/${vendorId}`).subscribe({
      next: (res) => {
        const entries = res?.rfq || [];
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
        this.setPage(1);
        this.calculateSummary();
        this.loading = false;
        // Remove renderCharts() from here as it will be called in ngAfterViewInit
        this.ensureChartsRendered();
      },
      error: (err) => {
        console.error('Error fetching RFQ:', err);
        this.errorMessage = 'Failed to load RFQ data.';
        this.loading = false;
      }
    });
  }

  // Summary card calculations
  calculateSummary() {
    if (!this.rfqData.length) return;

    this.totalRfqs = this.rfqData.length;
    this.uniqueMaterials = new Set(this.rfqData.map(item => item.material)).size;
    
    // Calculate average delivery days
    const validDeliveries = this.rfqData.filter(item => item.deliveryDate !== 'N/A');
    if (validDeliveries.length > 0) {
      const totalDays = validDeliveries.reduce((sum, item) => {
        const docDate = new Date(this.formatSAPDate(item.docDate));
        const deliveryDate = new Date(this.formatSAPDate(item.deliveryDate));
        const daysDiff = Math.ceil((deliveryDate.getTime() - docDate.getTime()) / (1000 * 60 * 60 * 24));
        return sum + Math.max(0, daysDiff);
      }, 0);
      this.averageDeliveryDays = Math.round(totalDays / validDeliveries.length);
    }

    const dates = this.rfqData
  .map(item => {
    const y = parseInt(item.docDate.slice(0, 4), 10);
    const m = parseInt(item.docDate.slice(4, 6), 10) - 1; // month is 0-based
    const d = parseInt(item.docDate.slice(6, 8), 10);
    return new Date(y, m, d);
  });

const latestDate = new Date(Math.max(...dates.map(d => d.getTime())));
this.latestRfqDate = this.formatSAPDate(
  `${latestDate.getFullYear()}${String(latestDate.getMonth() + 1).padStart(2, '0')}${String(latestDate.getDate()).padStart(2, '0')}`
);




  }

  // Apply filters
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
      this.pagedData = [...this.filteredData];
      this.totalPages = 1;
      this.currentPage = 1;
    } else {
      this.totalPages = Math.ceil(this.filteredData.length / this.pageSize);
      this.setPage(1);
    }

    // Use setTimeout to ensure DOM is ready before rendering charts
    setTimeout(() => {
      this.renderCharts();
    }, 50);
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

  // Render both charts
  renderCharts() {
    console.log('renderCharts called');
    // Check if chart containers exist before rendering
    if (!document.getElementById('rfqChart') || !document.getElementById('materialChart')) {
      console.log('Chart containers not found, retrying in 100ms...');
      setTimeout(() => {
        this.renderCharts();
      }, 100);
      return;
    }
    
    console.log('Chart containers found, rendering charts...');
    this.renderRfqTrendChart();
    this.renderMaterialDistributionChart();
  }

  // First chart: RFQ Trend Over Time
  renderRfqTrendChart() {
    console.log('renderRfqTrendChart called');
    const chartElement = document.getElementById('rfqChart');
    if (!chartElement) {
      console.log('RFQ chart element not found');
      return;
    }

    console.log('RFQ chart element found, creating chart...');
    if (this.rfqChart) {
      this.rfqChart.destroy();
    }

    // Group by docDate
    const grouped: { [key: string]: number } = this.filteredData.reduce((acc, curr) => {
      acc[curr.docDate] = (acc[curr.docDate] || 0) + 1;
      return acc;
    }, {} as { [key: string]: number });

    const labels = Object.keys(grouped).sort();
    const dataCounts = Object.values(grouped);

    const ctx = chartElement as HTMLCanvasElement;

    this.rfqChart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels,
        datasets: [{
          label: 'RFQs per Date',
          data: dataCounts,
          backgroundColor: '#E39774',
          borderColor: '#E39774',
          borderWidth: 2,
          borderRadius: 4,
          borderSkipped: false,
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          title: {
            display: true,
            text: 'RFQ Trend Over Time',
            color: '#326273',
            font: {
              size: 16,
              weight: 'bold'
            }
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              color: '#326273',
              font: {
                size: 12
              }
            },
            grid: {
              color: 'rgba(50, 98, 115, 0.1)'
            }
          },
          x: {
            ticks: {
              color: '#326273',
              font: {
                size: 11
              },
              maxRotation: 45,
              minRotation: 0
            },
            grid: {
              color: 'rgba(50, 98, 115, 0.1)'
            }
          }
        }
      }
    });
  }

  // Second chart: Material Distribution
  renderMaterialDistributionChart() {
    console.log('renderMaterialDistributionChart called');
    const chartElement = document.getElementById('materialChart');
    if (!chartElement) {
      console.log('Material chart element not found');
      return;
    }

    console.log('Material chart element found, creating chart...');
    if (this.materialChart) {
      this.materialChart.destroy();
    }

    // Group by material
    const materialCounts: { [key: string]: number } = {};
    this.filteredData.forEach(item => {
      materialCounts[item.material] = (materialCounts[item.material] || 0) + 1;
    });

    // Get top 8 materials for better visualization
    const sortedMaterials = Object.entries(materialCounts)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 8);

    const labels = sortedMaterials.map(([material]) => material);
    const data = sortedMaterials.map(([, count]) => count);

    const ctx = chartElement as HTMLCanvasElement;

    this.materialChart = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels,
        datasets: [{
          data,
          backgroundColor: [
            '#E39774', '#f7c6b0', '#b3c9d1', '#fbe3d3',
            '#d4a5a5', '#e8c4c4', '#f2d4d4', '#fae8e8'
          ],
          borderColor: '#ffffff',
          borderWidth: 2,
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              color: '#326273',
              font: {
                size: 12
              },
              padding: 15
            }
          },
          title: {
            display: true,
            text: 'Material Distribution',
            color: '#326273',
            font: {
              size: 16,
              weight: 'bold'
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
    });
  }

  get pageNumbers(): number[] {
    return Array(this.totalPages).fill(0).map((_, i) => i + 1);
  }
}

