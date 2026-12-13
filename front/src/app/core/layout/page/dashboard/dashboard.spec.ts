import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AuthService } from '../../../auth/auth.service';
import { UserService } from '../../../../services/user.service';
import { Dashboard } from './dashboard';

describe('Dashboard', () => {
  let component: Dashboard;
  let fixture: ComponentFixture<Dashboard>;
  const profileUser = {
    _id: 'user-id',
    firstName: 'John',
    lastName: 'Smith',
    email: 'john@example.com',
    phone: '123456789',
    address: {
      street: '1 Main Street',
      city: 'Springfield',
      state: 'CA',
      zip: '90210',
      country: 'US',
    },
    dateOfBirth: '1990-01-01',
    gender: 'prefer-not-to-say' as const,
    role: 'customer' as const,
  };
  const userService = {
    me: vi.fn(),
    updateMe: vi.fn(),
  };
  const authService = {
    updateCurrentUser: vi.fn(),
    logout: vi.fn(),
  };

  beforeEach(async () => {
    userService.me.mockReset().mockResolvedValue(profileUser);
    userService.updateMe.mockReset();
    authService.updateCurrentUser.mockReset();
    authService.logout.mockReset();
    await TestBed.configureTestingModule({
      imports: [Dashboard],
      providers: [
        provideRouter([]),
        { provide: UserService, useValue: userService },
        { provide: AuthService, useValue: authService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Dashboard);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('saves editable profile fields and updates the signed-in user', async () => {
    const updatedUser = { ...profileUser, firstName: 'Jane' };
    userService.updateMe.mockResolvedValue(updatedUser);
    component.profileForm.setValue({
      firstName: 'Jane',
      lastName: 'Smith',
      email: 'john@example.com',
      phone: '123456789',
      address: {
        street: '1 Main Street',
        city: 'Springfield',
        state: 'CA',
        zip: '90210',
        country: 'US',
      },
      dateOfBirth: '1990-01-01',
      gender: 'prefer-not-to-say',
    });

    await component.saveProfile();

    expect(userService.updateMe).toHaveBeenCalledWith({
      firstName: 'Jane',
      lastName: 'Smith',
      email: 'john@example.com',
      phone: '123456789',
      address: {
        street: '1 Main Street',
        city: 'Springfield',
        state: 'CA',
        zip: '90210',
        country: 'US',
      },
      dateOfBirth: '1990-01-01',
      gender: 'prefer-not-to-say',
    });
    expect(authService.updateCurrentUser).toHaveBeenCalledWith(updatedUser);
    expect(component.successMessage()).toBe('Your profile has been updated.');
  });
});
