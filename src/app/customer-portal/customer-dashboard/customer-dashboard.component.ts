import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';

interface DashboardSummary {
  sales: {
    totalOrders: number;
    totalValue: number;
    uniqueMaterials: number;
    topOrderType: string;
    currency: string;
  };
  inquiry: {
    totalInquiries: number;
    totalNetValue: number;
    latestInquiryDate: string;
    currency: string;
  };
  delivery: {
    totalDeliveries: number;
    totalQuantity: number;
    latestDeliveryDate: string;
    deliveryTypes: string[];
  };
  aging: {
    totalInvoices: number;
    totalNetValue: number;
    averageAgingDays: number;
    currency: string;
  };
  invoice: {
    totalInvoices: number;
    totalNetValue: number;
    totalQuantity: number;
    currency: string;
  };
  overallSales: {
    totalDocuments: number;
    totalOrderValue: number;
    totalBilledAmount: number;
    currency: string;
  };
}

interface RecentActivity {
  type: 'sales' | 'inquiry' | 'delivery' | 'aging' | 'invoice' | 'overall';
  title: string;
  value: string;
  date: string;
  icon: string;
  color: string;
}

@Component({
  selector: 'app-customer-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './customer-dashboard.component.html',
  styleUrl: './customer-dashboard.component.css'
})
export class CustomerDashboardComponent implements OnInit, OnDestroy {
  dashboardData: DashboardSummary | null = null;
  recentActivity: RecentActivity[] = [];
  customerId: string = '';
  loading = false;
  errorMessage = '';
  private refreshInterval: any;

  constructor(
    private http: HttpClient,
    private router: Router
  ) {}

  ngOnInit(): void {
    const storedId = localStorage.getItem('customerId');
    if (storedId) {
      this.customerId = storedId;
      this.loadDashboardData();
      // Refresh data every 5 minutes
      this.refreshInterval = setInterval(() => {
        this.loadDashboardData();
      }, 5 * 60 * 1000);
    } else {
      this.errorMessage = 'Customer ID not found. Please login again.';
    }
  }

  ngOnDestroy(): void {
    if (this.refreshInterval) {
      clearInterval(this.refreshInterval);
    }
  }

  loadDashboardData(): void {
    this.loading = true;
    this.errorMessage = '';

    // Make parallel API calls to all endpoints
    Promise.all([
      this.fetchSalesData(),
      this.fetchInquiryData(),
      this.fetchDeliveryData(),
      this.fetchAgingData(),
      this.fetchInvoiceData(),
      this.fetchOverallSalesData()
    ]).then(([sales, inquiry, delivery, aging, invoice, overallSales]) => {
      this.dashboardData = {
        sales,
        inquiry,
        delivery,
        aging,
        invoice,
        overallSales
      };
      this.generateRecentActivity();
      this.loading = false;
    }).catch(error => {
      this.loading = false;
      this.errorMessage = 'Failed to load dashboard data. Please try again.';
      console.error('Dashboard loading error:', error);
    });
  }

  private async fetchSalesData(): Promise<any> {
    try {
      const response = await this.http.post<any>('http://localhost:4000/api/sales', { customerId: this.customerId }).toPromise();
      if (response.success && response.sales) {
        const sales = response.sales;
        return {
          totalOrders: sales.length,
          totalValue: sales.reduce((sum: number, item: any) => sum + (parseFloat(item.netValue) || 0), 0),
          uniqueMaterials: new Set(sales.map((item: any) => item.materialNo)).size,
          topOrderType: this.getTopOrderType(sales),
          currency: sales[0]?.currency || 'N/A'
        };
      }
      return this.getDefaultSalesData();
    } catch (error) {
      console.error('Sales fetch error:', error);
      return this.getDefaultSalesData();
    }
  }

  private async fetchInquiryData(): Promise<any> {
    try {
      const response = await this.http.post<any>('http://localhost:4000/api/inquiry', { customerId: this.customerId }).toPromise();
      if (response.success && response.inquiries) {
        const inquiries = response.inquiries;
        return {
          totalInquiries: inquiries.length,
          totalNetValue: inquiries.reduce((sum: number, item: any) => sum + (parseFloat(item.netValue) || 0), 0),
          latestInquiryDate: this.getLatestDate(inquiries.map((item: any) => item.createdOn)),
          currency: inquiries[0]?.currency || 'N/A'
        };
      }
      return this.getDefaultInquiryData();
    } catch (error) {
      console.error('Inquiry fetch error:', error);
      return this.getDefaultInquiryData();
    }
  }

  private async fetchDeliveryData(): Promise<any> {
    try {
      const response = await this.http.post<any>('http://localhost:4000/api/delivery', { customerId: this.customerId }).toPromise();
      if (response.success && response.deliveries) {
        const deliveries = response.deliveries;
        return {
          totalDeliveries: deliveries.length,
          totalQuantity: deliveries.reduce((sum: number, item: any) => sum + (parseFloat(item.quantity) || 0), 0),
          latestDeliveryDate: this.getLatestDate(deliveries.map((item: any) => item.createdDate)),
          deliveryTypes: [...new Set(deliveries.map((item: any) => item.type))]
        };
      }
      return this.getDefaultDeliveryData();
    } catch (error) {
      console.error('Delivery fetch error:', error);
      return this.getDefaultDeliveryData();
    }
  }

  private async fetchAgingData(): Promise<any> {
    try {
      const response = await this.http.post<any>('http://localhost:4000/api/aging', { customerId: this.customerId }).toPromise();
      if (response.success && response.aging) {
        const aging = response.aging;
        return {
          totalInvoices: aging.length,
          totalNetValue: aging.reduce((sum: number, item: any) => sum + (parseFloat(item.netValue) || 0), 0),
          averageAgingDays: aging.reduce((sum: number, item: any) => sum + (parseInt(item.agingDays) || 0), 0) / aging.length || 0,
          currency: aging[0]?.currency || 'N/A'
        };
      }
      return this.getDefaultAgingData();
    } catch (error) {
      console.error('Aging fetch error:', error);
      return this.getDefaultAgingData();
    }
  }

  private async fetchInvoiceData(): Promise<any> {
    try {
      const response = await this.http.post<any>('http://localhost:4000/api/invoice', { customerId: this.customerId }).toPromise();
      if (response.success && response.invoices) {
        const invoices = response.invoices;
        return {
          totalInvoices: invoices.length,
          totalNetValue: invoices.reduce((sum: number, item: any) => sum + (parseFloat(item.netValue) || 0), 0),
          totalQuantity: invoices.reduce((sum: number, item: any) => sum + (parseFloat(item.quantity) || 0), 0),
          currency: invoices[0]?.currency || 'N/A'
        };
      }
      return this.getDefaultInvoiceData();
    } catch (error) {
      console.error('Invoice fetch error:', error);
      return this.getDefaultInvoiceData();
    }
  }

  private async fetchOverallSalesData(): Promise<any> {
    try {
      const response = await this.http.post<any>('http://localhost:4000/api/overall-sales', { customerId: this.customerId }).toPromise();
      if (response.success && response.overallSales) {
        const overallSales = response.overallSales;
        return {
          totalDocuments: overallSales.length,
          totalOrderValue: overallSales.reduce((sum: number, item: any) => sum + (parseFloat(item.totalOrderValue) || 0), 0),
          totalBilledAmount: overallSales.reduce((sum: number, item: any) => sum + (parseFloat(item.totalBilled) || 0), 0),
          currency: overallSales[0]?.currency || 'N/A'
        };
      }
      return this.getDefaultOverallSalesData();
    } catch (error) {
      console.error('Overall sales fetch error:', error);
      return this.getDefaultOverallSalesData();
    }
  }

  // Helper methods
  private getTopOrderType(sales: any[]): string {
    const orderTypeCounts: { [key: string]: number } = {};
    sales.forEach(item => {
      const type = item.orderType || 'Unknown';
      orderTypeCounts[type] = (orderTypeCounts[type] || 0) + 1;
    });
    return Object.keys(orderTypeCounts).reduce((a, b) => 
      orderTypeCounts[a] > orderTypeCounts[b] ? a : b, 'N/A');
  }

  private getLatestDate(dates: string[]): string {
    if (!dates.length) return 'N/A';
    return dates.sort().pop() || 'N/A';
  }

  private generateRecentActivity(): void {
    this.recentActivity = [];
    
    if (this.dashboardData) {
      // Add recent activities based on available data
      if (this.dashboardData.sales.totalOrders > 0) {
        this.recentActivity.push({
          type: 'sales',
          title: 'Sales Orders',
          value: `${this.dashboardData.sales.totalOrders} orders`,
          date: 'Today',
          icon: '📦',
          color: '#f58979'
        });
      }

      if (this.dashboardData.invoice.totalInvoices > 0) {
        this.recentActivity.push({
          type: 'invoice',
          title: 'Invoices',
          value: `${this.dashboardData.invoice.totalInvoices} invoices`,
          date: 'Today',
          icon: '📄',
          color: '#4CAF50'
        });
      }

      if (this.dashboardData.delivery.totalDeliveries > 0) {
        this.recentActivity.push({
          type: 'delivery',
          title: 'Deliveries',
          value: `${this.dashboardData.delivery.totalDeliveries} deliveries`,
          date: 'Today',
          icon: '🚚',
          color: '#2196F3'
        });
      }

      if (this.dashboardData.aging.totalInvoices > 0) {
        this.recentActivity.push({
          type: 'aging',
          title: 'Aging',
          value: `${this.dashboardData.aging.averageAgingDays.toFixed(1)} avg days`,
          date: 'Today',
          icon: '⏰',
          color: '#FF9800'
        });
      }
    }
  }

  // Default data methods
  private getDefaultSalesData() {
    return { totalOrders: 0, totalValue: 0, uniqueMaterials: 0, topOrderType: 'N/A', currency: 'N/A' };
  }

  private getDefaultInquiryData() {
    return { totalInquiries: 0, totalNetValue: 0, latestInquiryDate: 'N/A', currency: 'N/A' };
  }

  private getDefaultDeliveryData() {
    return { totalDeliveries: 0, totalQuantity: 0, latestDeliveryDate: 'N/A', deliveryTypes: [] };
  }

  private getDefaultAgingData() {
    return { totalInvoices: 0, totalNetValue: 0, averageAgingDays: 0, currency: 'N/A' };
  }

  private getDefaultInvoiceData() {
    return { totalInvoices: 0, totalNetValue: 0, totalQuantity: 0, currency: 'N/A' };
  }

  private getDefaultOverallSalesData() {
    return { totalDocuments: 0, totalOrderValue: 0, totalBilledAmount: 0, currency: 'N/A' };
  }

  // Navigation methods
  navigateToSales(): void {
    this.router.navigate(['/customer', 'customer-sales']);
  }
  
  navigateToInquiry(): void {
    this.router.navigate(['/customer', 'customer-inquiry']);
  }
  
  navigateToDelivery(): void {
    this.router.navigate(['/customer', 'customer-delivery']);
  }
  
  navigateToAging(): void {
    this.router.navigate(['/customer', 'customer-finance', 'aging']);
  }
  
  navigateToInvoice(): void {
    this.router.navigate(['/customer', 'customer-finance', 'invoice']);
  }
  
  navigateToOverallSales(): void {
    this.router.navigate(['/customer', 'customer-finance', 'overall-sales']);
  }

  // Utility methods
  formatCurrency(value: number, currency: string): string {
    const currencySymbols: { [key: string]: string } = {
      'EUR': '€',
      'USD': '$',
      'INR': '₹',
      'GBP': '£'
    };
    
    const symbol = currencySymbols[currency] || currency;
    return `${symbol}${value.toFixed(2)}`;
  }

  getStatusColor(value: number, threshold: number): string {
    if (value === 0) return '#6c757d';
    if (value >= threshold) return '#28a745';
    if (value >= threshold * 0.7) return '#ffc107';
    return '#dc3545';
  }
}
