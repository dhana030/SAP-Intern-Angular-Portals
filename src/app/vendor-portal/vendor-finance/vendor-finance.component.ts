import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-vendor-finance',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './vendor-finance.component.html',
  styleUrl: './vendor-finance.component.css'
})
export class VendorFinanceComponent implements OnInit{

  activeTab: string = 'invoice'; // default tab

  // === INVOICE DATA ===
  invoiceData: any[] = [];
  invoicePaged: any[] = [];
  invoicePage = 1;
  invoiceTotalPages = 1;

  // === AGING DATA ===
  agingData: any[] = [];
  agingPaged: any[] = [];
  agingPage = 1;
  agingTotalPages = 1;

  // === MEMO DATA ===
  memoData: any[] = [];
  memoPaged: any[] = [];
  memoPage = 1;
  memoTotalPages = 1;

  pageSize = 7;  // ✅ 7 rows per page
  loading = true;
  errorMessage = '';

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    const vendorId = localStorage.getItem('VendorId')?.trim();
    if (!vendorId) {
      this.loading = false;
      this.errorMessage = 'VendorId not found in localStorage.';
      return;
    }

    this.fetchInvoices(vendorId);
    this.fetchAging(vendorId);
    this.fetchMemos(vendorId);
  }

  // ✅ Fetch Invoice Data
  fetchInvoices(vendorId: string) {
    this.http.get<any>(`http://localhost:3000/api/invoices/${vendorId}`).subscribe({
      next: (res) => {
        const entries = res?.invoices || [];
        this.invoiceData = entries.map((item: any) => ({
          invoiceNo: item.invoiceNo,
          invoiceDate: item.invoiceDate,
          totalAmount: item.totalAmount,
          currency: item.currency,
          paymentTerms: item.paymentTerms,
          poNo: item.poNo,
          poItem: item.poItem,
          materialNo: item.materialNo,
          description: item.description,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          unit: item.unit
        }));
        this.invoiceTotalPages = Math.ceil(this.invoiceData.length / this.pageSize);
        this.setInvoicePage(1);
      },
      error: (err) => {
        console.error('Error fetching invoices:', err);
        this.errorMessage = 'Failed to load invoices.';
      }
    });
  }

  // ✅ Fetch Aging Data
  fetchAging(vendorId: string) {
    this.http.get<any>(`http://localhost:3000/api/aging/${vendorId}`).subscribe({
      next: (res) => {
        const entries = res?.aging || [];
        this.agingData = entries.map((entry: any) => ({
          paymentDoc: entry.paymentDoc,
          docYear: entry.docYear,
          paymentDate: entry.paymentDate,
          entryDate: entry.entryDate,
          amountPaid: entry.amountPaid,
          currency: entry.currency,
          clearingDoc: entry.clearingDoc,
          refDocNo: entry.refDocNo,
          dueDate: entry.dueDate,
          aging: entry.aging
        }));
        this.agingTotalPages = Math.ceil(this.agingData.length / this.pageSize);
        this.setAgingPage(1);
      },
      error: (err) => {
        console.error('Error fetching aging:', err);
        this.errorMessage = 'Failed to load aging data.';
      }
    });
  }

  // ✅ Fetch Memo Data
  fetchMemos(vendorId: string) {
    this.http.get<any>(`http://localhost:3000/api/memo/${vendorId}`).subscribe({
      next: (res) => {
        const entries = res?.memo || [];
        this.memoData = entries.map((entry: any) => ({
          memoDoc: entry.memoDoc,
          docYear: entry.docYear,
          postingDate: entry.postingDate,
          entryDate: entry.entryDate,
          memoType: entry.memoType,
          amount: entry.amount,
          currency: entry.currency,
          referenceDocNo: entry.referenceDocNo,
          docType: entry.docType,
          companyCode: entry.companyCode
        }));
        this.memoTotalPages = Math.ceil(this.memoData.length / this.pageSize);
        this.setMemoPage(1);
      },
      error: (err) => {
        console.error('Error fetching memos:', err);
        this.errorMessage = 'Failed to load memo data.';
      }
    });
  }

  // === Pagination for each table ===
  setInvoicePage(page: number) {
    if (page < 1 || page > this.invoiceTotalPages) return;
    this.invoicePage = page;
    const start = (page - 1) * this.pageSize;
    const end = start + this.pageSize;
    this.invoicePaged = this.invoiceData.slice(start, end);
  }

  setAgingPage(page: number) {
    if (page < 1 || page > this.agingTotalPages) return;
    this.agingPage = page;
    const start = (page - 1) * this.pageSize;
    const end = start + this.pageSize;
    this.agingPaged = this.agingData.slice(start, end);
  }

  setMemoPage(page: number) {
    if (page < 1 || page > this.memoTotalPages) return;
    this.memoPage = page;
    const start = (page - 1) * this.pageSize;
    const end = start + this.pageSize;
    this.memoPaged = this.memoData.slice(start, end);
  }

  get invoicePages(): number[] {
    return Array(this.invoiceTotalPages).fill(0).map((_, i) => i + 1);
  }
  get agingPages(): number[] {
    return Array(this.agingTotalPages).fill(0).map((_, i) => i + 1);
  }
  get memoPages(): number[] {
    return Array(this.memoTotalPages).fill(0).map((_, i) => i + 1);
  }

  // ✅ Tab Switch
  switchTab(tab: string) {
    this.activeTab = tab;
  }

}
