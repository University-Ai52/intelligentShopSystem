import { Component } from '@angular/core';

@Component({
  imports: [],
  selector: 'app-recommendation',
  styleUrl: './recommendation.css',
  templateUrl: './recommendation.html',
})
export class Recommendation {
  products = [
    {
      _id: '1',
      name: 'Nike Shoes',
      price: 99.99,
      image: 'https://via.placeholder.com/150',
    },
    {
      _id: '2',
      name: 'Adidas Shoes',
      price: 89.99,
      image: 'https://via.placeholder.com/150',
    },
    {
      _id: '3',
      name: 'Puma Shoes',
      price: 79.99,
      image: 'https://via.placeholder.com/150',
    },
    {
      _id: '4',
      name: 'Reebok Shoes',
      price: 69.99,
      image: 'https://via.placeholder.com/150',
    }
  ];
}
