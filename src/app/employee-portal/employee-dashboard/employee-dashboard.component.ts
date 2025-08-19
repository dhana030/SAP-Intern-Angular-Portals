import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';

interface LeaveData {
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

interface PayData {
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

interface DashboardSummary {
  totalLeaveTaken: number;
  leaveThisMonth: number;
  mostFrequentLeaveType: string;
  latestLeave: LeaveData | null;
  basicPayThisMonth: number;
  workingHoursThisMonth: number;
  payScaleGroup: string;
  payScaleLevel: string;
  costCenter: string;
  employeeName: string;
}

@Component({
  selector: 'app-employee-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './employee-dashboard.component.html',
  styleUrl: './employee-dashboard.component.css'
})
export class EmployeeDashboardComponent implements OnInit {
  
  leaveData: LeaveData[] = [];
  payData: PayData | null = null;
  dashboardSummary: DashboardSummary = {
    totalLeaveTaken: 0,
    leaveThisMonth: 0,
    mostFrequentLeaveType: '',
    latestLeave: null,
    basicPayThisMonth: 0,
    workingHoursThisMonth: 0,
    payScaleGroup: '',
    payScaleLevel: '',
    costCenter: '',
    employeeName: ''
  };
  
  loading: boolean = false;
  error: string = '';

  constructor(
    private http: HttpClient,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadDashboardData();
  }

  loadDashboardData(): void {
    const employeeId = localStorage.getItem('employeeId');
    
    if (!employeeId) {
      this.error = 'No employee ID found in local storage.';
      return;
    }

    this.loading = true;
    
    // Load leave data
    this.http.get<any>(`http://localhost:5000/api/employee-leave/${employeeId}`).subscribe({
      next: (res) => {
        if (res.success && res.leaves) {
          this.leaveData = Array.isArray(res.leaves) ? res.leaves : [res.leaves];
          this.calculateLeaveSummary();
        }
      },
      error: (err) => {
        console.error('Leave data fetch error:', err);
      }
    });

    // Load pay data
    this.http.get<any>(`http://localhost:5000/api/employee-pay/${employeeId}`).subscribe({
      next: (res) => {
        if (res.success && res.payslip) {
          this.payData = Array.isArray(res.payslip) ? res.payslip[0] : res.payslip;
          this.calculatePaySummary();
        }
        this.loading = false;
      },
      error: (err) => {
        console.error('Pay data fetch error:', err);
        this.loading = false;
      }
    });
  }

  calculateLeaveSummary(): void {
    if (this.leaveData.length === 0) return;

    // Calculate total leave taken
    this.dashboardSummary.totalLeaveTaken = this.leaveData.reduce((total, leave) => 
      total + parseFloat(leave.absenceDays), 0);

    // Calculate leave taken this month
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    
    this.dashboardSummary.leaveThisMonth = this.leaveData.reduce((total, leave) => {
      const leaveDate = new Date(leave.startDate);
      if (leaveDate.getMonth() === currentMonth && leaveDate.getFullYear() === currentYear) {
        return total + parseFloat(leave.absenceDays);
      }
      return total;
    }, 0);

    // Find most frequent leave type (using absenceType number directly)
    const leaveTypeCount: { [key: string]: number } = {};
    this.leaveData.forEach(leave => {
      const type = leave.absenceType; // Use absenceType number directly
      leaveTypeCount[type] = (leaveTypeCount[type] || 0) + 1;
    });

    this.dashboardSummary.mostFrequentLeaveType = Object.keys(leaveTypeCount).reduce((a, b) => 
      leaveTypeCount[a] > leaveTypeCount[b] ? a : b, '');

    // Get latest leave
    this.dashboardSummary.latestLeave = this.leaveData.reduce((latest, current) => {
      if (!latest) return current;
      return new Date(current.startDate) > new Date(latest.startDate) ? current : latest;
    }, null as LeaveData | null);
  }

  calculatePaySummary(): void {
    if (!this.payData) return;

    this.dashboardSummary.basicPayThisMonth = parseFloat(this.payData.amount);
    this.dashboardSummary.workingHoursThisMonth = parseFloat(this.payData.workingHours);
    this.dashboardSummary.payScaleGroup = this.payData.payScaleGroup;
    this.dashboardSummary.payScaleLevel = this.payData.payScaleLevel;
    this.dashboardSummary.costCenter = this.payData.costCenter;
    this.dashboardSummary.employeeName = this.payData.name;
  }

  // Navigation methods - Fixed routing paths
  viewPayslip(): void {
    this.router.navigate(['/employee/pay']);
  }

  requestLeave(): void {
    this.router.navigate(['/employee/leave']);
  }

  viewProfile(): void {
    this.router.navigate(['/employee/profile']);
  }

  // Helper methods for formatting
  getFormattedAmount(): string {
    return this.dashboardSummary.basicPayThisMonth.toLocaleString('en-US', {
      style: 'currency',
      currency: 'USD'
    });
  }

  getWorkingHoursFormatted(): string {
    return `${this.dashboardSummary.workingHoursThisMonth} hours`;
  }

  getPayScaleFormatted(): string {
    return `${this.dashboardSummary.payScaleGroup} / ${this.dashboardSummary.payScaleLevel}`;
  }

  getLatestLeaveFormatted(): string {
    if (!this.dashboardSummary.latestLeave) return 'No leave taken';
    
    const leave = this.dashboardSummary.latestLeave;
    const startDate = new Date(leave.startDate).toLocaleDateString();
    return `Type ${leave.absenceType} (${startDate})`; // Show leave type number directly
  }

  getGreeting(): string {
    const hour = new Date().getHours();
    let greeting = 'Good morning';
    
    if (hour >= 12 && hour < 17) {
      greeting = 'Good afternoon';
    } else if (hour >= 17) {
      greeting = 'Good evening';
    }
    
    return greeting;
  }
}
