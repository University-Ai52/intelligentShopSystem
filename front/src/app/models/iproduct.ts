import { ApiResponse } from "./api-response";
import { ICategory } from "./i-category";

export interface IProduct {
  _id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  rating?: number;
  compareAtPrice?: number;
  sku: string;
  stock: number;
  images: string[];
  category: ICategory;
  tags: string[];
  isActive: boolean;
  isDeleted: boolean;
  isFeatured: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface ProductResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}

export interface ProductDetailsResponse extends ApiResponse<IProduct> {}