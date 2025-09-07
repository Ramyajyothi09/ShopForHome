import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../services/auth';
import { ProductService, Product } from '../../services/product';
import { CartService } from '../../services/cart';
import { WishlistService } from '../../services/wishlist';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './home.html',
  styleUrls: ['./home.scss']
})
export class HomeComponent implements OnInit {
  products: Product[] = [];
  loading = true;
  cartItemCount = 0;
  wishlistItemCount = 0;
  userName: string | null = null;
  quantities: { [productId: number]: number } = {};

  constructor(
    public auth: AuthService,
    private productService: ProductService,
    private cartService: CartService,
    private wishlistService: WishlistService
  ) {}

  ngOnInit(): void {
    this.loadProducts();
    this.cartService.cart$.subscribe(cart => {
      this.cartItemCount = cart?.cartItems?.length || 0;
    });
    this.wishlistService.wishlist$.subscribe(wishlist => {
      this.wishlistItemCount = wishlist?.wishlistItems?.length || 0;
    });
    this.loadUserName();
  }

  loadUserName(): void {
    if (this.auth.isLoggedIn()) {
      // Try to get user name from localStorage
      const storedName = localStorage.getItem('userName');
      if (storedName) {
        this.userName = storedName;
      } else {
        // Use generic greeting if no name stored
        this.userName = 'User';
      }
    }
  }

  loadProducts(): void {
    this.productService.getAllProducts().subscribe({
      next: (products) => {
        this.products = products.slice(0, 8); // Show first 8 as featured
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  addToCart(product: Product): void {
    const quantity = this.quantities[product.id] || 1;
    this.cartService.addToCart(product, quantity).subscribe({
      next: () => {
        alert(`Added ${quantity} of ${product.title} to cart!`);
      },
      error: (error) => {
        console.error('Error adding to cart:', error);
        alert('Failed to add to cart. Please try again.');
      }
    });
  }

  addToWishlist(product: Product): void {
    this.wishlistService.addToWishlist(product).subscribe({
      next: () => {
        alert(`Added ${product.title} to wishlist!`);
      },
      error: (error) => {
        if (error === 'Item already in wishlist') {
          alert('This item is already in your wishlist!');
        } else {
          console.error('Error adding to wishlist:', error);
          alert('Failed to add to wishlist. Please try again.');
        }
      }
    });
  }
}
