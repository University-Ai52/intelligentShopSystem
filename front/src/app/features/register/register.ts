import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-register',
  imports: [FormsModule],
  templateUrl: './register.html'
})
export class RegisterComponent {
  private authService = inject(AuthService);

  registerData = { firstName: '', lastName: '', email: '', password: '', confirmPassword: '' };
  loading = signal(false);
  errorMessage = signal('');
  successMessage = signal('');
  router = inject(Router)

  register() {
    console.log('register called');
    this.errorMessage.set('');
    this.successMessage.set('');

    if (this.registerData.password !== this.registerData.confirmPassword) {
      this.errorMessage.set('Passwords do not match');
      return;
    }

    // ما تبعتش confirmPassword للـ API لأن الـ validation ممكن يرفض حقل زيادة
    const { confirmPassword, ...payload } = this.registerData;

    this.loading.set(true);
    this.authService.register(payload).subscribe({
      next: () => {
        this.loading.set(false);
        this.successMessage.set('Account created!');
      },
      error: (err) => {
        this.loading.set(false);
        this.errorMessage.set(err?.error?.message ?? 'Registration failed');
      },
    });
  }
  goToLogin(): void { this.router.navigate(['/login']); }
  
}