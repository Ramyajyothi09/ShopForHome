import { Component, OnInit } from '@angular/core';
import { WishlistService } from '../../services/wishlist';
import { CartService } from '../../services/cart';
import { Product } from '../../services/product';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-wishlist',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './wishlist.html',
  styleUrls: ['./wishlist.scss']
})
export class WishlistComponent implements OnInit {
  wishlist: any = { wishlistItems: [] };
  loading = true;

  constructor(
    private wishlistService: WishlistService,
    private cartService: CartService
  ) {}

  ngOnInit(): void {
    this.wishlist = this.wishlistService.getWishlist();
    this.wishlistService.wishlist$.subscribe(wishlist => {
      this.wishlist = wishlist;
      this.loading = false;
    });
  }

  addToCart(product: Product): void {
    this.cartService.addToCart(product, 1).subscribe({
      next: () => {
        alert('Added to cart!');
        // Remove from wishlist after successful add to cart
        this.removeFromWishlist(product.id);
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

  removeFromWishlist(productId: number): void {
    this.wishlistService.removeFromWishlist(productId).subscribe({
      next: () => {
        // Item removed successfully
      },
      error: (error) => {
        if (error.status === 400 && error.error?.message) {
          alert(error.error.message);
        } else {
          console.error('Error removing from wishlist:', error);
          alert('Failed to remove from wishlist. Please try again.');
        }
      }
    });
  }
}
