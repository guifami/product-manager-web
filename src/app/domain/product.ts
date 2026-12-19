export const CATEGORIES = ['Frutas', 'Vegetais', 'Eletrônicos'] as const;
export const CONDITIONS = ['Novo', 'Usado', 'Reformado'] as const;

export type Category = (typeof CATEGORIES)[number];
export type Condition = (typeof CONDITIONS)[number];

export interface Product {
  readonly id: number;
  readonly name: string;
  readonly category: Category;
  readonly condition: Condition;
  /** Day without time, as 2022-05-11. */
  readonly date: string;
  readonly price: number;
  readonly comment: string;
}

/** A product that was not saved yet. */
export type ProductDraft = Omit<Product, 'id'>;
