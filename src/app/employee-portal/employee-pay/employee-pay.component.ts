import { Component, OnInit, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Chart } from 'chart.js/auto';

interface Payslip {
  employeeId: string;
  companyCode: string;
  costCenter: string;
  position: string;
  name: string;
  gender: string;
  dob: string;
  nationality: string;
  payScaleGroup: string;
  payScaleLevel: string;
  amount: string;
  wageType: string;
  currency: string;
  workingHours: string;
}

interface SingleEmployeeSummary {
  basicPayThisMonth: number;
  workingHoursThisMonth: number;
  payScaleGroup: string;
  payScaleLevel: string;
  costCenter: string;
}

@Component({
  selector: 'app-employee-pay',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './employee-pay.component.html',
  styleUrl: './employee-pay.component.css'
})
export class EmployeePayComponent implements OnInit, AfterViewInit {

  @ViewChild('lineChart') lineChartRef!: ElementRef;

  payslipData: Payslip[] = [];
  loading: boolean = false;
  error: string = '';

  // Single employee summary data
  singleEmployeeSummary: SingleEmployeeSummary = {
    basicPayThisMonth: 0,
    workingHoursThisMonth: 0,
    payScaleGroup: '',
    payScaleLevel: '',
    costCenter: ''
  };

  // Chart instance
  lineChart: Chart | null = null;

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    const employeeId = localStorage.getItem('employeeId');

    if (!employeeId) {
      this.error = 'No employee ID found in local storage.';
      return;
    }

    this.loading = true;
    this.http.get<any>(`http://localhost:5000/api/employee-pay/${employeeId}`).subscribe({
      next: (res) => {
        this.loading = false;
        if (res.success) {
          // Handle both single object and array of objects
          if (Array.isArray(res.payslip)) {
            this.payslipData = res.payslip;
          } else {
            this.payslipData = [res.payslip]; // Convert single object to array
          }
          this.updateSingleEmployeeSummary();
        } else {
          this.error = 'No data received';
        }
      },
      error: (err) => {
        this.loading = false;
        console.error('Payslip fetch error:', err);
        this.error = 'Error fetching data';
      }
    });
  }

  ngAfterViewInit(): void {
    // Initialize chart after view is ready
    setTimeout(() => {
      if (this.payslipData.length > 0) {
        this.updateChartData();
      }
    }, 100);
  }

  updateSingleEmployeeSummary(): void {
    if (this.payslipData.length > 0) {
      const payslip = this.payslipData[0]; // Get first (and likely only) payslip
      
      this.singleEmployeeSummary = {
        basicPayThisMonth: parseFloat(payslip.amount),
        workingHoursThisMonth: parseFloat(payslip.workingHours),
        payScaleGroup: payslip.payScaleGroup,
        payScaleLevel: payslip.payScaleLevel,
        costCenter: payslip.costCenter
      };
    }
  }

  updateChartData(): void {
    // Destroy existing chart
    if (this.lineChart) {
      this.lineChart.destroy();
    }

    // Line chart data for salary trend (demo data with message)
    const lineCtx = this.lineChartRef.nativeElement.getContext('2d');
    this.lineChart = new Chart(lineCtx, {
      type: 'line',
      data: {
        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
        datasets: [{
          label: 'Salary Trend Over Time',
          data: [this.singleEmployeeSummary.basicPayThisMonth], // Only one data point for demo
          borderColor: '#2F4F6C',
          backgroundColor: 'rgba(47, 79, 108, 0.1)',
          borderWidth: 3,
          tension: 0.4,
          fill: true,
          pointBackgroundColor: '#FFD275',
          pointBorderColor: '#2F4F6C',
          pointBorderWidth: 2,
          pointRadius: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            labels: {
              color: '#2F4F6C',
              font: {
                size: 14,
                weight: 600
              }
            }
          },
          tooltip: {
            callbacks: {
              afterBody: function() {
                return ['Note: Chart will display more data points', 'when multiple months of data are available.'];
              }
            }
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              color: '#2F4F6C',
              callback: function(value) {
                return '$' + value.toLocaleString();
              }
            },
            grid: {
              color: '#E6EEF4'
            }
          },
          x: {
            ticks: {
              color: '#2F4F6C'
            },
            grid: {
              color: '#E6EEF4'
            }
          }
        }
      }
    });
  }

  downloadPayslip(): void {
    const employeeId = localStorage.getItem('employeeId');
    if (!employeeId) {
      this.error = 'No employee ID found in local storage.';
      return;
    }

    const downloadUrl = `http://localhost:5000/api/employee-paypdf/${employeeId}`;
    window.open(downloadUrl, '_blank');
  }

  // Helper method to format pay scale
  getPayScale(payslip: Payslip): string {
    return `${payslip.payScaleGroup} - ${payslip.payScaleLevel}`;
  }

  // Helper method to format amount with currency
  getFormattedAmount(payslip: Payslip): string {
    return `${payslip.amount} ${payslip.currency}`;
  }

  // Helper methods for single employee summary cards
  getBasicPayFormatted(): string {
    return this.singleEmployeeSummary.basicPayThisMonth.toLocaleString('en-US', {
      style: 'currency',
      currency: 'USD'
    });
  }

  getWorkingHoursFormatted(): string {
    return `${this.singleEmployeeSummary.workingHoursThisMonth} hours`;
  }

  getPayScaleFormatted(): string {
    return `${this.singleEmployeeSummary.payScaleGroup} / ${this.singleEmployeeSummary.payScaleLevel}`;
  }

  getCostCenterFormatted(): string {
    return this.singleEmployeeSummary.costCenter;
  }
}
