import { Injectable, signal, effect, WritableSignal } from '@angular/core';

export interface Expense { id: number; date: string; item: string; amount: number; }
export interface Review { id: number; name: string; rating: number; text: string; date: string; }

export function today(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function stored<T>(key: string, initial: T): WritableSignal<T> {
  let value = initial;
  try { value = JSON.parse(localStorage.getItem(key) ?? '') as T; } catch { /* first visit */ }
  const s = signal<T>(value);
  effect(() => localStorage.setItem(key, JSON.stringify(s())));
  return s;
}

@Injectable({ providedIn: 'root' })
export class DataService {
  // Sample members: change these names
  readonly members = ['Anu', 'Basil', 'Divya', 'Faisal', 'Gokul', 'Meera', 'Nikhil', 'Sana'];
  user = stored('mess-user', '');
  expenses = stored<Expense[]>('mess-expenses', [
    { id: 1, date: today(), item: 'Rice', amount: 1200 },
    { id: 2, date: today(), item: 'Vegetables', amount: 650 },
  ]);
  absences = stored<Record<string, string[]>>('mess-absences', {});
  reviews = stored<Review[]>('mess-reviews', []);

  absentOn(date: string): string[] { return this.absences()[date] ?? []; }
  countOn(date: string): number { return this.members.length - this.absentOn(date).length; }

  setAbsent(date: string, name: string, absent: boolean) {
    const others = this.absentOn(date).filter(n => n !== name);
    this.absences.update(a => ({ ...a, [date]: absent ? [...others, name] : others }));
  }
}
