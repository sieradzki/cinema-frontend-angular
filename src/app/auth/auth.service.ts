import { HttpClient } from '@angular/common/http';
import { Token } from '@angular/compiler';
import { computed, inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { tap } from 'rxjs';

export interface LoginDto { email: string; password: string; }
export interface RegisterDto { userName: string; email: string; firstName: string; lastName: string; password: string; }
interface TokenResp { token: string; }

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = '/api/Account';

  private http = inject(HttpClient);
  private router = inject(Router);

  private rawToken = signal<string | null>(
    localStorage.getItem('jwt')
  );

  readonly token = computed(() => this.rawToken());
  readonly isLoggedIn = computed(() => !!this.token());

  readonly roles = computed<string[]>(() => {
    const t = this.token();
    if (!t) return [];
    try {
      const payload = JSON.parse(atob(t.split('.')[1]));
      const r = payload['role'] || payload['roles'];
      return Array.isArray(r) ? r : [r];
    } catch {
      return [];
    }
  });

  readonly userId = computed<string>(() => {
    const t = this.token();
    if (!t) return '';
    try {
      const payload = JSON.parse(atob(t.split('.')[1]));
      const r = payload['nameid'];
      return r;
    } catch {
      return '';
    }
  });

  readonly userName = computed<string>(() => {
    const t = this.token();
    if (!t) return '';
    try {
      const payload = JSON.parse(atob(t.split('.')[1]));
      const r = payload['given_name'];
      return r;
    } catch {
      return '';
    }
  });

  login(dto: LoginDto) {
    localStorage.removeItem('jwt');
    this.logout();
    return this.http.post<TokenResp>(`${this.apiUrl}/login`, dto)
      .pipe(
        tap(res => {
          localStorage.setItem('jwt', res.token);
          this.rawToken.set(res.token);
          this.router.navigate(['/']);
        })
      );
  }

  register(dto: RegisterDto) {
    return this.http.post(`${this.apiUrl}/register`, dto);
  }

  logout() {
    localStorage.removeItem('jwt');
    this.rawToken.set(null);
    this.router.navigate(['/']);
  }

  constructor() { }
}
