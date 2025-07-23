import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-financial-sheet',
  standalone : true,
  imports: [CommonModule],
  templateUrl: './financial-sheet.component.html',
  styleUrls : ['./financial-sheet.component.css']
})
export class FinancialSheetComponent {

  activeTab = 'invoices';

  // Dummy static data for UI
  invoices = [
    { invoiceId: 'INV001', date: '2024-01-01', amount: 1200, dueDate: '2024-01-15', paymentTerms: 'Net 15', status: 'Paid' },
    { invoiceId: 'INV002', date: '2024-02-01', amount: 950, dueDate: '2024-02-15', paymentTerms: 'Net 15', status: 'Pending' },
    { invoiceId: 'INV003', date: '2024-03-01', amount: 500, dueDate: '2024-03-10', paymentTerms: 'Net 10', status: 'Overdue' }
  ];

  payments = [
    { paymentId: 'PAY001', invoiceId: 'INV001', date: '2024-01-10', amount: 1200, method: 'Bank Transfer', status: 'Completed' },
    { paymentId: 'PAY002', invoiceId: 'INV002', date: '2024-02-12', amount: 500, method: 'Credit Card', status: 'Processing' }
  ];

  creditDebitMemos = [
    { id: 'CM001', type: 'Credit', date: '2024-01-10', amount: 500, reason: 'Product Return', status: 'Applied' },
    { id: 'DM001', type: 'Debit', date: '2024-01-08', amount: 150, reason: 'Service Charge', status: 'Applied' }
  ];

  // Dummy UI helpers
  getInvoiceStatusClass(status: string): string {
    return status === 'Paid'
      ? 'status-active'
      : status === 'Overdue'
      ? 'status-badge'
      : 'status-pending';
  }

  getPaymentStatusClass(status: string): string {
    return status === 'Completed'
      ? 'status-active'
      : status === 'Failed'
      ? 'status-badge'
      : 'status-pending';
  }

}
