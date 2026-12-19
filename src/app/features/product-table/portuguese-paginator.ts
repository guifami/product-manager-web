import { Injectable } from '@angular/core';
import { MatPaginatorIntl } from '@angular/material/paginator';

@Injectable()
export class PortuguesePaginator extends MatPaginatorIntl {
  override itemsPerPageLabel = 'Itens por página';
  override nextPageLabel = 'Próxima página';
  override previousPageLabel = 'Página anterior';

  override getRangeLabel = (page: number, pageSize: number, length: number): string => {
    const first = page * pageSize;
    return length === 0
      ? '0 de 0'
      : `${first + 1} – ${Math.min(first + pageSize, length)} de ${length}`;
  };
}
