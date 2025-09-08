import { Component, OnInit } from '@angular/core';
import { CommonModule, SlicePipe, DecimalPipe } from '@angular/common';
import { ReactiveFormsModule, FormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AdminService, Product } from '../../services/admin';

@Component({
  selector: 'app-product-management',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, SlicePipe, DecimalPipe],
  templateUrl: './product-management.component.html',
  styleUrls: ['./product-management.component.scss']
})
export class ProductManagementComponent implements OnInit {
  products: Product[] = [];
  filteredProducts: Product[] = [];
  selectedProduct: Product | null = null;
  showProductModal = false;
  showDeleteModal = false;
  productToDelete: Product | null = null;
  searchTerm = '';
  selectedFile: File | null = null;
  selectedCategory = '';
  selectedStockStatus = '';
  categories: any[] = [];

  productForm: FormGroup;
  isEditing = false;

  constructor(
    private adminService: AdminService,
    private fb: FormBuilder
  ) {
    this.productForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      description: ['', [Validators.required, Validators.minLength(10)]],
      price: ['', [Validators.required, Validators.min(0.01)]],
      stock: ['', [Validators.required, Validators.min(0)]],
      category: ['', [Validators.required]],
      categoryId: ['', [Validators.required]],
      imageUrl: ['']
    });
  }

  ngOnInit() {
    this.loadProducts();
  }

  loadProducts() {
    this.adminService.getAllStock().subscribe({
      next: (products) => {
        this.products = products;
        this.filteredProducts = products;
        this.applyFilters();
      },
      error: (error) => {
        console.error('Error loading products:', error);
      }
    });
  }

  applyFilters() {
    this.filteredProducts = this.products.filter(product => {
      return !this.searchTerm ||
        product.name.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        product.description.toLowerCase().includes(this.searchTerm.toLowerCase());
    });
  }

  onSearchChange() {
    this.applyFilters();
  }

  openCreateModal() {
    this.isEditing = false;
    this.selectedProduct = null;
    this.productForm.reset();
    this.showProductModal = true;
  }

  openEditModal(product: Product) {
    this.isEditing = true;
    this.selectedProduct = product;
    this.productForm.patchValue({
      name: product.name,
      description: product.description,
      price: product.price,
      stock: product.stock,
      category: product.category,
      imageUrl: product.imageUrl
    });
    this.showProductModal = true;
  }

  closeProductModal() {
    this.showProductModal = false;
    this.productForm.reset();
    this.selectedProduct = null;
  }

  saveProduct() {
    if (this.productForm.valid) {
      // For now, just close the modal as full CRUD would require backend updates
      this.closeProductModal();
      // TODO: Implement save functionality when backend is ready
    }
  }

  openDeleteModal(product: Product) {
    this.productToDelete = product;
    this.showDeleteModal = true;
  }

  closeDeleteModal() {
    this.showDeleteModal = false;
    this.productToDelete = null;
  }

  deleteProduct() {
    if (this.productToDelete) {
      // TODO: Implement delete functionality when backend is ready
      this.closeDeleteModal();
    }
  }

  onFileSelected(event: any) {
    this.selectedFile = event.target.files[0];
  }

  seedProducts() {
    this.adminService.seedProducts().subscribe({
      next: () => {
        this.loadProducts();
      },
      error: (error) => {
        console.error('Error seeding products:', error);
      }
    });
  }

  bulkUpload() {
    if (this.selectedFile) {
      this.adminService.bulkUploadProducts(this.selectedFile).subscribe({
        next: () => {
          this.loadProducts();
          this.selectedFile = null;
        },
        error: (error) => {
          console.error('Error uploading products:', error);
        }
      });
    }
  }

  getStockStatus(stock: number): { text: string, class: string, indicatorClass: string, indicatorIcon: string } {
    if (stock === 0) return {
      text: 'Out of Stock',
      class: 'status-out-of-stock',
      indicatorClass: 'indicator-out-of-stock',
      indicatorIcon: 'fas fa-times-circle'
    };
    if (stock <= 10) return {
      text: 'Low Stock',
      class: 'status-low-stock',
      indicatorClass: 'indicator-low-stock',
      indicatorIcon: 'fas fa-exclamation-triangle'
    };
    return {
      text: 'In Stock',
      class: 'status-in-stock',
      indicatorClass: 'indicator-in-stock',
      indicatorIcon: 'fas fa-check-circle'
    };
  }

  getStockCount(status: string): number {
    return this.products.filter(product => {
      const stockStatus = this.getStockStatus(product.stock);
      switch (status) {
        case 'in-stock':
          return stockStatus.text === 'In Stock';
        case 'low-stock':
          return stockStatus.text === 'Low Stock';
        case 'out-of-stock':
          return stockStatus.text === 'Out of Stock';
        default:
          return false;
      }
    }).length;
  }

  onCategoryFilterChange() {
    this.applyFilters();
  }

  onStockStatusFilterChange() {
    this.applyFilters();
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
