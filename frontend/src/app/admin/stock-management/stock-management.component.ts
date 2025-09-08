import { Component, OnInit } from '@angular/core';
import { CommonModule, SlicePipe } from '@angular/common';
import { ReactiveFormsModule, FormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AdminService } from '../../services/admin';

@Component({
  selector: 'app-stock-management',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, SlicePipe],
  templateUrl: './stock-management.component.html',
  styleUrls: ['./stock-management.component.scss']
})
export class StockManagementComponent implements OnInit {
  products: any[] = [];
  filteredProducts: any[] = [];
  lowStockProducts: any[] = [];
  selectedProduct: any = null;
  showUpdateModal = false;
  showAddStockModal = false;
  searchTerm = '';
  selectedFilter = 'all';

  updateStockForm: FormGroup;
  addStockForm: FormGroup;

  constructor(
    private adminService: AdminService,
    private fb: FormBuilder
  ) {
    this.updateStockForm = this.fb.group({
      stock: ['', [Validators.required, Validators.min(0)]]
    });

    this.addStockForm = this.fb.group({
      quantity: ['', [Validators.required, Validators.min(1)]]
    });
  }

  ngOnInit() {
    this.loadStockData();
  }

  loadStockData() {
    // Load all products with stock info
    this.adminService.getAllStock().subscribe({
      next: (products) => {
        this.products = products;
        this.applyFilters();
      },
      error: (error) => {
        console.error('Error loading stock data:', error);
      }
    });

    // Load low stock products
    this.adminService.getLowStock().subscribe({
      next: (data) => {
        this.lowStockProducts = data.products || [];
      },
      error: (error) => {
        console.error('Error loading low stock data:', error);
      }
    });
  }

  applyFilters() {
    this.filteredProducts = this.products.filter(product => {
      const matchesSearch = !this.searchTerm ||
        product.name.toLowerCase().includes(this.searchTerm.toLowerCase());

      let matchesFilter = true;
      switch (this.selectedFilter) {
        case 'low':
          matchesFilter = product.stock < 10;
          break;
        case 'out':
          matchesFilter = product.stock === 0;
          break;
        case 'good':
          matchesFilter = product.stock >= 10;
          break;
      }

      return matchesSearch && matchesFilter;
    });
  }

  onSearchChange() {
    this.applyFilters();
  }

  onFilterChange() {
    this.applyFilters();
  }

  openUpdateModal(product: any) {
    this.selectedProduct = product;
    this.updateStockForm.patchValue({
      stock: product.stock
    });
    this.showUpdateModal = true;
  }

  closeUpdateModal() {
    this.showUpdateModal = false;
    this.updateStockForm.reset();
    this.selectedProduct = null;
  }

  updateStock() {
    if (this.updateStockForm.valid && this.selectedProduct) {
      const newStock = this.updateStockForm.value.stock;

      this.adminService.updateStock(this.selectedProduct.productId, { stock: newStock }).subscribe({
        next: () => {
          this.loadStockData();
          this.closeUpdateModal();
        },
        error: (error) => {
          console.error('Error updating stock:', error);
        }
      });
    }
  }

  openAddStockModal(product: any) {
    this.selectedProduct = product;
    this.addStockForm.reset();
    this.showAddStockModal = true;
  }

  closeAddStockModal() {
    this.showAddStockModal = false;
    this.addStockForm.reset();
    this.selectedProduct = null;
  }

  addStock() {
    if (this.addStockForm.valid && this.selectedProduct) {
      const quantity = this.addStockForm.value.quantity;

      this.adminService.addStock(this.selectedProduct.productId, { quantity }).subscribe({
        next: () => {
          this.loadStockData();
          this.closeAddStockModal();
        },
        error: (error) => {
          console.error('Error adding stock:', error);
        }
      });
    }
  }

  getStockStatus(stock: number): { text: string, class: string } {
    if (stock === 0) return { text: 'Out of Stock', class: 'out-stock' };
    if (stock < 5) return { text: 'Critical', class: 'low-stock' };
    if (stock < 10) return { text: 'Low', class: 'low-stock' };
    if (stock < 20) return { text: 'Medium', class: 'medium-stock' };
    return { text: 'Good', class: 'good-stock' };
  }

  getStockProgress(stock: number): number {
    if (stock >= 50) return 100;
    return (stock / 50) * 100;
  }

  getStockCount(type: string): number {
    switch (type) {
      case 'good':
        return this.filteredProducts.filter(p => p.stock >= 10).length;
      case 'low':
        return this.filteredProducts.filter(p => p.stock > 0 && p.stock < 10).length;
      case 'out':
        return this.filteredProducts.filter(p => p.stock === 0).length;
      default:
        return this.filteredProducts.length;
    }
  }

  getStockProgressClass(stock: number): string {
    if (stock === 0) return 'out';
    if (stock < 5) return 'low';
    if (stock < 10) return 'low';
    if (stock < 20) return 'medium';
    return 'good';
  }

  // Fix image URLs to ensure correct path
  getProductImageUrl(product: any): string {
    if (!product.imageUrl) {
      return '/assets/images/no-image.svg';
    }
    // If imageUrl is relative path, prepend base path
    if (product.imageUrl.startsWith('http') || product.imageUrl.startsWith('/')) {
      return product.imageUrl;
    }
    return '/assets/images/' + product.imageUrl;
  }
}
