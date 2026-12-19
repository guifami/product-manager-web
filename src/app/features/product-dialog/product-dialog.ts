import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatRadioModule } from '@angular/material/radio';
import { MatSelectModule } from '@angular/material/select';
import { CATEGORIES, CONDITIONS, Product, ProductDraft } from '../../domain/product';

/** Closes with the draft to save, or with nothing when the person gives up. */
@Component({
  selector: 'app-product-dialog',
  imports: [
    MatButtonModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatRadioModule,
    MatSelectModule,
    ReactiveFormsModule,
  ],
  templateUrl: './product-dialog.html',
  styleUrl: './product-dialog.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductDialog {
  private readonly dialog = inject<MatDialogRef<ProductDialog, ProductDraft>>(MatDialogRef);
  protected readonly product = inject<Product | null>(MAT_DIALOG_DATA);
  protected readonly categories = CATEGORIES;
  protected readonly conditions = CONDITIONS;

  protected readonly form = inject(FormBuilder).group({
    name: [this.product?.name, Validators.required],
    category: [this.product?.category, Validators.required],
    date: [this.product?.date, Validators.required],
    condition: [this.product?.condition, Validators.required],
    price: [this.product?.price, [Validators.required, Validators.min(0)]],
    comment: [this.product?.comment, Validators.required],
  });

  protected save(): void {
    if (this.form.valid) {
      this.dialog.close(this.form.getRawValue() as ProductDraft);
    }
  }
}
