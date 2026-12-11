import { Injectable, Service, signal } from '@angular/core';
import { IUser } from '../models/iuser';
import { environment } from '../../environments/environment';
@Service()
export class UserService {
  private readonly apiUrl = `${environment.apiUrl}/auth`;

  async me(): Promise<IUser> {
    const token = localStorage.getItem('accessToken');
    const response = await fetch(`${this.apiUrl}/me`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      }
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data?.message || 'Failed to load user');
    }

    return data;
  }
  currentUser = signal<IUser | null>(null);


  async loadMe(): Promise<void> {
    try {
      this.currentUser.set(await this.me());
    } catch {
      this.currentUser.set(null);
    }
  }

  clear(): void {
    this.currentUser.set(null);
  }

}
