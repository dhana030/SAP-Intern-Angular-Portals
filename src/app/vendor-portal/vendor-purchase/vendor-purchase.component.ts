import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import Chart from 'chart.js/auto';

interface PurchaseItem {
  vendorId: string;
  poNumber: string;
  docDate: string;
  deliveryDate: string;
  material: string;
  itemNumber: string;
  unit: string;
  deliveryStatus: string;
}

@Component({
  selector: 'app-vendor-purchase',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './vendor-purchase.component.html',
  styleUrl: './vendor-purchase.component.css'
})
export class VendorPurchaseComponent {

  purchaseData: PurchaseItem[] = [];
  filteredData: PurchaseItem[] = [];
  pagedData: PurchaseItem[] = [];

  currentPage = 1;
  pageSize = 7;
  totalPages = 1;

  loading = true;
  errorMessage = '';

  // Search filters
  searchPO = '';
  searchMaterial = '';
  searchDocDate = '';
  searchDeliveryDate = '';

  // Highlight vars
  highlightedPO = '';
  highlightedMaterial = '';
  highlightedDocDate = '';
  highlightedDeliveryDate = '';

  // Chart toggle
  chartMode: 'time' | 'material' = 'time';
  poChart: any;

  // Summary card data
  totalPurchaseOrders = 0;
  uniqueMaterials = 0;
  overdueOrders = 0;
  upcomingDeliveries = 0;
  latestPODate = '';

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    const vendorId = localStorage.getItem('VendorId')?.trim();
    if (!vendorId) {
      this.loading = false;
      this.errorMessage = 'VendorId not found in localStorage.';
      return;
    }

    this.fetchPurchaseOrders(vendorId);
  }

  fetchPurchaseOrders(vendorId: string) {
    this.loading = true;

    this.http.get<any>(`http://localhost:3000/api/purchase/${vendorId}`).subscribe({
      next: (res) => {
        const entries = res?.purchase || [];
        this.purchaseData = entries.map((entry: any) => {
          const docDate = this.formatDate(entry.docDate);
          const deliveryDate = this.formatDate(entry.deliveryDate);

          return {
            vendorId: entry.vendorId,
            poNumber: entry.poNumber,
            docDate,
            deliveryDate,
            material: entry.material,
            itemNumber: entry.itemNumber,
            unit: entry.unit,
            deliveryStatus: this.calculateDeliveryStatus(docDate, deliveryDate)
          };
        });
        
        this.filteredData = [...this.purchaseData];
        this.totalPages = Math.ceil(this.filteredData.length / this.pageSize);
        this.setPage(1);
        this.calculateSummary();
        this.loading = false;

        this.renderPoChart();

      },
      error: (err) => {
        console.error('Error fetching purchase orders:', err);
        this.errorMessage = 'Failed to load purchase order data.';
        this.loading = false;
      }
    });
  }

  // Summary card calculations
  calculateSummary() {
    if (!this.purchaseData.length) return;

    this.totalPurchaseOrders = this.purchaseData.length;
    this.uniqueMaterials = new Set(this.purchaseData.map(item => item.material)).size;
    
    // Calculate overdue and upcoming deliveries
    const today = new Date();
    this.overdueOrders = this.purchaseData.filter(item => {
      if (item.deliveryDate === 'N/A') return false;
      const deliveryDate = new Date(item.deliveryDate);
      return deliveryDate < today;
    }).length;

    this.upcomingDeliveries = this.purchaseData.filter(item => {
      if (item.deliveryDate === 'N/A') return false;
      const deliveryDate = new Date(item.deliveryDate);
      const diffDays = Math.ceil((deliveryDate.getTime() - today.getTime()) / (1000 * 3600 * 24));
      return diffDays > 0 && diffDays <= 7; // Next 7 days
    }).length;

    // Get latest PO date
    const dates = this.purchaseData.map(item => new Date(item.docDate));
    const latestDate = new Date(Math.max(...dates.map(d => d.getTime())));
    this.latestPODate = latestDate.toLocaleDateString();
  }

  // Apply filters + Highlight + Auto-jump
  applyFilters() {
    this.filteredData = this.purchaseData.filter((po) => {
      const matchPO = this.searchPO ? po.poNumber.includes(this.searchPO) : true;
      const matchMaterial = this.searchMaterial
        ? po.material.toLowerCase().includes(this.searchMaterial.toLowerCase())
        : true;

      const matchDocDate = this.searchDocDate
        ? po.docDate === this.searchDocDate
        : true;

      const matchDeliveryDate = this.searchDeliveryDate
        ? po.deliveryDate === this.searchDeliveryDate
        : true;

      return matchPO && matchMaterial && matchDocDate && matchDeliveryDate;
    });

    this.totalPages = Math.ceil(this.filteredData.length / this.pageSize);
    this.setPage(1);

    // Remember what to highlight
    this.highlightedPO = this.searchPO || '';
    this.highlightedMaterial = this.searchMaterial || '';
    this.highlightedDocDate = this.searchDocDate || '';
    this.highlightedDeliveryDate = this.searchDeliveryDate || '';

    // Auto-jump to matching PO if exists
    if (this.highlightedPO) {
      const matchIndex = this.filteredData.findIndex(po => po.poNumber.includes(this.highlightedPO));
      if (matchIndex >= 0) {
        const targetPage = Math.floor(matchIndex / this.pageSize) + 1;
        this.setPage(targetPage);
      }
    }

    this.renderPoChart();
  }

  setPage(page: number) {
    if (page < 1 || page > this.totalPages) return;
    this.currentPage = page;
    const start = (page - 1) * this.pageSize;
    const end = start + this.pageSize;
    this.pagedData = this.filteredData.slice(start, end);
  }

  formatDate(dateStr: string): string {
    if (!dateStr) return 'N/A';
    const timestamp = Number(dateStr.match(/\d+/)?.[0] || '0');
    if (timestamp === 0) return 'N/A';
    return new Date(timestamp).toLocaleDateString('en-CA'); // YYYY-MM-DD
  }

  calculateDeliveryStatus(docDate: string, deliveryDate: string): string {
    if (!deliveryDate || deliveryDate === 'N/A') return 'N/A';

    const today = new Date();
    const delivery = new Date(deliveryDate);

    const diffDays = Math.ceil((delivery.getTime() - today.getTime()) / (1000 * 3600 * 24));

    if (diffDays < 0) return `Overdue by ${Math.abs(diffDays)} days`;
    if (diffDays === 0) return 'Delivery Today';
    return `Due in ${diffDays} days`;
  }

  get pageNumbers(): number[] {
    return Array(this.totalPages).fill(0).map((_, i) => i + 1);
  }

  // Highlight helpers (returns true/false)
  isMaterialMatch(material: string): boolean {
    return !!this.highlightedMaterial && material.toLowerCase().includes(this.highlightedMaterial.toLowerCase());
  }

  isDocDateMatch(date: string): boolean {
    return !!this.highlightedDocDate && date === this.highlightedDocDate;
  }

  isDeliveryDateMatch(date: string): boolean {
    return !!this.highlightedDeliveryDate && date === this.highlightedDeliveryDate;
  }

  // Toggle chart mode
  toggleChart() {
    this.chartMode = this.chartMode === 'time' ? 'material' : 'time';
    this.renderPoChart();
  }

  // Render chart based on chartMode
  renderPoChart() {
    if (this.poChart) this.poChart.destroy();

    const ctx = document.getElementById('poChart') as HTMLCanvasElement;

    if (this.chartMode === 'time') {
      // Group by Doc Date
      const groupedByDate = this.filteredData.reduce((acc, po) => {
        acc[po.docDate] = (acc[po.docDate] || 0) + 1;
        return acc;
      }, {} as { [key: string]: number });
      const labels = Object.keys(groupedByDate).sort();
      const dataCounts = Object.values(groupedByDate);

      this.poChart = new Chart(ctx, {
        type: 'bar',
        data: {
          labels,
          datasets: [{
            label: 'POs Created',
            data: dataCounts,
            backgroundColor: '#326273'
          }]
        },
        options: {
          responsive: true,
          plugins: { title: { display: true, text: 'Purchase Orders Over Time' } },
          aspectRatio: 2.5
        }
      });

    } else {
      // Group by Material
      const groupedByMaterial = this.filteredData.reduce((acc, po) => {
        acc[po.material] = (acc[po.material] || 0) + 1;
        return acc;
      }, {} as { [key: string]: number });
      const labels = Object.keys(groupedByMaterial);
      const dataCounts = Object.values(groupedByMaterial);

      this.poChart = new Chart(ctx, {
        type: 'pie',
        data: {
          labels,
          datasets: [{
            label: 'POs by Material',
            data: dataCounts,
            backgroundColor: ['#E39774', '#326273', '#b3c9d1', '#f7c6b0']
          }]
        },
        options: {
          responsive: true,
          plugins: { title: { display: true, text: 'PO Distribution by Material' } },
          aspectRatio: 2.5
        }
      });
    }
  }
}
