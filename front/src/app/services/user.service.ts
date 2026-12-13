import { Injectable, Service, signal } from '@angular/core';
import { IUser, IUserProfileUpdate } from '../models/iuser';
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

    this.currentUser.set(data);
    return data;
  }

  async myAvatar(): Promise<Blob> {
    const token = localStorage.getItem('accessToken');
    const response = await fetch(`${this.apiUrl}/me/avatar`, {
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      }
    });

    if (!response.ok) {
      const data = await response.json();
      throw new Error(data?.message || 'Failed to load profile photo');
    }

    return response.blob();
  }

  async updateMe(profile: IUserProfileUpdate): Promise<IUser> {
    const token = localStorage.getItem('accessToken');
    const body = new FormData();
    body.append('firstName', profile.firstName);
    body.append('lastName', profile.lastName);
    body.append('email', profile.email);
    body.append('phone', profile.phone);
    body.append('address', JSON.stringify(profile.address));
    body.append('dateOfBirth', profile.dateOfBirth);
    body.append('gender', profile.gender);
    if (profile.avatar) {
      body.append('avatar', profile.avatar);
    }
    const response = await fetch(`${this.apiUrl}/me`, {
      method: 'PATCH',
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      },
      body
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data?.message || 'Failed to update profile');
    }

    this.currentUser.set(data);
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
