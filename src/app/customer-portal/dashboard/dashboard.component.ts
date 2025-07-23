import { Component , OnInit,ViewEncapsulation} from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-customer-dashboard',
    standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css','../customer-global.css'],
  encapsulation: ViewEncapsulation.None // Optional if you want styles to leak globally
})
export class DashboardComponent implements OnInit {

  customerName = 'John Anderson';

  // Hardcoded summary cards
  summaryCards = [
    { icon: 'bi-cash-stack', label: 'Total Sales', value: '$12,450', color: '#0d6efd' },
    { icon: 'bi-receipt', label: 'Invoices Due', value: '8', color: '#dc3545' },
    { icon: 'bi-truck', label: 'Deliveries Pending', value: '5', color: '#fd7e14' },
    { icon: 'bi-people', label: 'Active Customers', value: '120', color: '#198754' }
  ];

  // Hardcoded activities
  recentActivities = [
    { icon: 'bi-cart-check', color: '#198754', title: 'New sales order SO001 created', time: '2 hours ago' },
    { icon: 'bi-truck', color: '#fd7e14', title: 'Delivery DEL002 shipped', time: '4 hours ago' },
    { icon: 'bi-credit-card', color: '#0d6efd', title: 'Payment received for INV001', time: '1 day ago' },
    { icon: 'bi-question-circle', color: '#0dcaf0', title: 'New inquiry INQ003 submitted', time: '2 days ago' }
  ];

  ngOnInit(): void {
    this.showChartPlaceholders(); // just placeholder text
  }

  private showChartPlaceholders(): void {
    setTimeout(() => {
      const salesChart = document.getElementById('salesChart') as HTMLCanvasElement;
      const agingChart = document.getElementById('agingChart') as HTMLCanvasElement;

      if (salesChart) {
        const ctx = salesChart.getContext('2d');
        if (ctx) {
          ctx.fillStyle = '#6c757d';
          ctx.font = '16px Inter';
          ctx.textAlign = 'center';
          ctx.fillText('Sales Chart Placeholder', salesChart.width / 2, salesChart.height / 2);
        }
      }

      if (agingChart) {
        const ctx = agingChart.getContext('2d');
        if (ctx) {
          ctx.fillStyle = '#6c757d';
          ctx.font = '16px Inter';
          ctx.textAlign = 'center';
          ctx.fillText('Aging Chart Placeholder', agingChart.width / 2, agingChart.height / 2);
        }
      }
    }, 100);
  }

}
