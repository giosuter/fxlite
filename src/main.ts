import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter, withHashLocation } from '@angular/router';
import { provideHttpClient, HttpClient } from '@angular/common/http';
import { importProvidersFrom } from '@angular/core';

import { TranslateLoader, TranslateModule } from '@ngx-translate/core';
import { AppComponent } from './app/app.component';
import { routes } from './app/app.routes';
import { Observable, of } from 'rxjs';
import { catchError } from 'rxjs/operators';

// Simple custom loader: fetches /assets/i18n/<lang>.json
class AssetsTranslateLoader implements TranslateLoader {
  constructor(private http: HttpClient) {}
  getTranslation(lang: string): Observable<any> {
    return this.http.get(`assets/i18n/${lang}.json`).pipe(
      catchError(err => {
        console.error('[i18n] load failed', lang, err);
        return of({});
      })
    );
  }
}

bootstrapApplication(AppComponent, {
  providers: [
    provideRouter(routes, withHashLocation()),
    provideHttpClient(),
    importProvidersFrom(
      TranslateModule.forRoot({
        defaultLanguage: 'en',
        loader: { provide: TranslateLoader, useClass: AssetsTranslateLoader, deps: [HttpClient] }
      })
    )
  ]
})
  .then(() => console.log('[boot] ready'))
  .catch(err => console.error('[boot] failed', err));