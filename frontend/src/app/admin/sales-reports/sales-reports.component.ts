import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminService } from '../../services/admin';

@Component({
  selector: 'app-sales-reports',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './sales-reports.component.html',
  styleUrls: ['./sales-reports.component.scss']
})
export class SalesReportsComponent implements OnInit {
  salesReport: any = null;
  totalSales: any = null;
  recentSales: any[] = [];
  dailySales: any[] = [];

  startDate = '';
  endDate = '';
  selectedPeriod = '30';

  loading = false;

  constructor(private adminService: AdminService) {}

  ngOnInit() {
    this.loadSalesData();
  }

  loadSalesData() {
    this.loading = true;

    // Load total sales
    this.adminService.getTotalSales().subscribe({
      next: (data) => {
        this.totalSales = data;
      },
      error: (error) => {
        console.error('Error loading total sales:', error);
      }
    });

    // Load recent sales
    this.adminService.getRecentSales(10).subscribe({
      next: (sales) => {
        this.recentSales = sales;
      },
      error: (error) => {
        console.error('Error loading recent sales:', error);
      }
    });

    // Load daily sales for the selected period
    this.loadDailySales();

    this.loading = false;
  }

  loadDailySales() {
    const days = parseInt(this.selectedPeriod);
    this.adminService.getDailySales(days).subscribe({
      next: (data) => {
        this.dailySales = data;
      },
      error: (error) => {
        console.error('Error loading daily sales:', error);
      }
    });
  }

  generateReport() {
    if (this.startDate && this.endDate) {
      this.loading = true;
      this.adminService.getSalesReport({ startDate: this.startDate, endDate: this.endDate }).subscribe({
        next: (report) => {
          this.salesReport = report;
          this.loading = false;
        },
        error: (error) => {
          console.error('Error generating sales report:', error);
          this.loading = false;
        }
      });
    }
  }

  onPeriodChange() {
    this.loadDailySales();
  }

  exportReport() {
    // TODO: Implement export functionality
    console.log('Export functionality to be implemented');
  }

  getTotalRevenue(): number {
    return this.recentSales.reduce((total, sale) => total + sale.totalAmount, 0);
  }

  getAverageOrderValue(): number {
    if (this.recentSales.length === 0) return 0;
    return this.getTotalRevenue() / this.recentSales.length;
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  }

  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString();
  }

  formatTime(dateString: string): string {
    return new Date(dateString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  getConversionRate(): number {
    // Mock conversion rate - in real app this would come from analytics
    return 3.2;
  }

  getStatusClass(status: string): string {
    switch (status.toLowerCase()) {
      case 'completed':
      case 'delivered':
        return 'completed';
      case 'pending':
      case 'processing':
        return 'pending';
      case 'cancelled':
        return 'cancelled';
      default:
        return 'pending';
    }
  }

  getDayName(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { weekday: 'short' });
  }

  getChangeIcon(current: number, previous: number): string {
    if (current > previous) return 'fa-arrow-up';
    if (current < previous) return 'fa-arrow-down';
    return 'fa-minus';
  }

  getChangePercent(current: number, previous: number): string {
    if (previous === 0) return '0';
    const percent = ((current - previous) / previous * 100).toFixed(1);
    return percent;
  }

  getTrendWidth(amount: number): number {
    // Normalize trend bar width based on max sales amount
    const maxAmount = Math.max(...this.dailySales.map(d => d.totalSales));
    return maxAmount > 0 ? (amount / maxAmount) * 100 : 0;
  }
}
