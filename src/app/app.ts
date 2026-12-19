import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatToolbarModule } from '@angular/material/toolbar';
import { Observable } from 'rxjs';
import { Product, ProductDraft } from './domain/product';
import { ConfirmDialog } from './features/confirm-dialog/confirm-dialog';
import { ProductDialog } from './features/product-dialog/product-dialog';
import { ProductTable } from './features/product-table/product-table';
import { ProductStore } from './state/product-store';

@Component({
  selector: 'app-root',
  imports: [MatButtonModule, MatIconModule, MatToolbarModule, ProductTable],
  templateUrl: './app.html',
  styleUrl: './app.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  private readonly dialog = inject(MatDialog);
  private readonly notices = inject(MatSnackBar);
  protected readonly store = inject(ProductStore);

  constructor() {
    this.store.load().subscribe({ error: () => this.notify('Erro ao buscar os produtos.') });
  }

  protected add(): void {
    this.ask(null).subscribe((draft) => {
      if (draft) {
        this.run(this.store.add(draft), 'Produto adicionado.', 'Erro ao adicionar o produto.');
      }
    });
  }

  protected edit(product: Product): void {
    this.ask(product).subscribe((draft) => {
      if (draft) {
        const changed = { ...draft, id: product.id };
        this.run(this.store.replace(changed), 'Produto alterado.', 'Erro ao alterar o produto.');
      }
    });
  }

  protected remove(product: Product): void {
    this.dialog
      .open<ConfirmDialog, string, boolean>(ConfirmDialog, { data: product.name })
      .afterClosed()
      .subscribe((confirmed) => {
        if (confirmed) {
          this.run(
            this.store.remove(product.id),
            'Produto excluído.',
            'Erro ao excluir o produto.',
          );
        }
      });
  }

  private ask(product: Product | null): Observable<ProductDraft | undefined> {
    return this.dialog
      .open<ProductDialog, Product | null, ProductDraft>(ProductDialog, {
        data: product,
        width: '480px',
      })
      .afterClosed();
  }

  private run(action: Observable<unknown>, done: string, failed: string): void {
    action.subscribe({ next: () => this.notify(done), error: () => this.notify(failed) });
  }

  private notify(message: string): void {
    this.notices.open(message, 'OK', { duration: 4000 });
  }
}
