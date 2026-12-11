import { effect, inject, Injectable, signal } from '@angular/core';
import { HttpClient, httpResource } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { IProduct, ProductDetailsResponse, ProductResponse } from '../models/iProduct';
import { environment } from '../../environments/environment.development';

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  constructor() {
    effect(() => {
      console.log('products:', this.getProducts.value()?.data);
      console.log('error:', this.getProducts.error());
      console.log('status:', this.getProducts.status());
    });

  }

  private apiUrl = `${environment.apiUrl}/products`;
  http = inject(HttpClient);
  // async getProducts(): Promise<ProductResponse<IProduct>> {
  //   return await firstValueFrom(
  //     this.http.get<ProductResponse<IProduct>>(this.apiUrl)
  //   );
  // }
  id = signal<string>('');
  inStock = signal<boolean | null>(null);

  getProducts = httpResource<ProductResponse<IProduct>>(() => ({
    url: this.apiUrl,
    params: this.inStock() === null
      ? undefined
      : { inStock: this.inStock()! },
  }));
  // good if i want add more filters
//   getProducts = httpResource<ProductResponse<IProduct>>(() => {
//   const params: Record<string, string | number | boolean> = {
//     page: this.page(),
//   };

//   if (this.inStock() !== null) params['inStock'] = this.inStock()!;
//   if (this.category()) params['category'] = this.category();

//   return { url: this.apiUrl, params };
// });

  getProductById = httpResource<ProductDetailsResponse>(() => `${this.apiUrl}/${this.id()}`);

  async getBestProducts(limit = 8): Promise<ProductResponse<IProduct>> {
    return await firstValueFrom(
      this.http.get<ProductResponse<IProduct>>(
        `${this.apiUrl}?sort=-rating&limit=${limit}`
      )
    );
  }

  async getProduct(slug: string): Promise<ProductDetailsResponse> {
    return await firstValueFrom(
      this.http.get<ProductDetailsResponse>(
        `${this.apiUrl}/${slug}`
      )
    );
  }

  async addProduct(product: IProduct): Promise<IProduct> {
    return await firstValueFrom(
      this.http.post<IProduct>(
        `${this.apiUrl}/admin`,
        product
      )
    );
  }

  async updateProduct(
    slug: string,
    product: IProduct
  ): Promise<IProduct> {
    return await firstValueFrom(
      this.http.put<IProduct>(
        `${this.apiUrl}/admin/${slug}`,
        product
      )
    );
  }

  async deleteProduct(slug: string): Promise<any> {
    return await firstValueFrom(
      this.http.delete<any>(
        `${this.apiUrl}/admin/${slug}`
      )
    );
  }
}