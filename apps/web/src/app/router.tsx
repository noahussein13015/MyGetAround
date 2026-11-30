import { createBrowserRouter } from 'react-router';
import { AppLayout } from '@/components/layout/AppLayout';

/**
 * Toutes les routes du site.
 * Chaque page est chargée à la demande (`lazy`) : le premier chargement reste léger sur mobile.
 */
export const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      {
        index: true,
        lazy: async () => ({ Component: (await import('@/pages/HomePage')).HomePage }),
      },
      {
        path: '*',
        lazy: async () => ({ Component: (await import('@/pages/NotFoundPage')).NotFoundPage }),
      },
    ],
  },
]);
