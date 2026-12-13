import { HttpClient } from '@angular/common/http';
import { Injectable, Service, computed, effect, inject, resource, signal } from '@angular/core';
import { Observable, single, tap } from 'rxjs';
import { UserService } from '../../services/user.service';
import { IUser } from '../../models/iuser';
import { environment } from '../../../environments/environment.development';

export interface LoginRequest { email: string; password: string; }
export interface RegisterRequest { firstName: string; lastName: string; email: string; password: string; }
export interface AuthResponse {
  user?: IUser;
  accessToken?: string;
  refreshToken?: string;
  token?: string;
}
@Service()
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl =`${environment.apiUrl}/auth`;
  private readonly userState = signal<IUser | null>(null);
  readonly currentUser = this.userState.asReadonly();
  private sessionToken: string | null = null;
  private sessionVerified = false;

  login(credentials: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/login`, credentials).pipe(
      tap((response) => this.storeSession(response))
    );
  }

  register(user: RegisterRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/register`, user);
  }

  isAuthenticated(): boolean {
    return Boolean(
      this.userState() &&
      this.sessionToken &&
      localStorage.getItem('accessToken') === this.sessionToken
    );
  }

  updateCurrentUser(user: IUser): void {
    if (this.isAuthenticated()) this.userState.set(user);
  }

  ensureSession(): Promise<IUser | null> {
    const token = localStorage.getItem('accessToken');
    if (!token) {
      this.clearSession();
      return Promise.resolve(null);
    }

    if (this.sessionVerified && this.sessionToken === token && this.userState()) {
      return Promise.resolve(this.userState());
    }

    this.sessionToken = null;
    this.sessionVerified = false;
    this.userState.set(null);

    return new Promise((resolve) => {
      this.http.get<IUser>(`${this.apiUrl}/me`).subscribe({
        next: (user) => {
          if (localStorage.getItem('accessToken') !== token) {
            resolve(null);
            return;
          }
          this.sessionToken = token;
          this.sessionVerified = true;
          this.userState.set(user);
          resolve(user);
        },
        error: (error: { status?: number }) => {
          if (localStorage.getItem('accessToken') === token && (error.status === 401 || error.status === 403)) {
            this.clearSession();
          }
          resolve(null);
        }
      });
    });
  }

  logout(): void {
    this.clearSession();
  }

  private storeSession(response: AuthResponse): void {
    const token = response.accessToken ?? response.token;
    if (!token) {
      this.clearSession();
      throw new Error('The login response did not include an access token');
    }

    localStorage.setItem('accessToken', token);
    if (response.refreshToken) localStorage.setItem('refreshToken', response.refreshToken);
    else localStorage.removeItem('refreshToken');

    this.sessionToken = token;
    this.sessionVerified = false;
    this.userState.set(response.user ?? null);
  }

  private clearSession(): void {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
    this.sessionToken = null;
    this.sessionVerified = false;
    this.userState.set(null);
  }
}
