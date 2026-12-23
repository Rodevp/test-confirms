import { createElement } from 'react';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { AppLayout } from '../components/app-layout';
import { GameRoute } from './game-route';
import { HomeRoute } from './home-route';

const router = createBrowserRouter([
  {
    path: '/',
    element: createElement(AppLayout),
    children: [
      { index: true, element: createElement(HomeRoute) },
      { path: 'game', element: createElement(GameRoute) },
    ],
  },
]);

export function AppRouter() {
  return createElement(RouterProvider, { router });
}
