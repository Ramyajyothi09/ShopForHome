import { Component, OnInit } from '@angular/core';
import { CommonModule, DecimalPipe, DatePipe } from '@angular/common';
import { AdminService } from '../../services/admin';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, DecimalPipe, DatePipe],
  templateUrl: './admin-dashboard.component.html',
  styleUrls: ['./admin-dashboard.component.scss']
})
export class AdminDashboardComponent implements OnInit {
  isLoading = false;

  stats = {
    totalUsers: 0,
    totalProducts: 0,
    totalSales: 0,
    lowStockItems: 0
  };

  recentSales: any[] = [];
  lowStockProducts: any[] = [];

  constructor(private adminService: AdminService) {}

  ngOnInit() {
    this.loadDashboardData();
  }

  loadDashboardData() {
    this.isLoading = true;

    // Load users count
    this.adminService.getUsers().subscribe({
      next: (users) => {
        this.stats.totalUsers = users.length;
      },
      error: (error) => console.error('Error loading users:', error)
    });

    // Load stock data
    this.adminService.getAllStock().subscribe({
      next: (products) => {
        this.stats.totalProducts = products.length;
        this.lowStockProducts = products.filter((p: any) => p.stock < 10);
        this.stats.lowStockItems = this.lowStockProducts.length;
      },
      error: (error) => console.error('Error loading stock:', error)
    });

    // Load total sales
    this.adminService.getTotalSales().subscribe({
      next: (data) => {
        this.stats.totalSales = data.totalSales || 0;
      },
      error: (error) => console.error('Error loading sales:', error)
    });

    // Load recent sales
    this.adminService.getRecentSales(5).subscribe({
      next: (sales) => {
        this.recentSales = sales;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading recent sales:', error);
        this.isLoading = false;
      }
    });
  }
}
