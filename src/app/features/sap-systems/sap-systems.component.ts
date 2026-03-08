import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatPaginatorModule, MatPaginator, PageEvent } from '@angular/material/paginator';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';

import { ImageBannerComponent } from '../../shared/components/image-banner/image-banner.component';
import { ResizableDirective } from '../../shared/directives/column-resize.directive';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';
import { SapSystemService } from '../../core/services/sap-system.service';
import { SapSystem } from '../../shared/models/sap-system.model';

@Component({
  selector: 'app-sap-systems',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, FormsModule, MatTableModule, MatPaginatorModule,
    MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule,
    MatIconModule, MatSnackBarModule, MatDialogModule, MatProgressSpinnerModule,
    ImageBannerComponent, ResizableDirective, MatTooltipModule
  ],
  templateUrl: './sap-systems.component.html',
  styleUrls: ['./sap-systems.component.scss']
})
export class SapSystemsComponent implements OnInit {
  dataSource = new MatTableDataSource<SapSystem>([]);

  displayedColumns: string[] = [
    'actions', 'system_name', 'system_number', 'system_id', 'system_role',
    'deployment_model', 'installation_name', 'installation_number',
    'software_product', 'priority_level'
  ];

  isAdding = false;
  isEditing = false;
  isLoading = false;

  currentSystemNumber: string | null = null;

  totalRows = 0;
  pageSize = 10;
  currentPage = 0;

  priorityOptions: string[] = ['P1', 'P2', 'P3'];

  sapSystemForm!: FormGroup;

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  constructor(
    private fb: FormBuilder,
    private sapSystemService: SapSystemService,
    private snackBar: MatSnackBar,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.initForm();
    this.loadSapSystems();
  }

  initForm() {
    this.sapSystemForm = this.fb.group({
      system_number: ['', Validators.required],
      system_name: [''],
      system_id: [''],
      system_role: [''],
      deployment_model: [''],
      installation_name: [''],
      installation_number: [''],
      software_product: [''],
      priority_level: ['', Validators.required]
    });
  }

  loadSapSystems() {
    this.isLoading = true;
    this.sapSystemService.getSapSystems(this.currentPage + 1, this.pageSize)
      .subscribe({
        next: (res) => {
          this.dataSource.data = res.items;
          this.totalRows = res.total_rows;
          this.isLoading = false;
        },
        error: () => {
          this.snackBar.open('Failed to load SAP systems', 'Dismiss', { duration: 3000 });
          this.isLoading = false;
        }
      });
  }

  startAdd() {
    this.isAdding = true;
    this.isEditing = false;
    this.sapSystemForm.reset();
    this.sapSystemForm.get('system_number')?.enable();
  }

  startEdit(system: SapSystem) {
    this.isEditing = true;
    this.isAdding = false;
    this.currentSystemNumber = system.system_number;

    this.sapSystemForm.patchValue({
      system_number: system.system_number,
      system_name: system.system_name,
      system_id: system.system_id,
      system_role: system.system_role,
      deployment_model: system.deployment_model,
      installation_name: system.installation_name,
      installation_number: system.installation_number,
      software_product: system.software_product,
      priority_level: system.priority_level
    });

    this.sapSystemForm.get('system_number')?.disable();
  }

  cancel() {
    this.isAdding = false;
    this.isEditing = false;
    this.currentSystemNumber = null;
    this.sapSystemForm.reset();
    this.sapSystemForm.get('system_number')?.enable();
  }

  resetForm() {
    this.sapSystemForm.reset();
  }

  saveSapSystem() {
    if (this.sapSystemForm.invalid) {
      this.sapSystemForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    const formValue = this.sapSystemForm.getRawValue();

    const request = this.isEditing && this.currentSystemNumber
      ? this.sapSystemService.updateSapSystem(this.currentSystemNumber, formValue)
      : this.sapSystemService.createSapSystem(formValue);

    request.subscribe({
      next: () => {
        this.snackBar.open(`SAP system ${this.isEditing ? 'updated' : 'added'} successfully`, 'Dismiss', { duration: 3000 });
        this.cancel();
        this.loadSapSystems();
      },
      error: (err) => {
        this.isLoading = false;
        this.snackBar.open(err.error?.detail || 'Save failed', 'Dismiss', { duration: 5000 });
      }
    });
  }

  deleteSapSystem(system: SapSystem) {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: 'Confirm Delete',
        message: `Are you sure you want to delete ${system.system_name || system.system_number}?`,
        confirmButtonText: 'Delete',
        cancelButtonText: 'Cancel',
        confirmButtonColor: 'warn'
      }
    });

    dialogRef.afterClosed().subscribe(confirmed => {
      if (confirmed) {
        this.isLoading = true;
        this.sapSystemService.deleteSapSystem(system.system_number).subscribe({
          next: () => {
            this.snackBar.open('SAP system deleted', 'Dismiss', { duration: 3000 });
            this.loadSapSystems();
          },
          error: () => {
            this.isLoading = false;
            this.snackBar.open('Delete failed', 'Dismiss', { duration: 3000 });
          }
        });
      }
    });
  }

  onPageChange(event: PageEvent) {
    this.currentPage = event.pageIndex;
    this.pageSize = event.pageSize;
    this.loadSapSystems();
  }
}