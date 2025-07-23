import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-sales-data',
  standalone : true ,
  imports: [CommonModule],
  templateUrl: './sales-data.component.html',
  styleUrls : ['./sales-data.component.css']
})
export class SalesDataComponent {
  activeTab = 'inquiries';

  // Dummy inquiries data
  inquiries = [
    { id: 'INQ001', date: '2024-01-10', subject: 'Price Inquiry', priority: 'High', status: 'Active' },
    { id: 'INQ002', date: '2024-02-05', subject: 'Stock Availability', priority: 'Medium', status: 'Pending' },
    { id: 'INQ003', date: '2024-02-20', subject: 'Discount Request', priority: 'Low', status: 'Closed' }
  ];

  // Dummy sales orders
  salesOrders = [
    { orderId: 'SO001', date: '2024-01-15', amount: 1200, items: 5, status: 'Confirmed' },
    { orderId: 'SO002', date: '2024-02-12', amount: 750, items: 3, status: 'Pending' },
    { orderId: 'SO003', date: '2024-03-01', amount: 2200, items: 8, status: 'Closed' }
  ];

  // Dummy deliveries
  deliveries = [
    { deliveryNo: 'DL001', orderId: 'SO001', date: '2024-01-20', trackingNumber: 'TRK12345', status: 'Delivered' },
    { deliveryNo: 'DL002', orderId: 'SO002', date: '2024-02-15', trackingNumber: 'TRK67890', status: 'Shipped' },
    { deliveryNo: 'DL003', orderId: 'SO003', date: '2024-03-05', trackingNumber: 'TRK98765', status: 'In Transit' }
  ];

  // Status color mapping for UI badges
  getStatusClass(status: string): string {
    const statusMap: { [key: string]: string } = {
      'Active': 'status-active',
      'Pending': 'status-pending',
      'Closed': 'status-completed',
      'Confirmed': 'status-active',
      'Shipped': 'status-pending',
      'Delivered': 'status-completed',
      'In Transit': 'status-pending'
    };
    return statusMap[status] || 'status-pending';
  }

}
