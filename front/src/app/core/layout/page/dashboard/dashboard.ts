import { Component, computed, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { UserService } from '../../../../services/user.service';
import { Gender, IUser } from '../../../../models/iuser';
import { AuthService } from '../../../auth/auth.service';

@Component({
  imports: [ReactiveFormsModule, RouterLink, RouterLinkActive],
  selector: 'app-dashboard',
  styleUrl: './dashboard.css',
  templateUrl: './dashboard.html',
})
export class Dashboard implements OnInit, OnDestroy {
  private readonly formBuilder = inject(FormBuilder);
  readonly user = signal<IUser | null>(null);
  readonly isLoading = signal(true);
  readonly isSaving = signal(false);
  readonly errorMessage = signal('');
  readonly successMessage = signal('');
  readonly avatarErrorMessage = signal('');
  readonly selectedAvatar = signal<File | null>(null);
  readonly avatarPreview = signal<string | null>(null);
  readonly savedAvatarUrl = signal<string | null>(null);
  readonly avatarSrc = computed(() => {
    const preview = this.avatarPreview();
    return preview ?? this.savedAvatarUrl() ?? '';
  });
  readonly maxDateOfBirth = new Date().toISOString().slice(0, 10);
  readonly profileForm = this.formBuilder.nonNullable.group({
    firstName: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(80)]],
    lastName: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(80)]],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', [Validators.maxLength(30)]],
    address: this.formBuilder.nonNullable.group({
      street: [''],
      city: [''],
      state: [''],
      zip: [''],
      country: [''],
    }),
    dateOfBirth: [''],
    gender: this.formBuilder.nonNullable.control<Gender | ''>(''),
  });

  readonly userService = inject(UserService);
  readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  async ngOnInit(): Promise<void> {
    try {
      const user = await this.userService.me();
      this.user.set(user);
      this.profileForm.setValue({
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone ?? '',
        address: {
          street: user.address?.street ?? '',
          city: user.address?.city ?? '',
          state: user.address?.state ?? '',
          zip: user.address?.zip ?? '',
          country: user.address?.country ?? '',
        },
        dateOfBirth: user.dateOfBirth?.slice(0, 10) ?? '',
        gender: user.gender ?? '',
      });
      if (user.avatarUrl) await this.loadAvatar();
    } catch (error) {
      this.errorMessage.set(this.getErrorMessage(error, 'Could not load your profile.'));
    } finally {
      this.isLoading.set(false);
    }
  }

  onAvatarSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    this.avatarErrorMessage.set('');
    if (!file) return;

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      this.avatarErrorMessage.set('Choose a JPEG, PNG, or WebP image.');
      input.value = '';
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      this.avatarErrorMessage.set('Avatar image must be 5 MB or smaller.');
      input.value = '';
      return;
    }

    const previousPreview = this.avatarPreview();
    if (previousPreview) URL.revokeObjectURL(previousPreview);
    this.selectedAvatar.set(file);
    this.avatarPreview.set(URL.createObjectURL(file));
  }

  async saveProfile(): Promise<void> {
    this.errorMessage.set('');
    this.successMessage.set('');
    if (this.profileForm.invalid) {
      this.profileForm.markAllAsTouched();
      this.errorMessage.set('Please check the information you entered.');
      return;
    }

    this.isSaving.set(true);
    try {
      const updatedUser = await this.userService.updateMe({
        ...this.profileForm.getRawValue(),
        avatar: this.selectedAvatar() ?? undefined,
      });
      this.user.set(updatedUser);
      this.auth.updateCurrentUser(updatedUser);
      if (this.selectedAvatar()) await this.loadAvatar();
      this.selectedAvatar.set(null);
      const previousPreview = this.avatarPreview();
      if (previousPreview) URL.revokeObjectURL(previousPreview);
      this.avatarPreview.set(null);
      this.successMessage.set('Your profile has been updated.');
    } catch (error) {
      this.errorMessage.set(this.getErrorMessage(error, 'Could not update your profile.'));
    } finally {
      this.isSaving.set(false);
    }
  }

  logout(): void {
    this.auth.logout();
    void this.router.navigate(['/home']);
  }

  ngOnDestroy(): void {
    const preview = this.avatarPreview();
    if (preview) URL.revokeObjectURL(preview);
    const savedAvatarUrl = this.savedAvatarUrl();
    if (savedAvatarUrl) URL.revokeObjectURL(savedAvatarUrl);
  }

  private async loadAvatar(): Promise<void> {
    try {
      const avatarUrl = URL.createObjectURL(await this.userService.myAvatar());
      const previousAvatarUrl = this.savedAvatarUrl();
      if (previousAvatarUrl) URL.revokeObjectURL(previousAvatarUrl);
      this.savedAvatarUrl.set(avatarUrl);
    } catch (error) {
      this.avatarErrorMessage.set(this.getErrorMessage(error, 'Could not load your profile photo.'));
    }
  }

  private getErrorMessage(error: unknown, fallback: string): string {
    return error instanceof Error ? error.message : fallback;
  }
}
