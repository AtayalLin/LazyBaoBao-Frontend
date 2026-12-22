import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter, withInMemoryScrolling } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';

import { routes } from './app.routes';
import { authInterceptor } from './shared/auth.interceptor';
import { DEMO_MODE } from './demo/demo-mode';
import { demoBackendInterceptor } from './demo/demo-backend.interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes, withInMemoryScrolling({ scrollPositionRestoration: 'top' })),
    // 線上展示版（GitHub Pages）額外掛上瀏覽器內的示範後端；本機開發不受影響
    provideHttpClient(withInterceptors(DEMO_MODE ? [authInterceptor, demoBackendInterceptor] : [authInterceptor])),
  ]
};
