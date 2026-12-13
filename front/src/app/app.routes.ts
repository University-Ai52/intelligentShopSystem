import { Routes } from '@angular/router';
import { Home } from './features/shop/home/home';
import { Main } from './core/layout/main/main';
import { Admin } from './core/layout/admin/admin';
import { authGuard } from './core/auth/auth.guard';
import { roleGuard } from './core/auth/role.guard';
import { Error } from './core/layout/error/error';
import { LoginComponent } from './features/login/login';
import { RegisterComponent } from './features/register/register';
import { OrderList } from './features/orders/order-list/order-list';
import { Cart } from './features/cart/cart';
import { product } from './core/layout/page/products/product';
import { About } from './core/layout/page/about/about';
import { Dashboard } from './core/layout/page/dashboard/dashboard';
import { ProductDetails } from './features/products/product-details/product-details';

export const routes: Routes = [
    {
        path: '', component: Main, children: [
            { path: '', redirectTo: 'home', pathMatch: 'full' },
            { path: 'home', component: Home },
            { path: 'about', component: About },
            { path: 'orders', component: OrderList },
            { path: 'login', component: LoginComponent },
            { path: 'register', component: RegisterComponent },
            { path: "product", component: product },
            { path: 'product/:slug', component: ProductDetails },
            { path: 'cart', component: Cart }
        ]
    },
    {
        path: 'admin',
        component: Admin,
        canActivate: [roleGuard(['admin'])],
        canActivateChild: [roleGuard(['admin'])],
        children: [
            { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
            { path: 'dashboard', component: Dashboard },
            { path: 'users', component: Dashboard },
            { path: 'products', component: Dashboard },
        ]
    },
    { path: 'account/profile', component: Dashboard, canActivate: [authGuard] },
    { path: '**', component: Error },
];
