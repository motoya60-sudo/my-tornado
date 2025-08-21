import DashboardLayout from '@/features/dashboard/layouts/DashboardLayout';
import { lazy } from 'react';
import type { Route } from './type';

// TODO: Suspence用Elementを指定しても良いかも（スケルトンなどを柔軟に用意）

export const routeConfig: Route[] = [
  {
    path: '/',
    component: lazy(() => import('@/pages/Home')),
    isProtected: false,
  },
  {
    path: '/signin',
    component: lazy(() => import('@/features/auth/pages/SignIn')),
    isProtected: false,
  },
  {
    path: '/signup',
    component: lazy(() => import('@/features/auth/pages/SignUp')),
    isProtected: false,
  },
  {
    path: '/dashboard',
    component: DashboardLayout,
    isProtected: true,
    children: [
      {
        index: true,
        component: lazy(() => import('@/features/dashboard/pages/Overview'))
      },
      { 
        path: 'overview',
        component: lazy(() => import('@/features/dashboard/pages/Overview')),
      },
      { 
        path: 'teams',
        component: lazy(() => import('@/features/teams/pages/TeamList')),
      },
      {
        path: 'teams/:teamId',
        component: lazy(() => import('@/features/teams/pages/TeamDetail')),
      },
      { 
        path: 'users',
        component: lazy(() => import('@/features/users/pages/UserList')),
      },
      {
        path: 'users/:userId',
        component: lazy(() => import('@/features/users/pages/UserDetail')),
      },
      { 
        path: 'settings',
        component: lazy(() => import('@/features/settings/pages/Settings')),
      },
    ],
  },
  {
    path: '*',
    component: lazy(() => import('@/pages/NotFound')),
    isProtected: false,
  }
];