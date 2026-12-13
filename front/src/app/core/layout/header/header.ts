import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../auth/auth.service';

@Component({
  imports: [CommonModule, RouterLink, RouterLinkActive],
  selector: 'app-header',
  templateUrl: './header.html',
})
export class Header implements OnInit {
  readonly links = [
    { href: '/home', label: 'Home' },
    { href: '/about', label: 'About' },
    { href: '/product', label: 'Product' }
  ];
  readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  ngOnInit(): void {
    void this.auth.ensureSession();
  }

  logout(): void {
    this.auth.logout();
    void this.router.navigate(['/home']);
  }
}
