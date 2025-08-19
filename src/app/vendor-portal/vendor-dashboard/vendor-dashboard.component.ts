import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';

interface VendorDashboardSummary {
  rfq: {
    totalRfqs: number;
    uniqueMaterials: number;
    latestRfqDate: string;
  };
  purchase: {
    totalPurchaseOrders: number;
    overdueOrders: number;
    uniqueMaterials: number;
    latestPODate: string;
  };
  goods: {
    totalGoodsReceipts: number;
    totalQuantityReceived: number;
    uniqueMaterialsReceived: number;
    latestReceiptDate: string;
  };
  finance: {
    totalInvoices: number;
    totalMemos: number;
    totalAgingAmount: number;
    overdueInvoices: number;
    totalPaidAmount: number;
  };
}

interface RecentActivity {
  type: string;
  title: string;
  description: string;
  date: string;
  icon: string;
  color: string;
}

@Component({
  selector: 'app-vendor-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './vendor-dashboard.component.html',
  styleUrl: './vendor-dashboard.component.css'
})
export class VendorDashboardComponent implements OnInit, OnDestroy {
  dashboardData: VendorDashboardSummary = {
    rfq: { totalRfqs: 0, uniqueMaterials: 0, latestRfqDate: '' },
    purchase: { totalPurchaseOrders: 0, overdueOrders: 0, uniqueMaterials: 0, latestPODate: '' },
    goods: { totalGoodsReceipts: 0, totalQuantityReceived: 0, uniqueMaterialsReceived: 0, latestReceiptDate: '' },
    finance: { totalInvoices: 0, totalMemos: 0, totalAgingAmount: 0, overdueInvoices: 0, totalPaidAmount: 0 }
  };

  recentActivity: RecentActivity[] = [];
  vendorId: string = '';
  loading = true;
  errorMessage = '';
  refreshInterval: any;

  constructor(
    private http: HttpClient,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.vendorId = localStorage.getItem('VendorId')?.trim() || '';
    if (!this.vendorId) {
      this.errorMessage = 'VendorId not found in localStorage.';
      this.loading = false;
      return;
    }

    this.loadDashboardData();
    
    // Refresh data every 5 minutes
    this.refreshInterval = setInterval(() => {
      this.loadDashboardData();
    }, 5 * 60 * 1000);
  }

  ngOnDestroy(): void {
    if (this.refreshInterval) {
      clearInterval(this.refreshInterval);
    }
  }

  async loadDashboardData(): Promise<void> {
    this.loading = true;
    this.errorMessage = '';

    try {
      // Make parallel API calls to all endpoints
      const [
        rfqData,
        purchaseData,
        goodsData,
        agingData,
        memoData,
        invoiceData
      ] = await Promise.all([
        this.fetchRfqData(),
        this.fetchPurchaseData(),
        this.fetchGoodsData(),
        this.fetchAgingData(),
        this.fetchMemoData(),
        this.fetchInvoiceData()
      ]);

      // Process and aggregate data
      this.processRfqData(rfqData);
      this.processPurchaseData(purchaseData);
      this.processGoodsData(goodsData);
      this.processFinanceData(agingData, memoData, invoiceData);
      this.generateRecentActivity();

      this.loading = false;
    } catch (error) {
      console.error('Error loading dashboard data:', error);
      this.errorMessage = 'Failed to load dashboard data.';
      this.loading = false;
    }
  }

  // RFQ Data
  async fetchRfqData(): Promise<any> {
    return new Promise((resolve, reject) => {
      this.http.get<any>(`http://localhost:3000/api/rfq/${this.vendorId}`).subscribe({
        next: (res) => resolve(res?.rfq || []),
        error: (err) => reject(err)
      });
    });
  }

  processRfqData(data: any[]): void {
    if (!data.length) return;

    this.dashboardData.rfq.totalRfqs = data.length;
    this.dashboardData.rfq.uniqueMaterials = new Set(data.map(item => item.material)).size;
    
    const dates = data.map(item => new Date(this.formatDate(item.docDate)));
    const latestDate = new Date(Math.max(...dates.map(d => d.getTime())));
    this.dashboardData.rfq.latestRfqDate = latestDate.toLocaleDateString();
  }

  // Purchase Data
  async fetchPurchaseData(): Promise<any> {
    return new Promise((resolve, reject) => {
      this.http.get<any>(`http://localhost:3000/api/purchase/${this.vendorId}`).subscribe({
        next: (res) => resolve(res?.purchase || []),
        error: (err) => reject(err)
      });
    });
  }

  processPurchaseData(data: any[]): void {
    if (!data.length) return;

    this.dashboardData.purchase.totalPurchaseOrders = data.length;
    this.dashboardData.purchase.uniqueMaterials = new Set(data.map(item => item.material)).size;
    
    // Calculate overdue orders
    const today = new Date();
    this.dashboardData.purchase.overdueOrders = data.filter(item => {
      if (item.deliveryDate === 'N/A') return false;
      const deliveryDate = new Date(this.formatDate(item.deliveryDate));
      return deliveryDate < today;
    }).length;

    // Get latest PO date
    const dates = data.map(item => new Date(this.formatDate(item.docDate)));
    const latestDate = new Date(Math.max(...dates.map(d => d.getTime())));
    this.dashboardData.purchase.latestPODate = latestDate.toLocaleDateString();
  }

  // Goods Data
  async fetchGoodsData(): Promise<any> {
    return new Promise((resolve, reject) => {
      this.http.get<any>(`http://localhost:3000/api/goods/${this.vendorId}`).subscribe({
        next: (res) => resolve(res?.goods || []),
        error: (err) => reject(err)
      });
    });
  }

  processGoodsData(data: any[]): void {
    if (!data.length) return;

    this.dashboardData.goods.totalGoodsReceipts = data.length;
    this.dashboardData.goods.uniqueMaterialsReceived = new Set(data.map(item => item.material)).size;
    
    // Calculate total quantity received
    this.dashboardData.goods.totalQuantityReceived = data.reduce((sum, item) => {
      let qty = 0;
      if (item.quantity !== undefined && item.quantity !== null) {
        const numericStr = (item.quantity.toString().match(/[\d.]+/) || ['0'])[0];
        qty = parseFloat(numericStr);
      }
      return sum + qty;
    }, 0);

    // Get latest receipt date
    const dates = data.map(item => new Date(this.formatDate(item.postDate)));
    const latestDate = new Date(Math.max(...dates.map(d => d.getTime())));
    this.dashboardData.goods.latestReceiptDate = latestDate.toLocaleDateString();
  }

  // Finance Data
  async fetchAgingData(): Promise<any> {
    return new Promise((resolve, reject) => {
      this.http.get<any>(`http://localhost:3000/api/aging/${this.vendorId}`).subscribe({
        next: (res) => resolve(res?.aging || []),
        error: (err) => reject(err)
      });
    });
  }

  async fetchMemoData(): Promise<any> {
    return new Promise((resolve, reject) => {
      this.http.get<any>(`http://localhost:3000/api/memo/${this.vendorId}`).subscribe({
        next: (res) => resolve(res?.memo || []),
        error: (err) => reject(err)
      });
    });
  }

  async fetchInvoiceData(): Promise<any> {
    return new Promise((resolve, reject) => {
      this.http.get<any>(`http://localhost:3000/api/invoices/${this.vendorId}`).subscribe({
        next: (res) => resolve(res?.invoices || []),
        error: (err) => reject(err)
      });
    });
  }

  processFinanceData(agingData: any[], memoData: any[], invoiceData: any[]): void {
    // Process aging data
    this.dashboardData.finance.totalAgingAmount = agingData.reduce((sum, item) => {
      return sum + (parseFloat(item.amountPaid) || 0);
    }, 0);

    this.dashboardData.finance.overdueInvoices = agingData.filter(item => {
      const aging = parseInt(item.aging);
      return aging > 0;
    }).length;

    // Process memo data
    this.dashboardData.finance.totalMemos = memoData.length;
    this.dashboardData.finance.totalPaidAmount = memoData.reduce((sum, item) => {
      return sum + (parseFloat(item.amount) || 0);
    }, 0);

    // Process invoice data
    this.dashboardData.finance.totalInvoices = invoiceData.length;
  }

  generateRecentActivity(): void {
    this.recentActivity = [
      {
        type: 'RFQ',
        title: 'New RFQ Received',
        description: `Latest RFQ on ${this.dashboardData.rfq.latestRfqDate}`,
        date: this.dashboardData.rfq.latestRfqDate,
        icon: '📋',
        color: '#E39774'
      },
      {
        type: 'Purchase',
        title: 'Purchase Order Created',
        description: `Latest PO on ${this.dashboardData.purchase.latestPODate}`,
        date: this.dashboardData.purchase.latestPODate,
        icon: '🛒',
        color: '#326273'
      },
      {
        type: 'Goods',
        title: 'Goods Receipt',
        description: `Latest receipt on ${this.dashboardData.goods.latestReceiptDate}`,
        date: this.dashboardData.goods.latestReceiptDate,
        icon: '📦',
        color: '#f7c6b0'
      },
      {
        type: 'Finance',
        title: 'Payment Received',
        description: `Total paid: ${this.formatCurrency(this.dashboardData.finance.totalPaidAmount)}`,
        date: new Date().toLocaleDateString(),
        icon: '💰',
        color: '#b3c9d1'
      }
    ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }

  formatDate(dateStr: string): string {
    if (!dateStr) return '';
    const timestamp = Number(dateStr.match(/\d+/)?.[0] || '0');
    return new Date(timestamp).toLocaleDateString();
  }

  formatCurrency(value: number): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  }

  // Navigation methods
  navigateToRfq(): void {
    this.router.navigate(['/vendor/vendor-rfq']);
  }

  navigateToPurchase(): void {
    this.router.navigate(['/vendor/vendor-purchase']);
  }

  navigateToGoods(): void {
    this.router.navigate(['/vendor/vendor-goods-receipt']);
  }

  navigateToFinance(): void {
    this.router.navigate(['/vendor/vendor-financial-sheet']);
  }

  getStatusColor(value: number, threshold: number): string {
    return value > threshold ? '#dc3545' : '#28a745';
  }
}
