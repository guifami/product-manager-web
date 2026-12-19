import { CurrencyPipe, DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  effect,
  input,
  output,
  viewChild,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginator, MatPaginatorIntl, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { Product } from '../../domain/product';
import { PortuguesePaginator } from './portuguese-paginator';

@Component({
  selector: 'app-product-table',
  imports: [
    CurrencyPipe,
    DatePipe,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatPaginatorModule,
    MatSortModule,
    MatTableModule,
  ],
  templateUrl: './product-table.html',
  styleUrl: './product-table.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: MatPaginatorIntl, useClass: PortuguesePaginator }],
})
export class ProductTable {
  readonly products = input.required<readonly Product[]>();
  readonly edited = output<Product>();
  readonly removed = output<Product>();

  private readonly paginator = viewChild.required<MatPaginator>('pages');
  private readonly sort = viewChild.required<MatSort>('order');

  protected readonly source = new MatTableDataSource<Product>();
  protected readonly columns: readonly string[] = [
    'name',
    'category',
    'date',
    'condition',
    'price',
    'comment',
    'actions',
  ];

  protected readonly refresh = effect(() => {
    this.source.paginator = this.paginator();
    this.source.sort = this.sort();
    this.source.data = [...this.products()];
  });

  protected filter(text: string): void {
    this.source.filter = text.trim().toLowerCase();
    this.paginator().firstPage();
  }
}
