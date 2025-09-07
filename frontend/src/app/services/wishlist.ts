import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { AuthService } from './auth';
import { Product } from './product';

@Injectable({
  providedIn: 'root'
})
export class WishlistService {
  private apiUrl = 'http://localhost:8000/api/wishlist';
  private wishlistSubject = new BehaviorSubject<Wishlist>({ wishlistId: 0, userId: '', wishlistItems: [] });
  public wishlist$ = this.wishlistSubject.asObservable();

  constructor(private http: HttpClient, private auth: AuthService) {
    this.loadWishlistFromStorage();
    this.auth.isLoggedIn$().subscribe(isLogged => {
      if (isLogged) {
        this.syncWishlistWithApi();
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

  private loadWishlistFromStorage(): void {
    const stored = localStorage.getItem('wishlist');
    if (stored) {
      this.wishlistSubject.next(JSON.parse(stored));
    }
  }

  private saveWishlistToStorage(wishlist: Wishlist): void {
    localStorage.setItem('wishlist', JSON.stringify(wishlist));
  }

  private syncWishlistWithApi(): void {
    this.http.get<any>(this.apiUrl, { headers: this.getHeaders() }).subscribe({
      next: (wishlistDto) => {
        const wishlist: Wishlist = {
          wishlistId: wishlistDto.wishlistId,
          userId: wishlistDto.userId,
          wishlistItems: wishlistDto.wishlistItems.map((item: any) => ({
            wishlistItemId: item.wishlistItemId,
            wishlistId: wishlistDto.wishlistId,
            productId: item.productId,
            product: {
              id: item.product.productId,
              title: item.product.name,
              price: item.product.price,
              description: item.product.description,
              category: item.product.category.name,
              image: item.product.imageUrl,
              rating: { rate: item.product.rating, count: 0 }
            }
          }))
        };
        this.wishlistSubject.next(wishlist);
        this.saveWishlistToStorage(wishlist);
      },
      error: () => {
        // If API fails, keep local wishlist
      }
    });
  }

  getWishlist(): Wishlist {
    return this.wishlistSubject.value;
  }

  addToWishlist(product: Product): Observable<any> {
    if (this.auth.isLoggedIn()) {
      return this.http.post(`${this.apiUrl}/items`, { productId: product.id }, { headers: this.getHeaders() })
        .pipe(tap(() => this.syncWishlistWithApi()));
    } else {
      const wishlist = this.getWishlist();
      const exists = wishlist.wishlistItems.find(item => item.productId === product.id);
      if (exists) {
        return new Observable(subscriber => {
          subscriber.error('Item already in wishlist');
          subscriber.complete();
        });
      }
      wishlist.wishlistItems.push({
        wishlistItemId: Date.now(),
        wishlistId: wishlist.wishlistId,
        productId: product.id,
        product: product
      });
      this.wishlistSubject.next(wishlist);
      this.saveWishlistToStorage(wishlist);
      return new Observable(subscriber => {
        subscriber.next('Added to wishlist');
        subscriber.complete();
      });
    }
  }

  removeFromWishlist(productId: number): Observable<any> {
    if (this.auth.isLoggedIn()) {
      return this.http.delete(`${this.apiUrl}/items/${productId}`, { headers: this.getHeaders() })
        .pipe(tap(() => this.syncWishlistWithApi()));
    } else {
      const wishlist = this.getWishlist();
      wishlist.wishlistItems = wishlist.wishlistItems.filter(item => item.productId !== productId);
      this.wishlistSubject.next(wishlist);
      this.saveWishlistToStorage(wishlist);
      return new Observable(subscriber => {
        subscriber.next('Removed from wishlist');
        subscriber.complete();
      });
    }
  }

  getItemCount(): number {
    return this.getWishlist().wishlistItems.length;
  }
}

export interface Wishlist {
  wishlistId: number;
  userId: string;
  wishlistItems: WishlistItem[];
}

export interface WishlistItem {
  wishlistItemId: number;
  wishlistId: number;
  productId: number;
  product?: Product;
}
