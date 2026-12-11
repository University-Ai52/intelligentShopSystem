import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ProductService } from '../../../services/product-service';
import { IProduct } from '../../../models/iProduct';
import { CartServices } from '../../../services/cart-services';

@Component({
  selector: 'app-product-details',
  templateUrl: './product-details.html',
  styleUrl: './product-details.css'
})
export class ProductDetails implements OnInit {

  productService = inject(ProductService);
  route = inject(ActivatedRoute);
  cart = inject(CartServices);


  product = signal<IProduct | null>(null);
  selectedImageIndex = 0;
  isAddingToCart = false;
  cartError = '';

  async ngOnInit() {
    const slug = this.route.snapshot.paramMap.get('slug');
    if (!slug) {
      return;
    }

    try {
      const result = await this.productService.getProduct(slug);

      if (!result.data) {
        console.log('Product not found');
        return;
      }

      this.product.set(result.data);
      console.log('Product details:', this.product());
    } catch (error: unknown) {
      console.log(error instanceof Error ? error.message : error);
    }
  }
}