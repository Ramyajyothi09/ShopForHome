import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { AuthService } from './auth';
import { Product } from './product';

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private apiUrl = 'http://localhost:8000/api/cart';
  private cartSubject = new BehaviorSubject<Cart>({ cartId: 0, userId: '', cartItems: [] });
  public cart$ = this.cartSubject.asObservable();

  constructor(private http: HttpClient, private auth: AuthService) {
    this.loadCartFromStorage();
    this.auth.isLoggedIn$().subscribe(isLogged => {
      if (isLogged) {
        this.syncCartWithApi();
      }
    });
  }

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    });
  }

  private loadCartFromStorage(): void {
    const stored = localStorage.getItem('cart');
    if (stored) {
      this.cartSubject.next(JSON.parse(stored));
    }
  }

  private saveCartToStorage(cart: Cart): void {
    localStorage.setItem('cart', JSON.stringify(cart));
  }

  private syncCartWithApi(): void {
    this.http.get<CartItemDto[]>(this.apiUrl, { headers: this.getHeaders() }).subscribe({
      next: (cartItems) => {
        const cart: Cart = {
          cartId: 0, // API doesn't return cartId anymore
          userId: localStorage.getItem('userId') || '',
          cartItems: cartItems.map(item => ({
            cartItemId: item.cartItemId,
            cartId: 0,
            productId: item.productId,
            product: {
              id: item.product.productId,
              title: item.product.name,
              price: item.product.price,
              description: item.product.description,
              category: item.product.category.name,
              image: item.product.imageUrl,
              rating: {
                rate: item.product.rating,
                count: 0
              }
            },
            quantity: item.quantity
          }))
        };
        this.cartSubject.next(cart);
        this.saveCartToStorage(cart);
      },
      error: () => {
        // If API fails, keep local cart
      }
    });
  }

  getCart(): Cart {
    return this.cartSubject.value;
  }

  addToCart(product: Product, quantity: number = 1): Observable<any> {
    if (this.auth.isLoggedIn()) {
      return this.http.post(`${this.apiUrl}/items`, { productId: product.id, quantity }, { headers: this.getHeaders() })
        .pipe(tap(() => this.syncCartWithApi()));
    } else {
      // Handle offline cart
      const cart = this.getCart();
      const existing = cart.cartItems.find(item => item.productId === product.id);
      if (existing) {
        existing.quantity += quantity;
      } else {
        cart.cartItems.push({
          cartItemId: Date.now(), // temp id
          cartId: cart.cartId,
          productId: product.id,
          product: product,
          quantity: quantity
        });
      }
      this.cartSubject.next(cart);
      this.saveCartToStorage(cart);
      return new Observable(subscriber => {
        subscriber.next('Added to cart');
        subscriber.complete();
      });
    }
  }

  updateQuantity(productId: number, quantity: number): Observable<any> {
    if (this.auth.isLoggedIn()) {
      return this.http.put(`${this.apiUrl}/items/${productId}`, { Quantity: quantity }, { headers: this.getHeaders() })
        .pipe(tap(() => this.syncCartWithApi()));
    } else {
      const cart = this.getCart();
      const item = cart.cartItems.find(i => i.productId === productId);
      if (item) {
        item.quantity = quantity;
        this.cartSubject.next(cart);
        this.saveCartToStorage(cart);
      }
      return new Observable(subscriber => {
        subscriber.next('Quantity updated');
        subscriber.complete();
      });
    }
  }

  removeFromCart(productId: number): Observable<any> {
    if (this.auth.isLoggedIn()) {
      return this.http.delete(`${this.apiUrl}/items/${productId}`, { headers: this.getHeaders() })
        .pipe(tap(() => this.syncCartWithApi()));
    } else {
      const cart = this.getCart();
      cart.cartItems = cart.cartItems.filter(item => item.productId !== productId);
      this.cartSubject.next(cart);
      this.saveCartToStorage(cart);
      return new Observable(subscriber => {
        subscriber.next('Removed from cart');
        subscriber.complete();
      });
    }
  }

  getTotal(): number {
    return this.getCart().cartItems.reduce((total, item) => total + (item.product?.price || 0) * item.quantity, 0);
  }

  getItemCount(): number {
    return this.getCart().cartItems.reduce((count, item) => count + item.quantity, 0);
  }
}

export interface Cart {
  cartId: number;
  userId: string;
  cartItems: CartItem[];
}

export interface CartItem {
  cartItemId: number;
  cartId: number;
  productId: number;
  product?: Product;
  quantity: number;
}

export interface CartDto {
  cartId: number;
  userId: string;
  cartItems: CartItemDto[];
}

export interface CartItemDto {
  cartItemId: number;
  productId: number;
  quantity: number;
  product: ProductDto;
}

export interface ProductDto {
  productId: number;
  name: string;
  price: number;
  description: string;
  imageUrl: string;
  rating: number;
  category: CategoryDto;
}

export interface CategoryDto {
  categoryId: number;
  name: string;
}
