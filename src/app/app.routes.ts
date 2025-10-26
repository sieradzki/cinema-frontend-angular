import { Routes } from '@angular/router';
import { HomeComponent } from './home/home.component';
import { PageNotFoundComponent } from './utilities/page-not-found.component';
import { RoleGuard } from './auth/auth.guard';

export const routes: Routes = [
    { path: 'home', component: HomeComponent },
    {
        path: 'movies',
        loadComponent: () => import('./movies/movies.component').then(c => c.MoviesComponent),
        canActivate: [RoleGuard],
        data: { role: 'Admin' }
    },
    {
        path: 'movies/:id',
        loadComponent: () => import('./movies/movie-details/movie-details.component').then(c => c.MovieDetailsComponent),
    },
    {
        path: 'repertoire',
        loadComponent: () => import('./repertoire/repertoire.component').then(c => c.RepertoireComponent)
    },
    {
        path: 'order',
        loadComponent: () => import('./order/order.component').then(c => c.OrderComponent)
    },
    {
        path: 'cart',
        loadComponent: () => import('./cart/cart.component').then(c => c.CartComponent)
    },
    {
        path: 'checkout',
        loadComponent: () => import('./cart/checkout/checkout.component').then(c => c.CheckoutComponent)
    },
    {
        path: 'checkout/success',
        loadComponent: () => import('./cart/checkout/checkout.component').then(c => c.CheckoutComponent)
    },
    {
        path: 'rooms',
        loadComponent: () => import('./rooms/rooms.component').then(c => c.RoomsComponent),
        canActivate: [RoleGuard],
        data: { role: 'Admin' }

    },
    {
        path: 'rooms/:id',
        loadComponent: () => import('./rooms/room-details/room-details.component').then(c => c.RoomDetailsComponent),
        canActivate: [RoleGuard],
        data: { role: 'Admin' }
    },
    {
        path: 'reservations',
        loadComponent: () => import('./reservations/reservations.component').then(c => c.ReservationsComponent)
    },
    {
        path: 'list-reservations',
        loadComponent: () => import('./reservations/list/list.component').then(c => c.ListComponent)
    },
    {
        path: 'login',
        loadComponent: () => import('./auth/login/login.component').then(c => c.LoginComponent)
    },
    {
        path: 'register',
        loadComponent: () => import('./auth/register/register.component').then(c => c.RegisterComponent)
    },
    {
        path: 'profile',
        loadComponent: () => import('./profile/profile.component').then(c => c.ProfileComponent)
    },
    {
        path: 'profile/reservations',
        loadComponent: () => import('./profile/user-reservations/user-reservations.component').then(c => c.UserReservationsComponent)
    },
    { path: '', redirectTo: 'home', pathMatch: 'full' },
    { path: '**', component: PageNotFoundComponent }
];
