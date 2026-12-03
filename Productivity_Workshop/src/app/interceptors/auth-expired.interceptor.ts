import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { GlobalProvider } from '../services/global';

let isHandlingUnauthorized = false;

const AUTH_EXEMPT_ENDPOINTS = [
  'GetLoginDetails',
  'SendOTP',
  'VerifyOTP'
];

export const authExpiredInterceptor: HttpInterceptorFn = (req, next) => {
  const global = inject(GlobalProvider);
  const router = inject(Router);

  return next(req).pipe(
    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse && error.status === 401) {
        const isExempt = AUTH_EXEMPT_ENDPOINTS.some(endpoint => req.url.includes(endpoint));

        if (!isExempt && !isHandlingUnauthorized) {
          isHandlingUnauthorized = true;
          Promise.resolve(global.LoadingHide()).catch(() => {});
          global.IsAlertOpen = false;
          global.UserDetails = [{ Designation: '' }];
          localStorage.clear();
          global.ToastShow('Session expired. Please login again.');
          router.navigate(['/login'], { replaceUrl: true }).finally(() => {
            setTimeout(() => {
              isHandlingUnauthorized = false;
            }, 1500);
          });
        }
      }

      return throwError(() => error);
    })
  );
};
