import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap, BehaviorSubject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private api = 'http://localhost:8000/api/auth';
  private loggedInSubject = new BehaviorSubject<boolean>(this.hasToken());

  constructor(private http: HttpClient) {}

  private hasToken(): boolean {
    const token = localStorage.getItem('token');
    return !!(token && token !== 'null' && token !== 'undefined');
  }

  register(user: { name: string, email: string, password: string }): Observable<any> {
    return this.http.post(`${this.api}/register`, user).pipe(
      tap((res: any) => {
        if (res.token) {
          localStorage.setItem('token', res.token);
          localStorage.setItem('userId', res.userId);
          localStorage.setItem('role', res.role);
          localStorage.setItem('userName', res.name);
          this.loggedInSubject.next(true);
        }
      })
    );
  }

  login(credentials: { email: string, password: string }): Observable<any> {
    return this.http.post(`${this.api}/login`, credentials).pipe(
      tap((res: any) => {
        if (res.token) {
          localStorage.setItem('token', res.token);
          localStorage.setItem('userId', res.userId);
          localStorage.setItem('role', res.role);
          localStorage.setItem('userName', res.name);
          this.loggedInSubject.next(true);
        }
      })
    );
  }

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('userId');
    localStorage.removeItem('role');
    localStorage.removeItem('userName');
    this.loggedInSubject.next(false);
  }

  isLoggedIn(): boolean {
    const token = localStorage.getItem('token');
    return !!(token && token !== 'null' && token !== 'undefined');
  }

  isLoggedIn$(): Observable<boolean> {
    return this.loggedInSubject.asObservable();
  }

  getCurrentUserRole(): string {
    return localStorage.getItem('role') || 'User';
  }

  getCurrentUserName(): string {
    return localStorage.getItem('userName') || '';
  }

  getCurrentUserId(): string {
    return localStorage.getItem('userId') || '';
  }

  isAdmin(): boolean {
    const role = this.getCurrentUserRole();
    return role === 'Admin' || role === 'SuperAdmin';
  }

  isSuperAdmin(): boolean {
    return this.getCurrentUserRole() === 'SuperAdmin';
  }
}
