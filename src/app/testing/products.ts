import { Product } from '../domain/product';

export const aProduct = (change: Partial<Product> = {}): Product => ({
  id: 1,
  name: 'Macbook Pro M1',
  category: 'Eletrônicos',
  condition: 'Novo',
  date: '2022-05-11',
  price: 21300,
  comment: 'Com 64 GB de RAM',
  ...change,
});
