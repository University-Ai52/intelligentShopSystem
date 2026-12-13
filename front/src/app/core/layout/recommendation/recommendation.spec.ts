import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { CartServices } from '../../../services/cart-services';
import { ProductService } from '../../../services/product-service';
import { Recommendation } from './recommendation';

describe('Recommendation', () => {
  let component: Recommendation;
  let fixture: ComponentFixture<Recommendation>;
  const loadingState = signal(false);
  const errorState = signal<unknown>(undefined);
  const valueState = signal<{ data: Array<Record<string, unknown>> } | undefined>(undefined);
  const recommendationResource = {
    isLoading: () => loadingState(),
    error: () => errorState(),
    value: () => valueState(),
  };
  const productService = {
    recommendedProducts: recommendationResource,
  };
  const cartService = {
    addToCart: vi.fn(),
  };

  beforeEach(async () => {
    loadingState.set(false);
    errorState.set(undefined);
    valueState.set(undefined);
    cartService.addToCart.mockReset();
    await TestBed.configureTestingModule({
      imports: [Recommendation],
      providers: [
        provideRouter([]),
        { provide: ProductService, useValue: productService },
        { provide: CartServices, useValue: cartService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Recommendation);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('renders products returned by the recommendation resource', () => {
    valueState.set({
      data: [{
        _id: 'product-1',
        name: 'Available product',
        rating: 4.5,
        price: 12,
        stock: 7,
        images: [],
      }],
    });

    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Available product');
    expect(fixture.nativeElement.textContent).toContain('IN STOCK');
  });

  it('shows loading and error feedback from the recommendation resource', () => {
    loadingState.set(true);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Loading recommendations');

    loadingState.set(false);
    errorState.set(new Error('Network unavailable'));
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Recommendations could not be loaded');
  });
});
