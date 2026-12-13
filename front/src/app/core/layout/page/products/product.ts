import { Component, effect, inject } from "@angular/core";
import { ProductService } from "../../../../services/product-service";
import { CardComponent } from "../../../../features/products/cards/card";

@Component({
  selector: 'app-products',
  templateUrl: './product.html',
  imports: [CardComponent],
  styleUrl: './product.css'
})
export class product {
constructor() {
  effect(() => {
    console.log('Products:', this.products);
  });
}

  productService = inject(ProductService);

  readonly products = this.productService.getProducts;

  setSortOrder(event: Event): void {
    const target = event.target;
    if (!(target instanceof HTMLSelectElement)) return;
    this.productService.sortOrder.set(target.value === 'stock' ? 'stock' : '-stock');
  }
}