import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  private apiUrl = 'http://localhost:8000/api';

  constructor(private http: HttpClient) {}

  getAllProducts(filters?: { minPrice?: number; maxPrice?: number; minRating?: number }): Observable<Product[]> {
    let params = new HttpParams();
    if (filters?.minPrice !== undefined && filters.minPrice !== null) {
      params = params.set('minPrice', filters.minPrice.toString());
    }
    if (filters?.maxPrice !== undefined && filters.maxPrice !== null) {
      params = params.set('maxPrice', filters.maxPrice.toString());
    }
    if (filters?.minRating !== undefined && filters.minRating !== null) {
      params = params.set('minRating', filters.minRating.toString());
    }

    return this.http.get<any>(`${this.apiUrl}/products`, { params }).pipe(
      map(response => {
        // Handle OData format if present
        if (response && response.$values) {
          return response.$values;
        }
        return response;
      })
    );
  }

  getProductById(id: number): Observable<Product> {
    return this.http.get<Product>(`${this.apiUrl}/products/${id}`);
  }

  getProductsByCategory(categoryId: number, filters?: { minPrice?: number; maxPrice?: number; minRating?: number }): Observable<Product[]> {
    let params = new HttpParams();
    if (filters?.minPrice !== undefined && filters.minPrice !== null) {
      params = params.set('minPrice', filters.minPrice.toString());
    }
    if (filters?.maxPrice !== undefined && filters.maxPrice !== null) {
      params = params.set('maxPrice', filters.maxPrice.toString());
    }
    if (filters?.minRating !== undefined && filters.minRating !== null) {
      params = params.set('minRating', filters.minRating.toString());
    }

    return this.http.get<any>(`${this.apiUrl}/products/category/${categoryId}`, { params }).pipe(
      map(response => {
        // Handle OData format if present
        if (response && response.$values) {
          return response.$values;
        }
        return response;
      })
    );
  }
}

export interface Product {
  id: number;
  title: string;
  price: number;
  description: string;
  category: string;
  image: string;
  rating: {
    rate: number;
    count: number;
  };
}

export interface Category {
  categoryId: number;
  name?: string;
  products?: Product[];
}
