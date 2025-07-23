export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  customerCode: string;
  region: string;
  taxId: string;
  creditLimit: number;
  registrationDate: Date;
}

export interface SummaryCard {
  icon: string;
  value: string | number;
  label: string;
  color: string;
}

export interface Inquiry {
  id: string;
  date: Date;
  status: 'Active' | 'Pending' | 'Closed';
  subject: string;
  priority: 'High' | 'Medium' | 'Low';
}

export interface SalesOrder {
  orderId: string;
  date: Date;
  amount: number;
  status: 'Pending' | 'Confirmed' | 'Shipped' | 'Delivered';
  items: number;
}

export interface Delivery {
  deliveryNo: string;
  orderId: string;
  date: Date;
  status: 'In Transit' | 'Delivered' | 'Pending';
  trackingNumber: string;
}

export interface Invoice {
  invoiceId: string;
  date: Date;
  amount: number;
  dueDate: Date;
  status: 'Paid' | 'Pending' | 'Overdue';
  paymentTerms: string;
}

export interface Payment {
  paymentId: string;
  invoiceId: string;
  date: Date;
  amount: number;
  method: string;
  status: 'Completed' | 'Processing' | 'Failed';
}

export interface ChartData {
  labels: string[];
  datasets: {
    label: string;
    data: number[];
    backgroundColor?: string[];
    borderColor?: string;
    borderWidth?: number;
  }[];
}