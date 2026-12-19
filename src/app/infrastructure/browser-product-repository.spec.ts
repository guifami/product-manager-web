import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { aProduct } from '../testing/products';
import { BrowserProductRepository } from './browser-product-repository';

describe('BrowserProductRepository', () => {
  let repository: BrowserProductRepository;
  const names = async () => (await firstValueFrom(repository.list())).map(({ name }) => name);
  const { id: _, ...draft } = aProduct({ name: 'Teclado' });

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [BrowserProductRepository] });
    repository = TestBed.inject(BrowserProductRepository);
  });

  it('starts with the example products', async () => {
    expect(await names()).toEqual(['Macbook Pro M1', 'Mousepad XXL', 'Cabo coiled']);
  });

  it('remembers what was added, changed and removed', async () => {
    const added = await firstValueFrom(repository.add(draft));
    expect(added.id).toBe(4);

    await firstValueFrom(repository.replace({ ...added, name: 'Teclado K2' }));
    await firstValueFrom(repository.remove(1));
    expect(await names()).toEqual(['Mousepad XXL', 'Cabo coiled', 'Teclado K2']);
  });

  it('numbers the products again from one when the list is empty', async () => {
    for (const id of [1, 2, 3]) {
      await firstValueFrom(repository.remove(id));
    }
    expect((await firstValueFrom(repository.add(draft))).id).toBe(1);
  });
});
