import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './admin-layout.component.html',
  styleUrls: ['./admin-layout.component.scss']
})
export class AdminLayoutComponent implements OnInit {
  isSidebarCollapsed = false;
  currentUserName = '';
  currentUserRole = '';

  menuItems = [
    { path: '/admin/dashboard', label: 'Dashboard', icon: 'fas fa-tachometer-alt' },
    { path: '/admin/users', label: 'User Management', icon: 'fas fa-users' },
    { path: '/admin/products', label: 'Product Management', icon: 'fas fa-box' },
    { path: '/admin/stock', label: 'Stock Management', icon: 'fas fa-warehouse' },
    { path: '/admin/sales', label: 'Sales Reports', icon: 'fas fa-chart-line' }
  ];

  constructor(private router: Router, private authService: AuthService) {}

  ngOnInit() {
    this.currentUserName = this.authService.getCurrentUserName() || 'Admin';
    this.currentUserRole = this.authService.getCurrentUserRole() || 'Administrator';
  }

  toggleSidebar() {
    this.isSidebarCollapsed = !this.isSidebarCollapsed;
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  isActive(path: string): boolean {
    return this.router.url === path;
  }
}
