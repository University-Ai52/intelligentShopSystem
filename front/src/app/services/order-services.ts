import { HttpClient, httpResource } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { IOrder } from '../models/iorder';
import { environment } from '../../environments/environment.development';
export type OrderResponse = { data: IOrder[]; total: number; };
@Service()
export class OrderServices {
    private _http = inject(HttpClient);
    
    orders = httpResource<OrderResponse>(() => `${environment.apiUrl}/orders`);
}
