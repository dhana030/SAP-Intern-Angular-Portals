import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import Chart from 'chart.js/auto';

interface GoodsItem {
  materialDoc: string;
  docYear: string;
  postDate: string;
  entryDate: string;
  poNumber: string;
  poItem: string;
  material: string;
  quantity: string;
  unit: string;
}

@Component({
  selector: 'app-vendor-goods',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './vendor-goods.component.html',
  styleUrl: './vendor-goods.component.css'
})
export class VendorGoodsComponent {
  goodsData: GoodsItem[] = [];
  filteredData: GoodsItem[] = []; // after filters
  pagedData: GoodsItem[] = [];
  currentPage = 1;
  pageSize = 7;
  totalPages = 1;
  loading = true;
  errorMessage = '';

  // Search filter inputs
  searchMaterialDoc = '';
  searchEntryDate = '';
  searchMaterial = '';

  // Chart toggle
  showChartType: 'daily' | 'materialPie' = 'daily';
  chartInstance: any;

  // Summary card data
  totalGoodsReceipts = 0;
  totalQuantityReceived = 0;
  uniqueMaterialsReceived = 0;
  averageQuantityPerReceipt = 0;
  latestReceiptDate = '';

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    const vendorId = localStorage.getItem('VendorId')?.trim();

    if (!vendorId) {
      this.loading = false;
      this.errorMessage = 'VendorId not found in localStorage.';
      return;
    }

    this.fetchGoods(vendorId);
  }

  fetchGoods(vendorId: string) {
    this.loading = true;

    this.http.get<any>(`http://localhost:3000/api/goods/${vendorId}`).subscribe({
      next: (res) => {
        const entries = res?.goods || [];

        this.goodsData = entries.map((item: any) => ({
          materialDoc: item.materialDoc,
          docYear: item.docYear,
          postDate: this.formatDate(item.postDate),
          entryDate: this.formatDate(item.entryDate),
          poNumber: item.poNumber,
          poItem: item.poItem,
          material: item.material,
          quantity: item.quantity,
          unit: item.unit
        }));

        // initially filtered = full data
        this.filteredData = [...this.goodsData];
        console.log('Filtered data ready:', this.filteredData);

        this.totalPages = Math.ceil(this.filteredData.length / this.pageSize);
        this.setPage(1);
        this.calculateSummary();
        this.loading = false;

        this.generateCharts();
      },
      error: (err) => {
        console.error('Error fetching goods data:', err);
        this.errorMessage = 'Failed to load goods receipt data.';
        this.loading = false;
      }
    });
  }

  // Summary card calculations
  calculateSummary() {
    if (!this.goodsData.length) return;

    this.totalGoodsReceipts = this.goodsData.length;
    this.uniqueMaterialsReceived = new Set(this.goodsData.map(item => item.material)).size;
    
    // Calculate total quantity received
    this.totalQuantityReceived = this.goodsData.reduce((sum, item) => {
      let qty = 0;
      if (item.quantity !== undefined && item.quantity !== null) {
        const numericStr = (item.quantity.toString().match(/[\d.]+/) || ['0'])[0];
        qty = parseFloat(numericStr);
      }
      return sum + qty;
    }, 0);

    // Calculate average quantity per receipt
    this.averageQuantityPerReceipt = this.totalQuantityReceived / this.totalGoodsReceipts;

    // Get latest receipt date
    const dates = this.goodsData.map(item => new Date(item.postDate));
    const latestDate = new Date(Math.max(...dates.map(d => d.getTime())));
    this.latestReceiptDate = latestDate.toLocaleDateString();
  }

  formatDate(dateStr: string): string {
    const timestamp = Number(dateStr.match(/\d+/)?.[0] || '0');
    return new Date(timestamp).toLocaleDateString();
  }

  applyFilters() {
    this.filteredData = this.goodsData.filter(row =>
      (!this.searchMaterialDoc || row.materialDoc.toLowerCase().includes(this.searchMaterialDoc.toLowerCase())) &&
      (!this.searchMaterial || row.material.toLowerCase().includes(this.searchMaterial.toLowerCase())) &&
      (!this.searchEntryDate || this.isEntryDateMatch(row.entryDate))
    );

    this.totalPages = Math.ceil(this.filteredData.length / this.pageSize);
    this.setPage(1);
    this.generateCharts();
  }

  setPage(page: number) {
    if (page < 1 || page > this.totalPages) return;
    this.currentPage = page;
    const start = (page - 1) * this.pageSize;
    const end = start + this.pageSize;
    this.pagedData = this.filteredData.slice(start, end);
  }

  get pageNumbers(): number[] {
    return Array(this.totalPages).fill(0).map((_, i) => i + 1);
  }

  toggleChart(type: 'daily' | 'materialPie') {
    this.showChartType = type;
    this.generateCharts();
  }

  // Highlighting methods for search filters
  isMaterialDocMatch(materialDoc: string): boolean {
    if (!this.searchMaterialDoc || this.searchMaterialDoc.trim() === '') return false;
    return materialDoc.toLowerCase().includes(this.searchMaterialDoc.toLowerCase());
  }

  isMaterialMatch(material: string): boolean {
    if (!this.searchMaterial || this.searchMaterial.trim() === '') return false;
    return material.toLowerCase().includes(this.searchMaterial.toLowerCase());
  }

  isEntryDateMatch(entryDate: string): boolean {
    if (!this.searchEntryDate || this.searchEntryDate.trim() === '') return false;
    
    // Convert the formatted date back to a comparable format
    try {
      const entryDateObj = new Date(entryDate);
      const searchDateObj = new Date(this.searchEntryDate);
      
      // Compare only the date part (ignore time)
      return entryDateObj.toDateString() === searchDateObj.toDateString();
    } catch (error) {
      // Fallback to string comparison if date parsing fails
      return entryDate.includes(this.searchEntryDate);
    }
  }

  generateCharts() {
    console.log('✅ generateCharts called, filteredData length =', this.filteredData?.length);

    if (this.chartInstance) {
      this.chartInstance.destroy();
    }

    const ctx = document.getElementById('goodsChart') as HTMLCanvasElement;
    if (!ctx) {
      console.warn('⚠️ Canvas element not found!');
      return;
    }

    if (this.showChartType === 'daily') {
      const dailyData: { [date: string]: number } = {};

      this.filteredData.forEach(row => {
        let qty = 0;
        if (row.quantity !== undefined && row.quantity !== null) {
          const numericStr = (row.quantity.toString().match(/[\d.]+/) || ['0'])[0];
          qty = parseFloat(numericStr);
        }

        console.log('Row quantity raw:', row.quantity, '→ Extracted:', qty);

        dailyData[row.postDate] = (dailyData[row.postDate] || 0) + qty;
      });

      const labels = Object.keys(dailyData);
      const values = Object.values(dailyData);

      console.log('📊 Bar Chart labels:', labels);
      console.log('📊 Bar Chart values:', values);

      this.chartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
          labels,
          datasets: [
            {
              label: 'Quantity Received per Day',
              data: values,
              backgroundColor: '#326273'
            }
          ]
        },
        options: {
          responsive: true,
          plugins: {
            legend: {
              display: false
            }
          },
          aspectRatio: 2.5,
          scales: {
            y: {
              beginAtZero: true,
              grid: {
                color: '#e3e3e3'
              }
            },
            x: {
              grid: {
                color: '#e3e3e3'
              }
            }
          }
        }
      });

    } else if (this.showChartType === 'materialPie') {
      const materialData: { [mat: string]: number } = {};

      this.filteredData.forEach(row => {
        let qty = 0;
        if (row.quantity !== undefined && row.quantity !== null) {
          const numericStr = (row.quantity.toString().match(/[\d.]+/) || ['0'])[0];
          qty = parseFloat(numericStr);
        }

        console.log('🥧 Row material:', row.material, '| raw qty:', row.quantity, '→ Extracted:', qty);

        materialData[row.material] = (materialData[row.material] || 0) + qty;
      });

      const labels = Object.keys(materialData);
      const values = Object.values(materialData);

      console.log('🥧 Pie Chart labels:', labels);
      console.log('🥧 Pie Chart values:', values);

      this.chartInstance = new Chart(ctx, {
        type: 'pie',
        data: {
          labels,
          datasets: [
            {
              data: values,
              backgroundColor: [
                '#E39774',
                '#326273',
                '#f7c6b0',
                '#b3c9d1',
                '#e3ecf0',
                '#254a5d'
              ]
            }
          ]
        },
        options: {
          responsive: true,
          aspectRatio: 2.5,
          plugins: {
            legend: {
              position: 'bottom',
              labels: {
                padding: 10,
                usePointStyle: true
              }
            }
          }
        }
      });
    }
  }
}
