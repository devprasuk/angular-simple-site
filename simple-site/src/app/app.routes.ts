import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home.component';
import { UsersComponent } from './pages/users.components';
import { LoginComponent } from './pages/login.component';
import { authGuard } from './auth.guard';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },                                  // public
  { path: '', component: HomeComponent, canActivate: [authGuard] },              // protected
  { path: 'users', component: UsersComponent, canActivate: [authGuard] },        // protected
  { path: '**', redirectTo: '' },
];
