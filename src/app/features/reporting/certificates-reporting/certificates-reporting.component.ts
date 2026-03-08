import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, ValidatorFn, AbstractControl, ValidationErrors } from '@angular/forms';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatSort, MatSortModule, Sort } from '@angular/material/sort';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { ReportService } from '../../../core/services/report.service';
import { ReportRequest } from '../../../shared/models/report.model';

@Component({
  selector: 'app-certificates-reporting',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, MatTableModule, MatPaginatorModule,
    MatSortModule, MatFormFieldModule, MatInputModule, MatSelectModule,
    MatButtonModule, MatDatepickerModule, MatNativeDateModule, MatIconModule,
    MatSnackBarModule, MatProgressSpinnerModule
  ],
  templateUrl: './certificates-reporting.component.html',
  styleUrls: ['./certificates-reporting.component.scss']
})
export class CertificatesReportingComponent implements OnInit {
  displayedColumns: string[] = [
    'certificate_name', 'expiration_date', 'calculated_status', 'responsible_group',
    'teams_channel', 'description', 'usage', 'impacted_servers', 'jira_ticket_id', 'effected_users'
  ];

  // Updated to any[] to support dynamic columns from the generic ReportService
  dataSource = new MatTableDataSource<any>([]);
  totalRows = 0;
  currentPageSize = 20;
  currentPageIndex = 0;

  currentSortBy = 'expiration_date';
  currentSortOrder: 'asc' | 'desc' = 'asc';

  isLoading = false;
  filterForm!: FormGroup;

  statusOptions = ['ACTIVE', 'EXPIRING_SOON', 'EXPIRED'];

  responsibleGroupOptions = [
    'IBS - Dynamics 365',
    'IBS - Mail Service',
    'IBS - SDN',
    'IBS-ROT',
    'OI - Telecommunications',
    'SAP Operations'
  ];

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor(
    private fb: FormBuilder,
    private reportService: ReportService, // Changed from CertificateService
    private snackBar: MatSnackBar
  ) { }

  ngOnInit(): void {
    this.initForm();
    this.fetchData();
  }

  dateRangeValidator: ValidatorFn = (group: AbstractControl): ValidationErrors | null => {
    const start = group.get('startDate')?.value;
    const end = group.get('endDate')?.value;

    if (start && end && start > end) {
      return { dateRangeInvalid: true };
    }
    return null;
  };

  initForm() {
    this.filterForm = this.fb.group({
      startDate: [null],
      endDate: [null],
      status: [''],
      responsibleGroup: ['']
    }, { validators: this.dateRangeValidator });
  }

  fetchData() {
    if (this.filterForm.invalid) return;

    this.isLoading = true;
    const filters = this.filterForm.value;

    // Construct the dynamic request for the Certificate source
    const request: ReportRequest = {
      source: 'Certificates',
      start_date: filters.startDate || new Date(1970, 0, 1),
      end_date: filters.endDate || new Date(2099, 11, 31),
      filter_type: filters.status || null,
      responsible_group: filters.responsibleGroup || null,
      page: this.currentPageIndex + 1,
      page_size: this.currentPageSize,
      sort_by: this.currentSortBy,
      sort_order: this.currentSortOrder
    };

    this.reportService.getReportData(request).subscribe({
      next: (res) => {
        this.dataSource.data = res.data;
        this.totalRows = res.total_rows;
        this.isLoading = false;
      },
      error: (err) => {
        console.error(err);
        this.snackBar.open('Failed to load certificate report', 'Dismiss', { duration: 3000 });
        this.isLoading = false;
      }
    });
  }

  handlePageChange(event: PageEvent) {
    this.currentPageIndex = event.pageIndex;
    this.currentPageSize = event.pageSize;
    this.fetchData();
  }

  handleSortChange(sort: Sort) {
    this.currentSortBy = sort.active;
    this.currentSortOrder = (sort.direction as 'asc' | 'desc') || 'asc';
    this.fetchData();
  }

  onDownload(): void {
  if (this.filterForm.invalid) return;

  this.isLoading = true;
  const filters = this.filterForm.value;

  const request: ReportRequest = {
    source: 'Certificates',
    // Apply the same defaults here as you did in fetchData()
    start_date: filters.startDate || new Date(1970, 0, 1),
    end_date: filters.endDate || new Date(2099, 11, 31),
    filter_type: filters.status || null,
    responsible_group: filters.responsibleGroup || null,
    page: 1,
    page_size: 100000,
    sort_by: this.currentSortBy || 'expiration_date',
    sort_order: this.currentSortOrder || 'asc'
  };

  this.reportService.downloadReport(request).subscribe({
    next: (blob: Blob) => {
      // Use your existing trigger helper
      this.reportService.triggerFileDownload(
        blob, 
        `certificates_report_${new Date().toISOString().split('T')[0]}.csv`
      );
      this.isLoading = false;
    },
    error: (err) => {
      console.error('Download failed', err);
      this.snackBar.open('Download failed', 'Close', { duration: 3000 });
      this.isLoading = false;
    }
  });
}
}