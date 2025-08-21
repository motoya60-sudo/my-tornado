import Loading from '@/components/Loading';
import { Suspense } from 'react';
import { Route, Routes } from 'react-router';
import ProtectedRoute from './ProtectedRoute';
import { routeConfig } from './routeConfig';
import type { Route as RouteT } from './type';

function renderRoutes(routes: RouteT[], isAuth: boolean) {
  return routes.map(({ path, component, isProtected, index, children }) => {
    const Component = component as React.ComponentType<any>;
    const element = isProtected ? (
      <ProtectedRoute isAuth={isAuth}>
        <Suspense fallback={<Loading />}>
          <Component />
        </Suspense>
      </ProtectedRoute>
    ) : (
      <Suspense fallback={<Loading />}>
        <Component />
      </Suspense>
    );

    return index ? (
      <Route key='index' index element={element}></Route>
    ): (
      <Route key={path} path={path} element={element}>
        {children && renderRoutes(children, isAuth)}
      </Route>
    );
  });
}

export default function AppRoutes({
  userIsLoggedIn
}: {
  userIsLoggedIn: boolean
}) {
  return <Routes>{renderRoutes(routeConfig, userIsLoggedIn)}</Routes>;
}