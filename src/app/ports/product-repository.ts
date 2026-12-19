import { Observable } from 'rxjs';
import { Product, ProductDraft } from '../domain/product';

/** Where the products are kept. */
export abstract class ProductRepository {
  abstract list(): Observable<Product[]>;
  abstract add(draft: ProductDraft): Observable<Product>;
  abstract replace(product: Product): Observable<Product>;
  abstract remove(id: number): Observable<void>;
}
