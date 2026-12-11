import { Component, Input, inject, output } from '@angular/core';

import { Router } from '@angular/router';

import { IProduct } from '../../../models/iProduct';
import { CartServices } from '../../../services/cart-services';
import { AuthService } from '../../../core/auth/auth.service';

@Component({
  selector: 'app-card',
  standalone: true,
  templateUrl: './card.html',
  styleUrl: './card.css'
})
export class CardComponent {

  @Input() product!: IProduct;

  cartService = inject(CartServices);
  router = inject(Router);

  productDelete = output<string>();
  auth = inject(AuthService);
  cart = inject(CartServices);

  viewProduct() {
    this.router.navigate(['/product', this.product.slug || this.product._id]);
  }

  deleteProduct() {
    this.productDelete.emit(this.product.slug);
  }

   async addToCart(productId: string) {
    if (this.auth.isAuthenticated()) {
      await this.cart.addItem(productId, 1);
      this.router.navigate(['/cart'])
    }
    else
      this.router.navigate(['/login'])
  }

}