import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../auth/auth.service';
import { UserService } from '../../../services/user.service';

@Component({
  imports: [CommonModule,RouterLink,RouterLinkActive],
  selector: 'app-header',
  styleUrl: './header.css',
  templateUrl: './header.html',
})
export class Header implements OnInit {
  username = signal('')
  ngOnInit(): void {
    this.user.me().then(value => this.username.set(`${value.firstName} ${value.lastName}`) )
  }
  links = [{href: '/home', label: 'Home'}, {href: '/about', label: 'About'}, {href: '/product', label: 'Product'}];
  auth = inject(AuthService);
  user = inject(UserService);
  
}
