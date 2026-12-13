import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CartServices } from '../../../services/cart-services';
import { ProductService } from '../../../services/product-service';

@Component({
  imports: [RouterLink],
  selector: 'app-recommendation',
  styleUrl: './recommendation.css',
  templateUrl: './recommendation.html',
})
export class Recommendation {
  readonly cart = inject(CartServices);
  readonly recommendations = inject(ProductService).recommendedProducts;
}
