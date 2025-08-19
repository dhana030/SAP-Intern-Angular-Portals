import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { NgChartsModule } from 'ng2-charts';
import { ChartConfiguration, ChartData } from 'chart.js';
import Chart from 'chart.js/auto';

@Component({
  selector: 'app-vendor-invoice',
  standalone: true,
  imports: [CommonModule, FormsModule, NgChartsModule],
  templateUrl: './vendor-invoice.component.html',
  styleUrl: './vendor-invoice.component.css'
})
export class VendorInvoiceComponent implements OnChanges {

  @Input() vendorId!: string;

  invoiceData: any[] = [];
  filteredData: any[] = [];
  pagedData: any[] = [];    // current page data
  currentPage = 1;
  pageSize = 7;              // 7 rows per page
  totalPages = 1;
  loading = true;
  errorMessage = '';

  // ✅ Summary
  totalInvoiceAmount = 0;
  avgInvoiceValue = 0;
  totalInvoiceCount = 0;
  topPO = ''; // Most used PO number

  // ✅ Filters
  searchInvoiceNo = '';

  // Chart-related properties (commented out for now)
  /*
  invoiceAmountTrend!: ChartData<'line'>;
  poWiseChart!: ChartData<'bar'>;

  lineChartOptions: ChartConfiguration['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { 
        display: false,
        labels: {
          font: {
            size: 12,
            weight: 'bold'
          }
        }
      },
      title: { 
        display: true, 
        text: 'Invoice Amount Trend',
        font: {
          size: 16,
          weight: 'bold'
        }
      }
    },
    scales: {
      x: {
        ticks: {
          font: {
            size: 12,
            weight: 'bold'
          }
        }
      },
      y: {
        ticks: {
          font: {
            size: 12,
            weight: 'bold'
          }
        }
      }
    }
  };
  
  barChartOptions: ChartConfiguration['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { 
        display: false,
        labels: {
          font: {
            size: 12,
            weight: 'bold'
          }
        }
      },
      title: { 
        display: true, 
        text: 'PO-wise Invoice Count',
        font: {
          size: 16,
          weight: 'bold'
        }
      }
    },
    scales: {
      x: {
        ticks: {
          font: {
            size: 12,
            weight: 'bold'
          }
        }
      },
      y: {
        ticks: {
          font: {
            size: 12,
            weight: 'bold'
          }
        }
      }
    }
  };
  */

  invoiceAmountTrendChart: any;
  topPOBarChart: any;

  constructor(private http: HttpClient) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['vendorId'] && this.vendorId) {
      this.fetchInvoiceData();
    }
  }

  ngOnInit(): void {}

  fetchInvoiceData() {
    this.loading = true;
    this.http.get<any>(`http://localhost:3000/api/invoices/${this.vendorId}`).subscribe({
      next: (res) => {
        const entries = res?.invoices || [];
        this.invoiceData = entries.map((item: any) => ({
          vendorId: item.vendorId,
          invoiceNo: item.invoiceNo,
          invoiceDate: this.formatDate(item.invoiceDate),
          totalAmount: parseFloat(item.totalAmount),
          currency: item.currency,
          paymentTerms: item.paymentTerms,
          poNo: item.poNo,
          poItem: item.poItem,
          materialNo: item.materialNo,
          description: item.description,
          quantity: parseFloat(item.quantity),
          unitPrice: parseFloat(item.unitPrice),
          unit: item.unit
        }));

        this.filteredData = [...this.invoiceData];
        this.totalPages = Math.ceil(this.filteredData.length / this.pageSize);
        this.setPage(1);
        this.calculateSummary();
        this.renderCharts(); // <-- render charts after data loads
        this.loading = false;
      },
      error: (err) => {
        console.error('Invoice fetch error', err);
        this.errorMessage = 'Failed to load invoice data.';
        this.loading = false;
      }
    });
  }

  formatDate(dateStr: string): string {
    const timestamp = Number(dateStr.match(/\d+/)?.[0] || '0');
    return new Date(timestamp).toLocaleDateString();
  }

  // ✅ Filter by invoice number
  applySearch() {
    if (!this.searchInvoiceNo) {
      this.filteredData = [...this.invoiceData];
    } else {
      const search = this.searchInvoiceNo.toLowerCase();
      this.filteredData = this.invoiceData.filter(inv =>
        inv.invoiceNo.toLowerCase().includes(search)
      );
    }
    this.totalPages = Math.ceil(this.filteredData.length / this.pageSize);
    this.setPage(1);
    this.calculateSummary();
    this.renderCharts(); // <-- render charts after filtering
  }

  setPage(page: number) {
    if (page < 1 || page > this.totalPages) return;
    this.currentPage = page;
    const start = (page - 1) * this.pageSize;
    const end = start + this.pageSize;
    this.pagedData = this.filteredData.slice(start, end);
    this.renderCharts(); // <-- render charts after paginating
  }

  get pageNumbers(): number[] {
    return Array(this.totalPages).fill(0).map((_, i) => i + 1);
  }

  // ✅ Summary cards
  calculateSummary() {
    if (!this.filteredData.length) {
      this.totalInvoiceAmount = 0;
      this.avgInvoiceValue = 0;
      this.totalInvoiceCount = 0;
      this.topPO = '';
      return;
    }

    this.totalInvoiceAmount = this.filteredData.reduce((sum, e) => sum + e.totalAmount, 0);
    this.totalInvoiceCount = this.filteredData.length;
    this.avgInvoiceValue = Number((this.totalInvoiceAmount / this.totalInvoiceCount).toFixed(2));

    // Most frequent PO
    const poMap: Record<string, number> = {};
    this.filteredData.forEach(e => {
      poMap[e.poNo] = (poMap[e.poNo] || 0) + 1;
    });
    this.topPO = Object.keys(poMap).reduce((a, b) => poMap[a] > poMap[b] ? a : b);
  }

  // ✅ Charts
  /*
  prepareCharts() {
    // 🔹 Invoice Trend (by Date)
    const dateMap: Record<string, number> = {};
    this.filteredData.forEach(e => {
      const d = e.invoiceDate;
      dateMap[d] = (dateMap[d] || 0) + e.totalAmount;
    });

    const sortedDates = Object.keys(dateMap).sort((a, b) => new Date(a).getTime() - new Date(b).getTime());

    this.invoiceAmountTrend = {
      labels: sortedDates,
      datasets: [
        {
          label: 'Invoice Amount',
          data: sortedDates.map(d => dateMap[d]),
          borderColor: '#326273',
          backgroundColor: 'rgba(50, 98, 115, 0.2)',
          fill: true,
          tension: 0.3
        }
      ]
    };

    // 🔹 PO-wise Invoice Count
    const poMap: Record<string, number> = {};
    this.filteredData.forEach(e => {
      poMap[e.poNo] = (poMap[e.poNo] || 0) + 1;
    });

    const topPOs = Object.entries(poMap).sort((a, b) => b[1] - a[1]).slice(0, 5); // top 5
    const poLabels = topPOs.map(e => e[0]);
    const poCounts = topPOs.map(e => e[1]);

    this.poWiseChart = {
      labels: poLabels,
      datasets: [
        {
          label: 'Invoice Count',
          data: poCounts,
          backgroundColor: ['#326273', '#E39774', '#b3c9d1', '#fbe3d3', '#e3ecf0']
        }
      ]
    };
  }
  */

  renderCharts() {
    // Destroy previous charts if they exist
    if (this.invoiceAmountTrendChart) {
      this.invoiceAmountTrendChart.destroy();
    }
    if (this.topPOBarChart) {
      this.topPOBarChart.destroy();
    }

    // --- Bar Chart: Total Invoice Amount per PO Number ---
    const poAmountMap: Record<string, number> = {};
    this.filteredData.forEach(e => {
      poAmountMap[e.poNo] = (poAmountMap[e.poNo] || 0) + e.totalAmount;
    });
    const poAmountEntries = Object.entries(poAmountMap).sort((a, b) => b[1] - a[1]);
    const poAmountLabels = poAmountEntries.map(e => e[0]);
    const poAmountData = poAmountEntries.map(e => e[1]);

    const ctx1 = (document.getElementById('poAmountBarChart') as HTMLCanvasElement)?.getContext('2d');
    if (ctx1) {
      this.invoiceAmountTrendChart = new Chart(ctx1, {
        type: 'bar',
        data: {
          labels: poAmountLabels,
          datasets: [{
            label: 'Total Invoice Amount',
            data: poAmountData,
            backgroundColor: poAmountLabels.map((_, i) => [
              '#326273', '#E39774', '#b3c9d1', '#fbe3d3', '#e3ecf0', '#FFD275', '#4A6B8A'
            ][i % 7])
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            title: { display: false }
          },
          layout: {
            padding: { bottom: 30 }
          },
          scales: {
            x: {
              ticks: {
                color: '#326273',
                font: { weight: 'bold' },
                maxRotation: 45,
                minRotation: 45,
                autoSkip: false
              }
            },
            y: {
              ticks: {
                color: '#326273',
                font: { weight: 'bold' }
              }
            }
          }
        }
      });
    }

    // --- Bar Chart: Top 5 Purchase Orders Used ---
    const poMap: Record<string, number> = {};
    this.filteredData.forEach(e => {
      poMap[e.poNo] = (poMap[e.poNo] || 0) + 1;
    });
    const topPOs = Object.entries(poMap).sort((a, b) => b[1] - a[1]).slice(0, 5);
    const poLabels = topPOs.map(e => e[0]);
    const poCounts = topPOs.map(e => e[1]);

    const ctx2 = (document.getElementById('topPOBarChart') as HTMLCanvasElement)?.getContext('2d');
    if (ctx2) {
      this.topPOBarChart = new Chart(ctx2, {
        type: 'bar',
        data: {
          labels: poLabels,
          datasets: [{
            label: 'Invoice Count',
            data: poCounts,
            backgroundColor: ['#326273', '#E39774', '#b3c9d1', '#fbe3d3', '#e3ecf0']
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            title: { display: false }
          },
          layout: {
            padding: { bottom: 30 }
          },
          scales: {
            x: {
              ticks: {
                color: '#326273',
                font: { weight: 'bold' },
                maxRotation: 45,
                minRotation: 45,
                autoSkip: false
              }
            },
            y: {
              ticks: {
                color: '#326273',
                font: { weight: 'bold' }
              }
            }
          }
        }
      });
    }
  }

  // Helper for highlighting filtered invoiceNo
  isInvoiceNoMatch(invoiceNo: string): boolean {
    if (!this.searchInvoiceNo || this.searchInvoiceNo.trim() === '') return false;
    return invoiceNo.toLowerCase().includes(this.searchInvoiceNo.toLowerCase());
  }


  downloadPDF(belnr: string) {
    this.http.get<any>(`http://localhost:3000/api/invoice-pdf/${belnr}`).subscribe({
      next: (res) => {
        const base64 = res.pdfBase64;
        const binary = atob(base64.replace(/\s/g, ''));
        const len = binary.length;
        const bytes = new Uint8Array(len);
  
        for (let i = 0; i < len; i++) {
          bytes[i] = binary.charCodeAt(i);
        }
  
        const blob = new Blob([bytes], { type: 'application/pdf' });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `Invoice_${belnr}.pdf`;
        link.click();
        window.URL.revokeObjectURL(url);
      },
      error: (err) => {
        console.error('Failed to download invoice PDF:', err);
        alert('Failed to download invoice PDF');
      }
    });
  }
  

}
