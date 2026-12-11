import { inject, Injectable } from '@angular/core';
import { CartResponse } from '../models/cart-response';
import { environment } from '../../environments/environment';
import { AuthService } from '../core/auth/auth.service';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class CartServices {
  private readonly CartApiUrl = `${environment.apiUrl}/cart`;
  auth= inject(AuthService);
  router = inject(Router);


  private getHeaders(): Record<string, string> {
    const token = localStorage.getItem('accessToken');
    return {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    };
  }
// you should rewrite this is code 
  async getCart(): Promise<CartResponse> {
    const response = await fetch(this.CartApiUrl, {
      method: 'GET',
      headers: this.getHeaders()
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data?.message || 'Failed to fetch cart');
    }

    return data;
  }

  async addItem(productId: string, quantity: number): Promise<CartResponse> {
    const response = await fetch(`${this.CartApiUrl}/items`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({ productId, quantity })
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data?.message || 'Failed to add item');
    }

    return data;
  }

  async updateItem(productId: string, quantity: number): Promise<CartResponse> {
    const response = await fetch(`${this.CartApiUrl}/items/${productId}`, {
      method: 'PATCH',
      headers: this.getHeaders(),
      body: JSON.stringify({ quantity })
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data?.message || 'Failed to update cart item');
    }

    return data;
  }

  async removeItem(productId: string): Promise<{ success: boolean; data?: string; message?: string }> {
    const response = await fetch(`${this.CartApiUrl}/items/${productId}`, {
      method: 'DELETE',
      headers: this.getHeaders()
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data?.message || 'Failed to remove item');
    }

    return data;
  }

  async clearCart(): Promise<{ success: boolean; message: string }> {
    const response = await fetch(this.CartApiUrl, {
      method: 'DELETE',
      headers: this.getHeaders()
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data?.message || 'Failed to clear cart');
    }

    return data;
  }

   async addToCart(productId: string) {
    if (this.auth.isAuthenticated()) {
      await this.addItem(productId, 1);
      this.router.navigate(['/cart'])
    }
    else
      this.router.navigate(['/login'])
  }
}

