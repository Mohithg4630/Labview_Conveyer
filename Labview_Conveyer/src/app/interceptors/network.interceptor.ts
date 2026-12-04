import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { TimeoutError, catchError, retry, throwError, timeout, timer } from 'rxjs';
import { GlobalProvider } from '../services/global';

const REQUEST_TIMEOUT_MS = 45000;
let lastNetworkToastAt = 0;

function showThrottledNetworkToast(global: GlobalProvider, message: string): void {
  const now = Date.now();
  if (now - lastNetworkToastAt > 4000) {
    lastNetworkToastAt = now;
    global.ToastShow(message);
  }
}

export const networkInterceptor: HttpInterceptorFn = (req, next) => {
  const global = inject(GlobalProvider);

  return next(req).pipe(
    timeout(REQUEST_TIMEOUT_MS),
    retry({
      count: 1,
      delay: (error: unknown) => {
        // Safely retry idempotent GET requests once if the socket dropped during a cellular <-> Wi-Fi switch
        if (
          req.method === 'GET' &&
          error instanceof HttpErrorResponse &&
          error.status === 0 &&
          global.networkStatus?.connected
        ) {
          return timer(800);
        }
        return throwError(() => error);
      }
    }),
    catchError((error: unknown) => {
      if (error instanceof TimeoutError) {
        Promise.resolve(global.LoadingHide()).catch(() => {});
        showThrottledNetworkToast(global, 'Slow internet connection. Request timed out, please try again.');
      } else if (error instanceof HttpErrorResponse && error.status === 0) {
        Promise.resolve(global.LoadingHide()).catch(() => {});
        showThrottledNetworkToast(
          global,
          global.networkStatus?.connected
            ? 'Network switched or unstable connection. Please try again.'
            : 'No internet connection. Please check your Wi-Fi or mobile data.'
        );
      }

      return throwError(() => error);
    })
  );
};
