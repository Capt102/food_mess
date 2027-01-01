import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { DataService } from './data.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    @if (data.user(); as user) {
      <header>
        <strong>Food Mess</strong>
        @if (user.role === 'admin') {
          <a routerLink="/dashboard" routerLinkActive="active">Today</a>
          <a routerLink="/expenses" routerLinkActive="active">Expenses</a>
          <a routerLink="/monthly" routerLinkActive="active">Monthly</a>
        } @else {
          <a routerLink="/attendance" routerLinkActive="active">My absence</a>
        }
        <a routerLink="/reviews" routerLinkActive="active">Reviews</a>
        <button (click)="logout()">Log out {{ user.first_name || user.username }}</button>
      </header>
    }
    <main><router-outlet /></main>`,
})
export class App {
  data = inject(DataService);
  private router = inject(Router);
  logout() { this.data.logout(); this.router.navigateByUrl('/'); }
}
