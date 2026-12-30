import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DataService, today } from '../data.service';

@Component({
  template: `
    <h2>Mark absence</h2>
    <div class="row">
      <input type="date" aria-label="Date" [min]="min" [value]="date()" (change)="pick($any($event.target).value)">
      <button (click)="toggle()">{{ isAbsent() ? 'Cancel absence' : 'Mark absent' }}</button>
    </div>
    <p role="status">You are marked {{ isAbsent() ? 'absent' : 'present' }} on {{ date() }}.</p>
    <h3>Upcoming absences</h3>
    @for (d of mine(); track d) { <p>{{ d }}</p> } @empty { <p>None. Pick a date above to add one.</p> }`,
})
export class Attendance {
  data = inject(DataService);
  min = today();
  date = signal(today());
  isAbsent = computed(() => this.data.absentOn(this.date()).includes(this.data.user()));
  mine = computed(() => Object.keys(this.data.absences())
    .filter(d => d >= this.min && this.data.absentOn(d).includes(this.data.user())).sort());
  pick(v: string) { if (v >= this.min) this.date.set(v); }
  toggle() { this.data.setAbsent(this.date(), this.data.user(), !this.isAbsent()); }
}

@Component({
  imports: [FormsModule],
  template: `
    <h2>Reviews</h2>
    @if (data.user() !== 'Admin') {
      <form class="row" (ngSubmit)="share()">
        <select name="rating" aria-label="Rating" [(ngModel)]="rating">
          @for (n of [5, 4, 3, 2, 1]; track n) { <option [ngValue]="n">{{ n }} ★</option> }
        </select>
        <textarea name="text" placeholder="How was the food?" [(ngModel)]="text"></textarea>
        <button>Share review</button>
      </form>
    }
    @for (r of data.reviews(); track r.id) {
      <p><strong>{{ r.name }}</strong> {{ r.rating }} ★ on {{ r.date }}<br>{{ r.text }}</p>
    } @empty { <p>No reviews yet.</p> }`,
})
export class Reviews {
  data = inject(DataService);
  rating = 5;
  text = '';
  share() {
    if (!this.text.trim()) return;
    this.data.reviews.update(l => [{ id: Date.now(), name: this.data.user(), rating: this.rating, text: this.text.trim(), date: today() }, ...l]);
    this.text = '';
  }
}
