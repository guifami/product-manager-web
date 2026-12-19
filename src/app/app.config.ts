import { registerLocaleData } from '@angular/common';
import { provideHttpClient } from '@angular/common/http';
import localePt from '@angular/common/locales/pt';
import {
  ApplicationConfig,
  LOCALE_ID,
  provideBrowserGlobalErrorListeners,
  provideZonelessChangeDetection,
} from '@angular/core';
import { environment } from '../environments/environment';
import { BrowserProductRepository } from './infrastructure/browser-product-repository';
import { HttpProductRepository } from './infrastructure/http-product-repository';
import { ProductRepository } from './ports/product-repository';
import { ProductStore } from './state/product-store';

registerLocaleData(localePt);

export const repositoryFor = (apiUrl: string) =>
  apiUrl ? HttpProductRepository : BrowserProductRepository;

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZonelessChangeDetection(),
    provideHttpClient(),
    { provide: LOCALE_ID, useValue: 'pt-BR' },
    { provide: ProductRepository, useClass: repositoryFor(environment.apiUrl) },
    ProductStore,
  ],
};
