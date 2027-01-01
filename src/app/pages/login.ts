import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { DataService } from '../data.service';

@Component({
  imports: [FormsModule],
  template: `
    <h1>Food Mess</h1>
    <p>Sign in with your mess account.</p>
    <form class="row" (ngSubmit)="enter()">
      <input name="username" [(ngModel)]="username" autocomplete="username" placeholder="Username" required>
      <input name="password" [(ngModel)]="password" type="password" autocomplete="current-password" placeholder="Password" required>
      <button [disabled]="busy">{{ busy ? 'Signing in…' : 'Sign in' }}</button>
    </form>
    @if (error) { <p role="alert">{{ error }}</p> }`,
})
export class Login {
  data = inject(DataService);
  private router = inject(Router);
  username = '';
  password = '';
  busy = false;
  error = '';
  async enter() {
    this.busy = true; this.error = '';
    try {
      await this.data.login(this.username, this.password);
      await this.router.navigateByUrl(this.data.user()?.role === 'admin' ? '/dashboard' : '/attendance');
    } catch { this.error = 'Sign in failed. Check your username, password, and that the backend is running.'; }
    finally { this.busy = false; }
  }
}
