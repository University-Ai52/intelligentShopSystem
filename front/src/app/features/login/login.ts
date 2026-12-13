import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-login',
  imports: [FormsModule],
  templateUrl: './login.html',
})
export class LoginComponent implements OnInit {
  showPassword = signal<boolean>(false);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  isDarkMode = false;
  loading = false;
  errorMessage = signal('');
  successMessage = '';
  loginData = { email: '', password: '' };
  emailError = signal('');
  passwordError = signal('');
  fieldErrors = [this.emailError, this.passwordError]

  hasLoginError(): boolean {
    return !!(this.emailError() || this.passwordError() || this.errorMessage());
  }

  ngOnInit(): void {
    const savedTheme = localStorage.getItem('theme');
    this.isDarkMode = savedTheme === 'dark' || (savedTheme !== 'light' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.body.classList.toggle('dark-mode', this.isDarkMode);
  }

  toggleTheme(): void {
    this.isDarkMode = !this.isDarkMode;
    document.body.classList.toggle('dark-mode', this.isDarkMode);
    localStorage.setItem('theme', this.isDarkMode ? 'dark' : 'light');
  }

  login(): void {
    this.errorMessage.set('');
    this.emailError.set('');
    this.passwordError.set('');
    this.loading = true;
    this.authService.login(this.loginData).subscribe({
      next: () => {
        this.loading = false; this.successMessage = 'Login successful!';
        void this.router.navigate(['/home']);
      },
      error: (error) => {
        this.loading = false;
        const body = error.error;

        if (Array.isArray(body?.errors)) {
          for (const e of body.errors) {
            if (e.path === 'email') this.emailError.set(e.message);
            else if (e.path === 'password') this.passwordError.set(e.message);
          }
        }

        this.errorMessage.set(body?.message || (error.status === 0 ? 'Cannot reach the server' : 'Something went wrong'));
      }
    });
  }

  goToRegister(): void { this.router.navigate(['/register']); }
}