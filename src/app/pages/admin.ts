import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DataService, today } from '../data.service';

@Component({
  template: `
    <h2>Food count</h2>
    <div class="row"><input type="date" aria-label="Date" [value]="date()" (change)="pick($any($event.target).value)"></div>
    <p class="big">{{ data.countOn(date()) }}</p>
    <p>of {{ data.members().length }} members want food</p>
    <h3>Absent</h3>
    @for (n of data.absentOn(date()); track n) { <p>{{ n }}</p> } @empty { <p>Nobody is absent.</p> }`,
})
export class Dashboard {
  data = inject(DataService);
  date = signal(today());
  pick(v: string) { if (v) this.date.set(v); }
}

@Component({
  imports: [FormsModule],
  template: `
    <h2>Expenses</h2>
    <form class="row" (ngSubmit)="add()">
      <input type="date" name="date" aria-label="Date" [(ngModel)]="date" required>
      <input name="item" placeholder="Item" [(ngModel)]="item" required>
      <input type="number" name="amount" placeholder="Amount (₹)" min="1" [(ngModel)]="amount" required>
      <button>Add expense</button>
    </form>
    <table>
      <tr><th>Date</th><th>Item</th><th>Amount</th><th></th></tr>
      @for (e of data.expenses(); track e.id) {
        <tr><td>{{ e.date }}</td><td>{{ e.item }}</td><td>₹{{ e.amount }}</td>
            <td><button (click)="remove(e.id)">Delete</button></td></tr>
      }
    </table>`,
})
export class Expenses {
  data = inject(DataService);
  date = today();
  item = '';
  amount: number | null = null;
  add() {
    const amount = Number(this.amount);
    if (!this.date || !this.item.trim() || !(amount > 0)) return;
    void this.data.addExpense({ date: this.date, item: this.item.trim(), amount });
    this.item = '';
    this.amount = null;
  }
  remove(id: number) { void this.data.removeExpense(id); }
}

@Component({
  template: `
    <h2>Monthly details</h2>
    <div class="row"><input type="month" aria-label="Month" [value]="month()" (change)="pick($any($event.target).value)"></div>
    <table>
      <tr><th>Total expenses</th><td>₹{{ total() }}</td></tr>
      <tr><th>Meal days counted</th><td>{{ days().length }}</td></tr>
      <tr><th>Total member-days with food</th><td>{{ meals() }}</td></tr>
      <tr><th>Cost per member-day</th><td>₹{{ meals() ? (total() / meals()).toFixed(2) : 0 }}</td></tr>
    </table>
    <h3>Member details</h3>
    <table>
      <tr><th>Name</th><th>Present</th><th>Absent</th></tr>
      @for (m of data.members(); track m.id) {
        <tr><td>{{ m.first_name || m.username }}</td><td>{{ days().length - absent(m.username) }}</td><td>{{ absent(m.username) }}</td></tr>
      }
    </table>`,
})
export class Monthly {
  data = inject(DataService);
  month = signal(today().slice(0, 7));
  // Days of the chosen month up to today
  days = computed(() => {
    const [y, m] = this.month().split('-').map(Number);
    return Array.from({ length: new Date(y, m, 0).getDate() },
      (_, i) => `${this.month()}-${String(i + 1).padStart(2, '0')}`).filter(d => d <= today());
  });
  total = computed(() => this.data.expenses()
    .filter(e => e.date.startsWith(this.month())).reduce((s, e) => s + e.amount, 0));
  meals = computed(() => this.days().reduce((s, d) => s + this.data.countOn(d), 0));
  absent(name: string) {
    const member = this.data.members().find(m => m.username === name);
    return member ? this.days().filter(d => this.data.absences().some(a => a.date === d && a.member === member.id)).length : 0;
  }
  pick(v: string) { if (v) this.month.set(v); }
}
