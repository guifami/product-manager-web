import { Injectable, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { Product, ProductDraft } from '../domain/product';
import { ProductRepository } from '../ports/product-repository';

/** The products on the screen, always equal to the ones that were saved. */
@Injectable()
export class ProductStore {
  private readonly repository = inject(ProductRepository);
  private readonly saved = signal<readonly Product[]>([]);
  readonly products = this.saved.asReadonly();

  load(): Observable<Product[]> {
    return this.repository.list().pipe(tap((products) => this.saved.set(products)));
  }

  add(draft: ProductDraft): Observable<Product> {
    return this.repository
      .add(draft)
      .pipe(tap((product) => this.saved.update((products) => [...products, product])));
  }

  replace(product: Product): Observable<Product> {
    return this.repository
      .replace(product)
      .pipe(
        tap((changed) =>
          this.saved.update((products) =>
            products.map((saved) => (saved.id === changed.id ? changed : saved)),
          ),
        ),
      );
  }

  remove(id: number): Observable<void> {
    return this.repository
      .remove(id)
      .pipe(
        tap(() => this.saved.update((products) => products.filter((product) => product.id !== id))),
      );
  }
}
