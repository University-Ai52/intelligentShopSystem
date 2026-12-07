import { inject, Injectable, signal } from '@angular/core';
import { HttpClient, httpResource } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { IProduct, ProductDetailsResponse, ProductResponse } from '../models/iProduct';
import { environment } from '../../environments/environment.development';

@Injectable({
  providedIn: 'root'
})
export class ProductService {

  private apiUrl = `${environment.apiUrl}/products`;
  http = inject(HttpClient);
  // async getProducts(): Promise<ProductResponse<IProduct>> {
  //   return await firstValueFrom(
  //     this.http.get<ProductResponse<IProduct>>(this.apiUrl)
  //   );
  // }
  id = signal<string>('');
  getProducts= httpResource<ProductResponse<IProduct>>(() => this.apiUrl);
  getProductById= httpResource<ProductDetailsResponse>(() => `${this.apiUrl}/${this.id()}`);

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