import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { AppService, ConvertResponse } from './app.service';
import { POPULAR_CURRENCIES } from './currencies';

@Component({
  standalone: true,
  selector: 'app-converter',
  imports: [CommonModule, FormsModule, TranslateModule],
  template: `
    <!-- Language selector (top right) -->
    <div style="display:flex;justify-content:flex-end;margin-bottom:12px;">
      <label style="margin-right:6px;margin-top:6px;">{{ 'LANGUAGE' | translate }}</label>
      <select [(ngModel)]="lang" (ngModelChange)="setLang($event)" style="width:120px;height:32px;">
        <option *ngFor="let l of languages" [ngValue]="l.code">
          {{ l.label | translate }}
        </option>
      </select>
    </div>

    <!-- Wrapper column: first row = selects, second row = amount+button -->
    <div style="display:flex;flex-direction:column;gap:12px;">

      <!-- Row 1: FROM / TO selects -->
      <div style="display:flex;gap:12px;align-items:flex-end;flex-wrap:wrap;">
        <!-- FROM -->
        <div style="display:flex;flex-direction:column;">
          <span style="font-size:16px;margin-bottom:6px;">
            {{ 'CONVERTER.FROM' | translate }}
          </span>
          <select [(ngModel)]="from" style="width:180px;" class="currency-select">
            <option *ngFor="let c of popular" [value]="c.code">
              {{ c.code }} - {{ c.name }}
            </option>
          </select>
        </div>

        <!-- TO -->
        <div style="display:flex;flex-direction:column;">
          <span style="font-size:16px;margin-bottom:6px;">
            {{ 'CONVERTER.TO' | translate }}
          </span>
          <select [(ngModel)]="to" style="width:180px;" class="currency-select">
            <option *ngFor="let c of popular" [value]="c.code">
              {{ c.code }} - {{ c.name }}
            </option>
          </select>
        </div>
      </div>

      <!-- Row 2: AMOUNT / CONVERT -->
      <div style="display:flex;gap:12px;align-items:flex-end;flex-wrap:wrap;margin-top:20px;margin-bottom:20px;">
        <!-- AMOUNT -->
        <div style="display:flex;flex-direction:column;">
          <span style="font-size:16px;margin-bottom:6px;">
            {{ 'CONVERTER.AMOUNT' | translate }}
          </span>
          <input [(ngModel)]="amount"
                 style="width:120px;height:32px;"
                 inputmode="decimal"
                 pattern="[0-9]*"
                 placeholder="0" />
        </div>

        <!-- Convert button -->
        <div>
          <button (click)="convert()"
                  style="width:120px;height:32px;
                         font-size:14px;
                         display:flex;align-items:center;justify-content:center;">
            {{ 'CONVERTER.CONVERT' | translate }}
          </button>
        </div>
      </div>
    </div>

    <!-- Result as vertical two-column table -->
    <div *ngIf="result()" style="margin-top:18px; max-width:420px;">
      <table style="border-collapse:collapse; width:100%; font-size:16px;">
        <tbody>
          <tr>
            <th style="text-align:left; padding:6px 0; width:160px; color:#555;">
              {{ 'CONVERTER.RESULT_FROM' | translate }}
            </th>
            <td style="padding:6px 0;">
              {{ amount | number:'1.2-2' }} {{ result()?.from || from }}
            </td>
          </tr>
          <tr>
            <th style="text-align:left; padding:6px 0; color:#555;">
              {{ 'CONVERTER.RESULT_TO' | translate }}
            </th>
            <td style="padding:6px 0;">
              {{ result()?.converted | number:'1.2-2' }} {{ result()?.to || to }}
            </td>
          </tr>
          <tr>
            <th style="text-align:left; padding:6px 0; color:#555;">
              {{ 'CONVERTER.RESULT_RATE' | translate }}
            </th>
            <td style="padding:6px 0;">
              {{ result()?.rate | number:'1.3-3' }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  `
})
export class ConverterComponent implements OnInit {
  from = 'CHF';
  to = 'EUR';
  amount = 100;
  result = signal<ConvertResponse | null>(null);

  lang = 'en';
  readonly languages = [
    { code: 'en', label: 'LANGUAGE_EN' },
    { code: 'de', label: 'LANGUAGE_DE' },
    { code: 'fr', label: 'LANGUAGE_FR' },
    { code: 'it', label: 'LANGUAGE_IT' },
    { code: 'hu', label: 'LANGUAGE_HU' },
  ];

  popular = POPULAR_CURRENCIES;

  constructor(private api: AppService, private i18n: TranslateService) {}

  ngOnInit(): void {
    const saved = localStorage.getItem('fxlite.lang');
    const initial = saved || (this.i18n.getBrowserLang?.() || '').toLowerCase() || 'en';
    this.setLang(this.supportedOrDefault(initial));
  }

  setLang(l: string) {
    this.lang = this.supportedOrDefault(l);
    this.i18n.use(this.lang);
    localStorage.setItem('fxlite.lang', this.lang);
  }

  private supportedOrDefault(code: string): string {
    const found = this.languages.find(x => x.code === code);
    return found ? found.code : 'en';
  }

  convert() {
    this.api.convert(this.from, this.to, this.amount)
      .subscribe(res => this.result.set(res));
  }
}