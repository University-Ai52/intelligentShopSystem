import { AddressItem } from './address-item';

export type Gender = 'female' | 'male' | 'non-binary' | 'prefer-not-to-say';

export interface IUser {
  _id?: string;
  email: string;
  password?: string;
  firstName: string;
  lastName: string;
  role?: 'customer' | 'admin';
  isActive?: boolean;
  phone?: string;
  address?: AddressItem;
  dateOfBirth?: string;
  gender?: Gender;
  avatarUrl?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface IUserProfileUpdate {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: AddressItem;
  dateOfBirth: string;
  gender: Gender | '';
  avatar?: File;
}
