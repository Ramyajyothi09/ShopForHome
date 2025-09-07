import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class CouponService {
  private apiUrl = 'http://localhost:8000/api/coupons';

  constructor(private http: HttpClient) {}

  getCoupons(): Observable<Coupon[]> {
    return this.http.get<Coupon[]>(this.apiUrl);
  }

  validateCoupon(code: string): Observable<ValidatedCoupon> {
    return this.http.post<ValidatedCoupon>(`${this.apiUrl}/validate`, { code });
  }

  applyDiscount(total: number, discountPercentage: number): number {
    return total * (1 - discountPercentage / 100);
  }
}

export interface Coupon {
  couponId: number;
  code?: string;
  discountPercentage: number;
  expiryDate: string;
  userId?: string;
  user?: any;
}

export interface ValidatedCoupon {
  couponId: number;
  code?: string;
  discountPercentage: number;
  expiryDate: string;
}
