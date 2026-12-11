import { Component, effect, inject, OnInit, resource } from "@angular/core";
import { ProductService } from "../../../../services/product-service";
import { CardComponent } from "../../../../features/products/cards/card";
import { IProduct } from "../../../../models/iProduct";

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

  products = this.productService.getProducts;



  async deleteProduct(slug: string) {
    try {
      await this.productService.deleteProduct(slug);

      // this.products = this.products?.filter(
      //   product => product.slug !== slug
      // );

      console.log('Product deleted successfully');

    } catch (error) {
      console.log(error);
    }
  }
}