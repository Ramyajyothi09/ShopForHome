import { Component, OnInit, OnDestroy } from '@angular/core';
import { AuthService } from '../../services/auth';
import { Router, RouterModule } from '@angular/router';
import { CommonModule, AsyncPipe } from '@angular/common';
import { Observable, Subscription } from 'rxjs';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, AsyncPipe, RouterModule],
  templateUrl: './navbar.html',
  styleUrls: ['./navbar.scss']
})
export class NavbarComponent implements OnInit, OnDestroy {
  isLoggedIn$: Observable<boolean>;
  userName: string | null = null;
  private subscription: Subscription = new Subscription();

  constructor(public auth: AuthService, private router: Router) {
    this.isLoggedIn$ = this.auth.isLoggedIn$();
  }

  ngOnInit(): void {
    this.loadUserName();
    // Subscribe to login state changes to update userName
    this.subscription.add(
      this.isLoggedIn$.subscribe(isLoggedIn => {
        if (isLoggedIn) {
          this.loadUserName();
        } else {
          this.userName = null;
        }
      })
    );
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }

  logout() {
    this.auth.logout();
    this.router.navigate(['/login']);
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
}
