import { inject, Service } from '@angular/core';
import { ICategory } from '../models/i-category';
import { httpResource } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { Observable } from 'rxjs/internal/Observable';

export type CategoryResponse = { data: ICategory[]; success: boolean; };
@Service()
export class CategoryService {
    // private _http = inject(HttpClient);
    // old way to make get request and you use observable to subscribe to the response
    // getCategories(): Observable<CategoryResponse>  {
    //     return this._http.get<CategoryResponse>(`${environment.apiUrl}/categories`);
    // }
    categories = httpResource<CategoryResponse>(() => `${environment.apiUrl}/categories`);
}
