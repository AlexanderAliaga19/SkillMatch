/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

import { Routes } from '@angular/router';

import { authGuard } from './shared/application/guards/authGuard';
import { authRedirectGuard } from './shared/application/guards/authRedirectGuard';
import { roleGuard } from './shared/application/guards/roleGuard';
import { UserRole } from './iam/domain/model/userRole.enum';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./shared/presentation/components/public-layout/public-layout')
      .then(component => component.PublicLayout),
    children: [
      {
        path: '',
        loadComponent: () => import('./shared/presentation/pages/landing-page/landing-page')
          .then(component => component.LandingPage),
        title: 'SkillMatch | Academic Mentor Matching'
      },
      {
        path: 'explore',
        loadComponent: () => import('./mentoring/presentation/pages/explore-page/explore-page')
          .then(component => component.ExplorePage),
        title: 'SkillMatch | Explore Mentors'
      },
      {
        path: 'sign-in',
        loadComponent: () => import('./iam/presentation/pages/sign-in-page/sign-in-page')
          .then(component => component.SignInPage),
        canActivate: [authRedirectGuard],
        title: 'SkillMatch | Sign In'
      },
      {
        path: 'sign-up',
        loadComponent: () => import('./iam/presentation/pages/sign-up-page/sign-up-page')
          .then(component => component.SignUpPage),
        canActivate: [authRedirectGuard],
        title: 'SkillMatch | Sign Up'
      }
    ]
  },
  {
    path: '',
    loadComponent: () => import('./shared/presentation/components/layout/layout')
      .then(component => component.Layout),
    canActivateChild: [authGuard],
    children: [
      {
        path: 'dashboard',
        loadComponent: () => import('./dashboard/presentation/pages/dashboard-page/dashboard-page')
          .then(component => component.DashboardPage),
        title: 'SkillMatch | Dashboard'
      },
      {
        path: 'mentors',
        loadComponent: () => import('./mentoring/presentation/pages/mentor-catalog-page/mentor-catalog-page')
          .then(component => component.MentorCatalogPage),
        title: 'SkillMatch | Mentors'
      },
      {
        path: 'mentors/:id',
        loadComponent: () => import('./mentoring/presentation/pages/mentor-detail-page/mentor-detail-page')
          .then(component => component.MentorDetailPage),
        title: 'SkillMatch | Mentor Detail'
      },
      {
        path: 'requests',
        loadComponent: () => import('./requests/presentation/pages/requests-page/requests-page')
          .then(component => component.RequestsPage),
        title: 'SkillMatch | Requests'
      },
      {
        path: 'requests/new',
        loadComponent: () => import('./requests/presentation/pages/request-form-page/request-form-page')
          .then(component => component.RequestFormPage),
        canActivate: [roleGuard],
        data: {
          roles: [UserRole.Student]
        },
        title: 'SkillMatch | New Request'
      },
      {
        path: 'requests/:id/edit',
        loadComponent: () => import('./requests/presentation/pages/request-form-page/request-form-page')
          .then(component => component.RequestFormPage),
        canActivate: [roleGuard],
        data: {
          roles: [UserRole.Student]
        },
        title: 'SkillMatch | Edit Request'
      },
      {
        path: 'requests/:id',
        loadComponent: () => import('./requests/presentation/pages/request-detail-page/request-detail-page')
          .then(component => component.RequestDetailPage),
        title: 'SkillMatch | Request Detail'
      },
      {
        path: 'profile',
        loadComponent: () => import('./profiles/presentation/pages/profile-page/profile-page')
          .then(component => component.ProfilePage),
        title: 'SkillMatch | Profile'
      },
      {
        path: 'settings',
        loadComponent: () => import('./settings/presentation/pages/settings-page/settings-page')
          .then(component => component.SettingsPage),
        title: 'SkillMatch | Settings'
      },
      {
        path: 'admin',
        loadComponent: () => import('./admin/presentation/pages/admin-page/admin-page')
          .then(component => component.AdminPage),
        canActivate: [roleGuard],
        data: {
          roles: [UserRole.Admin]
        },
        title: 'SkillMatch | Admin'
      }
    ]
  },
  {
    path: '**',
    redirectTo: ''
  }
];
