import { Component, OnInit, AfterViewInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import Chart from 'chart.js/auto';

interface LeaveDetail {
  employeeId: string;
  startDate: string;
  endDate: string;
  absenceType: string;
  absenceDays: string;
  reason: string;
  quotaNumber: string;
  quotaStartDate: string;
  quotaEndDate: string;
}

@Component({
  selector: 'app-employee-leave',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './employee-leave.component.html',
  styleUrl: './employee-leave.component.css'
})
export class EmployeeLeaveComponent implements OnInit, AfterViewInit, OnDestroy {

  leaves: LeaveDetail[] = [];
  errorMessage: string = '';
  loading = false;

  // Chart instances
  leaveTrendChart: any;
  leaveTypeChart: any;

  // Summary card data
  totalLeaveTaken = 0;
  leaveTakenThisMonth = 0;
  mostFrequentLeaveType = '';
  latestLeaveTaken = '';

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    const employeeId = localStorage.getItem('employeeId');

    if (!employeeId) {
      this.errorMessage = 'No employee ID found in local storage.';
      return;
    }

    this.loading = true;
    this.http.get<any>(`http://localhost:5000/api/employee-leave/${employeeId}`).subscribe({
      next: (response) => {
        this.loading = false;
        if (response.success) {
          this.leaves = response.leaves;
          this.calculateSummary();
          this.ensureChartsRendered();
        } else {
          this.errorMessage = 'Failed to load leave details.';
        }
      },
      error: (error) => {
        this.loading = false;
        console.error('Leave fetch error:', error);
        this.errorMessage = 'Server error. Try again later.';
      }
    });
  }

  ngAfterViewInit(): void {
    // Initialize charts after view is ready
    setTimeout(() => {
      if (this.leaves.length > 0) {
        this.renderCharts();
      }
    }, 100);
  }

  ngOnDestroy(): void {
    if (this.leaveTrendChart) {
      this.leaveTrendChart.destroy();
    }
    if (this.leaveTypeChart) {
      this.leaveTypeChart.destroy();
    }
  }

  getTypeClass(absenceType: string): string {
    if (!absenceType) return 'type-default';
    
    const type = absenceType.toLowerCase();
    if (type.includes('sick') || type.includes('medical')) return 'type-sick';
    if (type.includes('annual') || type.includes('vacation')) return 'type-annual';
    if (type.includes('personal') || type.includes('casual')) return 'type-personal';
    if (type.includes('maternity') || type.includes('paternity')) return 'type-maternity';
    return 'type-default';
  }

  getTotalDays(): number {
    return this.leaves.reduce((total, leave) => {
      const days = parseInt(leave.absenceDays) || 0;
      return total + days;
    }, 0);
  }

  calculateSummary(): void {
    // Total leave taken
    this.totalLeaveTaken = this.getTotalDays();

    // Leave taken this month
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    this.leaveTakenThisMonth = this.leaves.reduce((total, leave) => {
      const leaveDate = new Date(leave.startDate);
      if (leaveDate.getMonth() === currentMonth && leaveDate.getFullYear() === currentYear) {
        return total + (parseInt(leave.absenceDays) || 0);
      }
      return total;
    }, 0);

    // Most frequent leave type
    const typeCounts: { [key: string]: number } = {};
    this.leaves.forEach(leave => {
      const type = leave.absenceType || 'Unknown';
      typeCounts[type] = (typeCounts[type] || 0) + 1;
    });
    this.mostFrequentLeaveType = Object.keys(typeCounts).reduce((a, b) => 
      typeCounts[a] > typeCounts[b] ? a : b, Object.keys(typeCounts)[0] || 'None'
    );

    // Latest leave taken
    if (this.leaves.length > 0) {
      const sortedLeaves = [...this.leaves].sort((a, b) => 
        new Date(b.startDate).getTime() - new Date(a.startDate).getTime()
      );
      this.latestLeaveTaken = sortedLeaves[0].startDate;
    }
  }

  private ensureChartsRendered(): void {
    if (this.leaves.length > 0 && !this.loading) {
      setTimeout(() => {
        this.renderCharts();
      }, 100);
    }
  }

  renderCharts(): void {
    if (!document.getElementById('leaveTrendChart') || !document.getElementById('leaveTypeChart')) {
      setTimeout(() => {
        this.renderCharts();
      }, 100);
      return;
    }
    
    this.renderLeaveTrendChart();
    this.renderLeaveTypeChart();
  }

  renderLeaveTrendChart(): void {
    const chartElement = document.getElementById('leaveTrendChart');
    if (!chartElement) return;

    if (this.leaveTrendChart) {
      this.leaveTrendChart.destroy();
    }

    // Group by month
    const monthlyData: { [key: string]: number } = {};
    this.leaves.forEach(leave => {
      const date = new Date(leave.startDate);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      monthlyData[monthKey] = (monthlyData[monthKey] || 0) + (parseInt(leave.absenceDays) || 0);
    });

    const labels = Object.keys(monthlyData).sort().map(key => {
      const [year, month] = key.split('-');
      const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 
                         'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      return `${monthNames[parseInt(month) - 1]} ${year}`;
    });
    const data = Object.keys(monthlyData).sort().map(key => monthlyData[key]);

    const ctx = chartElement as HTMLCanvasElement;
    this.leaveTrendChart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels,
        datasets: [{
          label: 'Leave Days',
          data,
          backgroundColor: '#2F4F6C',
          borderColor: '#2F4F6C',
          borderWidth: 2,
          borderRadius: 4,
          borderSkipped: false,
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          title: {
            display: true,
            text: 'Leave Days Over Time',
            color: '#2F4F6C',
            font: { size: 16, weight: 'bold' }
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              color: '#2F4F6C',
              font: { size: 12 }
            },
            grid: { color: 'rgba(47, 79, 108, 0.1)' }
          },
          x: {
            ticks: {
              color: '#2F4F6C',
              font: { size: 11 },
              maxRotation: 45,
              minRotation: 0
            },
            grid: { color: 'rgba(47, 79, 108, 0.1)' }
          }
        }
      }
    });
  }

  renderLeaveTypeChart(): void {
    const chartElement = document.getElementById('leaveTypeChart');
    if (!chartElement) return;

    if (this.leaveTypeChart) {
      this.leaveTypeChart.destroy();
    }

    // Count leave types
    const typeCounts: { [key: string]: number } = {};
    this.leaves.forEach(leave => {
      const type = leave.absenceType || 'Unknown';
      typeCounts[type] = (typeCounts[type] || 0) + 1;
    });

    const labels = Object.keys(typeCounts);
    const data = Object.values(typeCounts);
    const colors = ['#2F4F6C', '#FFD275', '#E6EEF4', '#B8C6D1', '#6c757d'];

    const ctx = chartElement as HTMLCanvasElement;
    this.leaveTypeChart = new Chart(ctx, {
      type: 'pie',
      data: {
        labels,
        datasets: [{
          data,
          backgroundColor: colors.slice(0, labels.length),
          borderColor: '#FFFFFF',
          borderWidth: 2
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              color: '#2F4F6C',
              font: { size: 12 }
            }
          },
          title: {
            display: true,
            text: 'Leave Type Distribution',
            color: '#2F4F6C',
            font: { size: 16, weight: 'bold' }
          }
        }
      }
    });
  }
  
}
