import { provideZonelessChangeDetection, inject } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter, Router, Routes, CanActivateFn } from '@angular/router';
import { App } from './app/app';
import { DataService } from './app/data.service';
import { Login } from './app/pages/login';
import { Dashboard, Expenses, Monthly } from './app/pages/admin';
import { Attendance, Reviews } from './app/pages/member';

const only = (role: 'admin' | 'member' | 'any'): CanActivateFn => () => {
  const user = inject(DataService).user();
  const ok = !!user && (role === 'any' || (role === 'admin') === (user === 'Admin'));
  return ok || inject(Router).parseUrl('/');
};
const routes: Routes = [
  { path: '', component: Login },
  { path: 'dashboard', component: Dashboard, canActivate: [only('admin')] },
  { path: 'expenses', component: Expenses, canActivate: [only('admin')] },
  { path: 'monthly', component: Monthly, canActivate: [only('admin')] },
  { path: 'attendance', component: Attendance, canActivate: [only('member')] },
  { path: 'reviews', component: Reviews, canActivate: [only('any')] },
  { path: '**', redirectTo: '' },
];
bootstrapApplication(App, { providers: [provideZonelessChangeDetection(), provideRouter(routes)] })
  .catch(err => console.error(err));
