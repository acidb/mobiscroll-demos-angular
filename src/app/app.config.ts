import { isPlatformServer } from '@angular/common';
import { HttpInterceptorFn, provideHttpClient, withFetch, withInterceptors, withJsonpSupport } from '@angular/common/http';
import { ApplicationConfig, inject, PLATFORM_ID } from '@angular/core';
import { provideClientHydration, withNoIncrementalHydration } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { EMPTY } from 'rxjs';

import { routes } from './app.routes';

/**
 * JSONP works by injecting a script tag, which never loads during server-side rendering,
 * so the request would never complete and the SSR render would hang.
 * Skip JSONP requests on the server, the data is loaded in the browser after hydration.
 */
const skipJsonpOnServer: HttpInterceptorFn = (req, next) =>
  req.method === 'JSONP' && isPlatformServer(inject(PLATFORM_ID)) ? EMPTY : next(req);

export const appConfig: ApplicationConfig = {
  providers: [
    provideHttpClient(withFetch(), withInterceptors([skipJsonpOnServer]), withJsonpSupport()),
    provideRouter(routes),
    provideClientHydration(withNoIncrementalHydration()),
  ],
};
