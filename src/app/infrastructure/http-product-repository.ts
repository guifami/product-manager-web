import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from '../../environments/environment';
import { Product, ProductDraft } from '../domain/product';
import { ProductRepository } from '../ports/product-repository';

/** Keeps the products in the REST API. */
@Injectable()
export class HttpProductRepository extends ProductRepository {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/products`;

  override list(): Observable<Product[]> {
    return this.http.get<Product[]>(this.url);
  }

  override add(draft: ProductDraft): Observable<Product> {
    return this.http.post<Product>(this.url, draft);
  }

  override replace(product: Product): Observable<Product> {
    return this.http.put<Product>(`${this.url}/${product.id}`, product);
  }

  override remove(id: number): Observable<void> {
    return this.http.delete(`${this.url}/${id}`).pipe(map(() => undefined));
  }
}
