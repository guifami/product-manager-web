import { HarnessLoader } from '@angular/cdk/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { TestBed } from '@angular/core/testing';
import { MATERIAL_ANIMATIONS } from '@angular/material/core';
import { MatButtonHarness } from '@angular/material/button/testing';
import { MatDialogHarness } from '@angular/material/dialog/testing';
import { MatInputHarness } from '@angular/material/input/testing';
import { MatPaginatorHarness } from '@angular/material/paginator/testing';
import { MatRadioButtonHarness } from '@angular/material/radio/testing';
import { MatSelectHarness } from '@angular/material/select/testing';
import { MatSnackBarHarness } from '@angular/material/snack-bar/testing';
import { MatSortHarness } from '@angular/material/sort/testing';
import { MatTableHarness } from '@angular/material/table/testing';
import { of, throwError } from 'rxjs';
import { App } from './app';
import { appConfig, repositoryFor } from './app.config';
import { Product } from './domain/product';
import { BrowserProductRepository } from './infrastructure/browser-product-repository';
import { HttpProductRepository } from './infrastructure/http-product-repository';
import { ProductRepository } from './ports/product-repository';
import { aProduct } from './testing/products';

describe('App', () => {
  const mouse = aProduct({ id: 2, name: 'Mouse', price: 99.9 });
  const repository = { list: vi.fn(), add: vi.fn(), replace: vi.fn(), remove: vi.fn() };
  const failure = throwError(() => new Error('offline'));
  let page: HarnessLoader;
  let screen: HarnessLoader;

  const open = (products: Product[] = [aProduct(), mouse]) => {
    repository.list.mockReturnValue(of(products));
    start();
  };
  const start = () => {
    const fixture = TestBed.createComponent(App);
    page = TestbedHarnessEnvironment.loader(fixture);
    screen = TestbedHarnessEnvironment.documentRootLoader(fixture);
  };
  const names = async () =>
    (await (await page.getHarness(MatTableHarness)).getCellTextByColumnName())['name'].text;
  const click = async (text: string | RegExp, loader = page) =>
    (await loader.getHarness(MatButtonHarness.with({ text }))).click();
  const clickIcon = async (label: string) =>
    (await page.getHarness(MatButtonHarness.with({ selector: `[aria-label="${label}"]` }))).click();
  const notice = async () => (await screen.getHarness(MatSnackBarHarness)).getMessage();
  const dialogs = async () => (await screen.getAllHarnesses(MatDialogHarness)).length;
  const type = async (field: string, value: string) => {
    const selector = `[formControlName=${field}]`;
    await (await screen.getHarness(MatInputHarness.with({ selector }))).setValue(value);
  };

  beforeEach(() => {
    Object.values(repository).forEach((method) => method.mockReset());
    TestBed.configureTestingModule({
      providers: [
        ...appConfig.providers,
        { provide: ProductRepository, useValue: repository },
        { provide: MATERIAL_ANIMATIONS, useValue: { animationsDisabled: true } },
      ],
    });
  });

  it('keeps the products in the browser unless there is an API', () => {
    expect(repositoryFor('')).toBe(BrowserProductRepository);
    expect(repositoryFor('/api')).toBe(HttpProductRepository);
  });

  it('lists the products with price and comment in their own columns', async () => {
    open();
    const cells = await (await page.getHarness(MatTableHarness)).getCellTextByIndex();
    expect(cells[0].slice(0, 6).map((text) => text.replace(/\s/g, ' '))).toEqual([
      'Macbook Pro M1',
      'Eletrônicos',
      '11/05/2022',
      'Novo',
      'R$ 21.300,00',
      'Com 64 GB de RAM',
    ]);
  });

  it('filters, sorts and tells when nothing matches', async () => {
    open();
    const [, , , , price] = await (await page.getHarness(MatSortHarness)).getSortHeaders();
    await price.click();
    expect(await names()).toEqual(['Mouse', 'Macbook Pro M1']);

    const filter = await page.getHarness(MatInputHarness);
    await filter.setValue(' MAC ');
    expect(await names()).toEqual(['Macbook Pro M1']);
    await filter.setValue('geladeira');
    expect(await (await (await page.getHarness(MatTableHarness)).host()).text()).toContain(
      'Nenhum produto encontrado.',
    );
    const paginator = await page.getHarness(MatPaginatorHarness);
    expect(await paginator.getRangeLabel()).toBe('0 de 0');
  });

  it('splits a long list in pages', async () => {
    open(Array.from({ length: 7 }, (_, index) => aProduct({ id: index, name: `P${index}` })));
    const paginator = await page.getHarness(MatPaginatorHarness);
    await paginator.goToNextPage();
    expect(await names()).toEqual(['P5', 'P6']);
    expect(await paginator.getRangeLabel()).toBe('6 – 7 de 7');
  });

  it('adds a product after every field is filled', async () => {
    open([]);
    repository.add.mockImplementation((draft) => of({ ...draft, id: 9 }));
    await click('Adicionar produto');
    await click('Salvar', screen);
    expect(await dialogs()).toBe(1);
    expect(repository.add).not.toHaveBeenCalled();

    await type('name', 'Banana');
    await type('date', '2026-01-31');
    await type('price', '4.5');
    await type('comment', 'Madura');
    const category = MatSelectHarness.with({ selector: '[formControlName=category]' });
    await (await screen.getHarness(category)).clickOptions({ text: 'Frutas' });
    await (await screen.getHarness(MatRadioButtonHarness.with({ label: 'Novo' }))).check();
    await click('Salvar', screen);

    expect(repository.add).toHaveBeenCalledWith({
      name: 'Banana',
      category: 'Frutas',
      date: '2026-01-31',
      condition: 'Novo',
      price: 4.5,
      comment: 'Madura',
    });
    expect(await names()).toEqual(['Banana']);
    expect(await notice()).toBe('Produto adicionado.');
  });

  it('changes a product starting from its current data', async () => {
    open();
    repository.replace.mockImplementation((product) => of(product));
    await clickIcon('Alterar Mouse');
    await type('name', 'Mouse sem fio');
    await click('Alterar', screen);

    expect(repository.replace).toHaveBeenCalledWith({ ...mouse, name: 'Mouse sem fio' });
    expect(await names()).toEqual(['Macbook Pro M1', 'Mouse sem fio']);
  });

  it('removes a product only after the confirmation', async () => {
    open();
    repository.remove.mockReturnValue(of(undefined));
    await clickIcon('Excluir Mouse');
    await click('Cancelar', screen);
    expect(repository.remove).not.toHaveBeenCalled();

    await clickIcon('Excluir Mouse');
    await click('Excluir', screen);
    expect(repository.remove).toHaveBeenCalledWith(2);
    expect(await names()).toEqual(['Macbook Pro M1']);
  });

  it('does nothing when a dialog is closed without saving', async () => {
    open();
    await click('Adicionar produto');
    await click('Fechar', screen);
    await clickIcon('Alterar Mouse');
    await click('Fechar', screen);
    expect(repository.add).not.toHaveBeenCalled();
    expect(repository.replace).not.toHaveBeenCalled();
  });

  it('explains a failure', async () => {
    repository.list.mockReturnValue(failure);
    start();
    expect(await notice()).toBe('Erro ao buscar os produtos.');
  });

  it('keeps the list as it was when saving fails', async () => {
    open();
    repository.remove.mockReturnValue(failure);
    await clickIcon('Excluir Mouse');
    await click('Excluir', screen);
    expect(await notice()).toBe('Erro ao excluir o produto.');
    expect(await names()).toHaveLength(2);
  });
});
