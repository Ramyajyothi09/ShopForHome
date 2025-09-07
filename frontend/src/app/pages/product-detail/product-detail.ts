import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ProductService, Product } from '../../services/product';
import { CartService } from '../../services/cart';
import { WishlistService } from '../../services/wishlist';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [FormsModule , CommonModule],
  templateUrl: './product-detail.html',
  styleUrls: ['./product-detail.scss']
})
export class ProductDetailComponent implements OnInit {
  product: Product | null = null;
  loading = true;
  quantity: number = 1;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private productService: ProductService,
    private cartService: CartService,
    private wishlistService: WishlistService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.productService.getProductById(+id).subscribe({
        next: (product) => {
          this.product = product;
          this.loading = false;
        },
        error: (error) => {
          console.error('Error loading product:', error);
          this.loading = false;
        }
      });
    } else {
      this.loading = false;
    }
  }

  goBack(): void {
    this.router.navigate(['/products']);
  }

  addToCart(): void {
    if (this.product) {
      this.cartService.addToCart(this.product, this.quantity).subscribe({
        next: (response) => {
          alert(`Added ${this.quantity} of ${this.product!.title} to cart!`);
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
  }

  addToWishlist(): void {
    if (this.product) {
      this.wishlistService.addToWishlist(this.product).subscribe({
        next: (response) => {
          alert(`Added ${this.product!.title} to wishlist!`);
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
  }

  increaseQuantity(): void {
    if (this.quantity < 10) {
      this.quantity++;
    }
  }

  decreaseQuantity(): void {
    if (this.quantity > 1) {
      this.quantity--;
    }
  }
}
