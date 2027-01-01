import { Injectable, signal } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

export interface Member { id: number; username: string; first_name: string; last_name: string; role: 'admin' | 'member'; }
export interface Expense { id: number; date: string; item: string; amount: number; }
export interface Review { id: number; name: string; rating: number; text: string; date: string; }
export interface Absence { id: number; date: string; member: number; member_name: string; }
export function today(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

@Injectable({ providedIn: 'root' })
export class DataService {
  private readonly base = 'http://localhost:8000/api';
  private token = localStorage.getItem('mess-access') ?? '';
  readonly user = signal<Member | null>(null);
  readonly members = signal<Member[]>([]);
  readonly expenses = signal<Expense[]>([]);
  readonly absences = signal<Absence[]>([]);
  readonly reviews = signal<Review[]>([]);
  ready: Promise<void>;
  constructor(private http: HttpClient) { this.ready = this.token ? this.initialize() : Promise.resolve(); }
  private headers() { return new HttpHeaders({ Authorization: `Bearer ${this.token}` }); }
  private async get<T>(url: string): Promise<T> { return firstValueFrom(this.http.get<T>(`${this.base}${url}`, { headers: this.headers() })); }
  private async post<T>(url: string, body: unknown): Promise<T> { return firstValueFrom(this.http.post<T>(`${this.base}${url}`, body, { headers: this.headers() })); }
  async login(username: string, password: string) {
    const result = await firstValueFrom(this.http.post<{ access: string; refresh: string }>(`${this.base}/auth/token/`, { username, password }));
    this.token = result.access;
    localStorage.setItem('mess-access', result.access);
    localStorage.setItem('mess-refresh', result.refresh);
    this.ready = this.initialize();
    await this.ready;
  }
  async initialize() {
    try {
      this.user.set(await this.get<Member>('/me/'));
      const [members, expenses, absences, reviews] = await Promise.all([
        this.get<Member[]>('/members/'), this.get<Expense[]>('/expenses/'),
        this.get<Absence[]>('/absences/'), this.get<Review[]>('/reviews/'),
      ]);
      this.members.set(members); this.expenses.set(expenses); this.absences.set(absences); this.reviews.set(reviews);
    } catch { this.logout(); }
  }
  logout() {
    this.token = '';
    localStorage.removeItem('mess-access'); localStorage.removeItem('mess-refresh');
    this.user.set(null); this.expenses.set([]); this.absences.set([]); this.reviews.set([]);
  }
  absentOn(date: string): string[] { return this.absences().filter(a => a.date === date).map(a => a.member_name); }
  countOn(date: string): number { return this.members().length - this.absences().filter(a => a.date === date).length; }
  async addExpense(data: Pick<Expense, 'date' | 'item' | 'amount'>) {
    const expense = await this.post<Expense>('/expenses/', data); this.expenses.update(list => [expense, ...list]);
  }
  async removeExpense(id: number) {
    await firstValueFrom(this.http.delete(`${this.base}/expenses/${id}/`, { headers: this.headers() }));
    this.expenses.update(list => list.filter(e => e.id !== id));
  }
  async setAbsent(date: string, absent: boolean) {
    const current = this.absences().find(a => a.date === date && a.member === this.user()?.id);
    if (absent && !current) {
      const added = await this.post<Absence>('/absences/', { date }); this.absences.update(list => [...list, added]);
    } else if (!absent && current) {
      await firstValueFrom(this.http.delete(`${this.base}/absences/${current.id}/`, { headers: this.headers() }));
      this.absences.update(list => list.filter(a => a.id !== current.id));
    }
  }
  async addReview(rating: number, text: string) {
    const review = await this.post<Review>('/reviews/', { rating, text }); this.reviews.update(list => [review, ...list]);
  }
}
