import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, provideRouter, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { authInterceptor } from './auth.interceptor';
import { roleGuard } from './role.guard';

describe('roleGuard', () => {
  let httpMock: HttpTestingController;
  let router: Router;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting()
      ]
    });
    httpMock = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
  });

  afterEach(() => httpMock.verify());

  const runGuard = () => TestBed.runInInjectionContext(() =>
    roleGuard(['admin'])(
      {} as ActivatedRouteSnapshot,
      { url: '/admin/dashboard' } as RouterStateSnapshot
    )
  );

  it('redirects forged tokens to sign-in instead of allowing the admin route', async () => {
    localStorage.setItem('accessToken', 'forged-token');
    const decision = Promise.resolve(runGuard());

    const req = httpMock.expectOne('http://localhost:3000/api/v1/auth/me');
    expect(req.request.headers.get('Authorization')).toBe('Bearer forged-token');
    req.flush({ message: 'Invalid token' }, { status: 401, statusText: 'Unauthorized' });

    const result = await decision;
    expect(result).toBeInstanceOf(UrlTree);
    expect(router.serializeUrl(result as UrlTree)).toContain('/login');
    expect(localStorage.getItem('accessToken')).toBeNull();
  });

  it('redirects authenticated customers away from the admin route', async () => {
    localStorage.setItem('accessToken', 'valid-customer-token');
    const decision = Promise.resolve(runGuard());

    const req = httpMock.expectOne('http://localhost:3000/api/v1/auth/me');
    req.flush({
      _id: 'customer-id',
      email: 'customer@example.com',
      firstName: 'Customer',
      lastName: 'User',
      role: 'customer'
    });

    const result = await decision;
    expect(result).toBeInstanceOf(UrlTree);
    expect(router.serializeUrl(result as UrlTree)).toBe('/home');
  });
});
