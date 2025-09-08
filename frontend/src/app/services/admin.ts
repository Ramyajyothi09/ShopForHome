import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

export interface User {
  userId: string;
  name: string;
  email: string;
  role: string;
}

export interface Product {
  productId: number;
  name: string;
  description: string;
  price: number;
  stock: number;
  category: String;
  categoryId: number;
  imageUrl?: string;
}

export interface StockUpdate {
  stock: number;
}

export interface AddStock {
  quantity: number;
}

export interface SalesReportParams {
  startDate?: string;
  endDate?: string;
}

@Injectable({
  providedIn: 'root'
})
export class AdminService {
  private apiUrl = 'http://localhost:8000/api/admin';

  constructor(private http: HttpClient) {}

  // User Management
  getUsers(): Observable<User[]> {
    return this.http.get<User[]>(`${this.apiUrl}/users`);
  }

  getUser(userId: string): Observable<User> {
    return this.http.get<User>(`${this.apiUrl}/users/${userId}`);
  }

  updateUserRole(userId: string, role: string): Observable<any> {
    return this.http.put(`${this.apiUrl}/users/${userId}/role`, { role });
  }

  deleteUser(userId: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/users/${userId}`);
  }

  createUser(user: Partial<User>): Observable<User> {
    return this.http.post<User>(`${this.apiUrl}/users`, user);
  }

  // Product Management
  seedProducts(): Observable<any> {
    return this.http.post(`${this.apiUrl}/products/seed`, {});
  }

  bulkUploadProducts(file: File): Observable<any> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post(`${this.apiUrl}/products/bulk-upload`, formData);
  }

  // Stock Management
  getAllStock(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/stock`);
  }

  getLowStock(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/stock/low`);
  }

  updateStock(productId: number, stockUpdate: StockUpdate): Observable<any> {
    return this.http.put(`${this.apiUrl}/stock/${productId}`, stockUpdate);
  }

  addStock(productId: number, addStock: AddStock): Observable<any> {
    return this.http.put(`${this.apiUrl}/stock/${productId}/add`, addStock);
  }

  // Sales Reports
  getSalesReport(params?: SalesReportParams): Observable<any> {
    let queryParams = '';
    if (params) {
      const query = new URLSearchParams();
      if (params.startDate) query.append('startDate', params.startDate);
      if (params.endDate) query.append('endDate', params.endDate);
      queryParams = '?' + query.toString();
    }
    return this.http.get<any>(`${this.apiUrl}/sales/report${queryParams}`);
  }

  getTotalSales(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/sales/total`);
  }

  getRecentSales(count: number = 10): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/sales/recent?count=${count}`);
  }

  getDailySales(days: number = 30): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/sales/daily?days=${days}`);
  }
}
