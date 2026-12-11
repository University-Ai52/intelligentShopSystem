import { Component, inject, OnInit, resource } from '@angular/core';
import { AuthService } from '../../auth/auth.service';
import { CartServices } from '../../../services/cart-services';
import { Router } from '@angular/router';
import { ProductService } from '../../../services/product-service';
import { IProduct } from '../../../models/iProduct';
import { from } from 'rxjs';
import { toSignal } from '@angular/core/rxjs-interop';

@Component({
  imports: [],
  selector: 'app-recommendation',
  styleUrl: './recommendation.css',
  templateUrl: './recommendation.html',
})
export class Recommendation implements OnInit {
  ngOnInit(): void {
    this.productService.inStock.set(true);
  }

  auth = inject(AuthService)
  cart = inject(CartServices)
  productService = inject(ProductService)
  products = this.productService.getProducts;
  router = inject(Router)
  

  // isloggedIn = true; 
  // // i want make redirect to cart page if the user not login in redirect for sign up

}
