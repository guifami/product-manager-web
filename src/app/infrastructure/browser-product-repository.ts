import { Injectable } from '@angular/core';
import { Observable, defer, of } from 'rxjs';
import seed from '../../../db.json';
import { Product, ProductDraft } from '../domain/product';
import { ProductRepository } from '../ports/product-repository';

const KEY = 'product-manager.products';

/** Keeps the products in the browser, so that the site works without any server. */
@Injectable()
export class BrowserProductRepository extends ProductRepository {
  override list(): Observable<Product[]> {
    return defer(() => of(this.read()));
  }

  override add(draft: ProductDraft): Observable<Product> {
    return defer(() => {
      const products = this.read();
      const id = Math.max(0, ...products.map((product) => product.id)) + 1;
      const product = { ...draft, id };
      this.write([...products, product]);
      return of(product);
    });
  }

  override replace(product: Product): Observable<Product> {
    return defer(() => {
      this.write(this.read().map((saved) => (saved.id === product.id ? product : saved)));
      return of(product);
    });
  }

  override remove(id: number): Observable<void> {
    return defer(() => of(this.write(this.read().filter((product) => product.id !== id))));
  }

  private read(): Product[] {
    const saved = localStorage.getItem(KEY);
    return saved ? JSON.parse(saved) : (seed.products as Product[]);
  }

  private write(products: Product[]): void {
    localStorage.setItem(KEY, JSON.stringify(products));
  }
}
