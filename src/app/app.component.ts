import { Component, OnInit, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, TranslateModule],
  template: `
    <header style="padding:12px;background:#0d47a1;color:#fff">
      {{ 'APP.TITLE' | translate }}
    </header>
    <main style="padding:16px">
      <router-outlet />
    </main>
  `
})
export class AppComponent implements OnInit {
  private i18n = inject(TranslateService);

  ngOnInit(): void {
    // default + restore saved language
    this.i18n.setDefaultLang('en');
    const saved = localStorage.getItem('fxlite.lang');
    const browser = (this.i18n.getBrowserLang?.() || '').toLowerCase();
    const lang = ['en', 'de', 'fr', 'it', 'hu'].includes(saved || browser) ? (saved || browser) : 'en';
    this.i18n.use(lang);

    // keep <title> in sync with translations
    const setTitle = () => this.i18n.get('APP.TITLE').subscribe(t => document.title = t);
    setTitle();
    this.i18n.onLangChange.subscribe(setTitle);
  }
}