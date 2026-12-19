import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { aProduct } from '../testing/products';
import { HttpProductRepository } from './http-product-repository';

describe('HttpProductRepository', () => {
  let repository: HttpProductRepository;
  let http: HttpTestingController;
  const done = vi.fn();

  beforeEach(() => {
    done.mockReset();
    TestBed.configureTestingModule({
      providers: [HttpProductRepository, provideHttpClient(), provideHttpClientTesting()],
    });
    repository = TestBed.inject(HttpProductRepository);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('talks to the REST API', () => {
    const product = aProduct();
    const { id, ...draft } = product;

    repository.list().subscribe(done);
    http.expectOne({ method: 'GET', url: '/products' }).flush([product]);
    expect(done).toHaveBeenLastCalledWith([product]);

    repository.add(draft).subscribe(done);
    const post = http.expectOne({ method: 'POST', url: '/products' });
    expect(post.request.body).toEqual(draft);
    post.flush(product);
    expect(done).toHaveBeenLastCalledWith(product);

    repository.replace(product).subscribe(done);
    http.expectOne({ method: 'PUT', url: `/products/${id}` }).flush(product);

    repository.remove(id).subscribe(done);
    http.expectOne({ method: 'DELETE', url: `/products/${id}` }).flush({});
    expect(done).toHaveBeenLastCalledWith(undefined);
    expect(done).toHaveBeenCalledTimes(4);
  });
});
