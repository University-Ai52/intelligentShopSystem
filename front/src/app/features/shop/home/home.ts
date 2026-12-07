import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ProductService } from '../../../services/product-service';
import { IProduct } from '../../../models/iProduct';
import { Recommendation } from '../../../core/layout/recommendation/recommendation';
import { CategoryService } from '../../../services/category-service';

@Component({
  imports: [Recommendation, RouterLink],
  selector: 'app-home',
  styleUrl: './home.css',
  templateUrl: './home.html',
})
export class Home implements OnInit {
  bestProducts: IProduct[] = [];

  constructor(
    private productService: ProductService,
    private categoryService: CategoryService
  ) {}

  get categoryResource() {
    return this.categoryService.categories;
  }

  async ngOnInit() {
    try {
      const response = await this.productService.getBestProducts(8);
      this.bestProducts = response.data;
    } catch (error) {
      console.error('Failed to load best products', error);
    }
  }
}
