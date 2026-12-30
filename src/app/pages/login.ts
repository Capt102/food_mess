import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { DataService } from '../data.service';

@Component({
  template: `
    <h1>Food Mess</h1>
    <p>Who is using the app?</p>
    <div class="row">
      <button (click)="enter('Admin')">Admin</button>
      <select #who aria-label="Member name">
        @for (m of data.members; track m) { <option>{{ m }}</option> }
      </select>
      <button (click)="enter(who.value)">Continue as member</button>
    </div>`,
})
export class Login {
  data = inject(DataService);
  private router = inject(Router);
  enter(name: string) {
    this.data.user.set(name);
    this.router.navigateByUrl(name === 'Admin' ? '/dashboard' : '/attendance');
  }
}
