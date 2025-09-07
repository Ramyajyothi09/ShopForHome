import { Component, OnInit } from '@angular/core';
import { ProductService, Product } from '../../services/product';
import { CategoryService, Category } from '../../services/category';
import { CartService } from '../../services/cart';
import { WishlistService } from '../../services/wishlist';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './products.html',
  styleUrls: ['./products.scss']
})
export class ProductsComponent implements OnInit {
  products: Product[] = [];
  categories: Category[] = [];
  filteredProducts: Product[] = [];
  loading = true;

  // Filters
  selectedCategoryId: number | null = null;
  minPrice: number | undefined = undefined;
  maxPrice: number | undefined = undefined;
  minRating: number | undefined = undefined;

  // Quantity tracking for each product
  quantities: { [productId: number]: number } = {};

  constructor(
    private productService: ProductService,
    private categoryService: CategoryService,
    private cartService: CartService,
    private wishlistService: WishlistService
  ) {}

  ngOnInit(): void {
    this.loadCategories();
    this.loadProducts();
  }

  loadCategories(): void {
    this.categoryService.getAllCategories().subscribe({
      next: (categories) => {
        this.categories = categories;
      },
      error: (error) => {
        console.error('Error loading categories:', error);
      }
    });
  }

  loadProducts(): void {
    const filters: { minPrice?: number; maxPrice?: number; minRating?: number } = {};
    if (this.minPrice !== null) {
      filters.minPrice = this.minPrice;
    }
    if (this.maxPrice !== null) {
      filters.maxPrice = this.maxPrice;
    }
    if (this.minRating !== null) {
      filters.minRating = this.minRating;
    }

    if (this.selectedCategoryId) {
      this.productService.getProductsByCategory(this.selectedCategoryId, filters).subscribe({
        next: (products) => {
          this.products = products;
          this.applyClientFilters();
          this.initializeQuantities();
          this.loading = false;
        },
        error: (error) => {
          console.error('Error loading products by category:', error);
          this.loading = false;
        }
      });
    } else {
      this.productService.getAllProducts(filters).subscribe({
        next: (products) => {
          this.products = products;
          this.applyClientFilters();
          this.initializeQuantities();
          this.loading = false;
        },
        error: (error) => {
          console.error('Error loading all products:', error);
          this.loading = false;
        }
      });
    }
  }

  applyFilters(): void {
    // Reload products with filters
    this.loading = true;
    this.loadProducts();
  }

  applyClientFilters(): void {
    // Since we're doing server-side filtering now, just set filteredProducts to products
    this.filteredProducts = this.products;
  }

  clearFilters(): void {
    this.selectedCategoryId = null;
    this.minPrice = undefined;
    this.maxPrice = undefined;
    this.minRating = undefined;
    this.applyFilters();
  }

  addToCart(product: Product): void {
    const quantity = this.quantities[product.id] || 1;
    this.cartService.addToCart(product, quantity).subscribe({
      next: (response) => {
        alert(`Added ${quantity} of ${product.title} to cart!`);
      },
      error: (error) => {
        if (error.status === 400 && error.error?.message) {
          alert(error.error.message);
        } else {
          console.error('Error adding to cart:', error);
          alert('Failed to add to cart. Please try again.');
        }
      }
    });
  }

  addToWishlist(product: Product): void {
    this.wishlistService.addToWishlist(product).subscribe({
      next: (response) => {
        alert(`Added ${product.title} to wishlist!`);
      },
      error: (error) => {
        if (error.status === 400 && error.error?.message) {
          alert(error.error.message);
        } else {
          console.error('Error adding to wishlist:', error);
          alert('Failed to add to wishlist. Please try again.');
        }
      }
    });
  }

  initializeQuantities(): void {
    this.products.forEach(product => {
      if (!this.quantities[product.id]) {
        this.quantities[product.id] = 1;
      }
    });
  }

  increaseQuantity(productId: number): void {
    if (this.quantities[productId] < 10) {
      this.quantities[productId]++;
    }
  }

  decreaseQuantity(productId: number): void {
    if (this.quantities[productId] > 1) {
      this.quantities[productId]--;
    }
  }
}
