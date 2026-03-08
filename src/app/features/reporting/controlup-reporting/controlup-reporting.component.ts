import { Component, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, ValidatorFn, AbstractControl, ValidationErrors } from '@angular/forms';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatSort, MatSortModule, Sort } from '@angular/material/sort';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

import { ReportRequest } from '../../../shared/models/report.model';
import { ReportService } from '../../../core/services/report.service';

const MAX_DATE_DIFF_MS = 365 * 24 * 60 * 60 * 1000;
const UI_DISPLAY_LIMIT_MS = 7 * 24 * 60 * 60 * 1000;

@Component({
  selector: 'app-controlup-reporting',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, MatTableModule, MatPaginatorModule, 
    MatSortModule, MatSelectModule, MatFormFieldModule, MatInputModule,
    MatButtonModule, MatDatepickerModule, MatNativeDateModule,
    MatProgressSpinnerModule, MatIconModule, MatSnackBarModule
  ],
  templateUrl: './controlup-reporting.component.html',
  styleUrls: ['./controlup-reporting.component.scss']
})
export class ControlupReportingComponent implements OnInit, AfterViewInit {
  reportForm!: FormGroup;
  // Fixed: Use 'any' because ReportDataRow was removed for dynamic support
  dataSource = new MatTableDataSource<any>([]); 
  
  displayedColumns: string[] = [
    'received_at', 'sender', 'subject', 'type', 
    'priority', 'jira_ticket', 'timestamp', 'assigned_to', 'teams_channel'
  ];

  totalRows = 0;
  isLoading = false;
  currentPage = 1;
  currentPageSize = 20;
  currentSortBy = 'received_at';
  currentSortOrder: 'asc' | 'desc' = 'desc';
  filterTypes = ['Informational', 'Actionable'];
  filterPriorities = ['Informational', 'P1', 'P2'];

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor(
    private fb: FormBuilder,
    private reportService: ReportService,
    private snackBar: MatSnackBar
  ) { }

  ngOnInit(): void {
    const defaultEndTime = new Date();
    defaultEndTime.setSeconds(0, 0);
    const defaultStartTime = new Date(defaultEndTime.getTime() - UI_DISPLAY_LIMIT_MS);
    
    this.reportForm = this.fb.group({
      startDate: [defaultStartTime, Validators.required],
      startTime: [this.getTimeString(defaultStartTime), Validators.required],
      endDate: [defaultEndTime, Validators.required],
      endTime: [this.getTimeString(defaultEndTime), Validators.required],
      filterType: [null],
      filterPriority: [null],
    }, { validators: [this.dateRangeValidator(), this.maxRangeValidator()] });

    this.fetchReportData();
  }

  ngAfterViewInit(): void {
    if (this.dataSource.sort) this.dataSource.sort = this.sort;
  }

  private getTimeString(date: Date): string {
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${hours}:${minutes}`;
  }

  private combineDateTime(datePart: Date, timePart: string): Date | null {
    if (!datePart || !timePart) return null;
    const combined = new Date(datePart.getTime());
    const [hrs, mins] = timePart.split(':').map(Number);
    combined.setHours(hrs, mins, 0, 0);
    return combined;
  }

  dateRangeValidator(): ValidatorFn {
    return (group: AbstractControl): ValidationErrors | null => {
      const start = this.combineDateTime(group.get('startDate')?.value, group.get('startTime')?.value);
      const end = this.combineDateTime(group.get('endDate')?.value, group.get('endTime')?.value);
      return (start && end && start.getTime() >= end.getTime()) ? { 'invalidRange': 'Start must be before End.' } : null;
    };
  }

  maxRangeValidator(): ValidatorFn {
    return (group: AbstractControl): ValidationErrors | null => {
      const start = this.combineDateTime(group.get('startDate')?.value, group.get('startTime')?.value);
      const end = this.combineDateTime(group.get('endDate')?.value, group.get('endTime')?.value);
      return (start && end && (end.getTime() - start.getTime() > MAX_DATE_DIFF_MS)) ? { 'maxRangeExceeded': 'Range cannot exceed 365 days.' } : null;
    };
  }

  fetchReportData() {
    if (this.reportForm.invalid) return;
    const request = this.buildReportRequest(this.currentPageSize);
    if (!request) return;

    this.isLoading = true;
    this.reportService.getReportData(request).subscribe({
      next: (res) => {
        this.dataSource.data = res.data;
        this.totalRows = res.total_rows;
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
        this.snackBar.open('Error loading report', 'Close', { duration: 3000 });
      }
    });
  }

  private buildReportRequest(pageSize: number): ReportRequest | null {
    const val = this.reportForm.value;
    let start = this.combineDateTime(val.startDate, val.startTime);
    const end = this.combineDateTime(val.endDate, val.endTime);
    if (!start || !end) return null;

    return {
      source: 'ControlUp', // Explicit source for the registry pattern
      start_date: start, 
      end_date: end,
      filter_type: val.filterType, 
      filter_priority: val.filterPriority,
      page: this.currentPage, 
      page_size: pageSize,
      sort_by: this.currentSortBy, 
      sort_order: this.currentSortOrder
    };
  }

  handlePageChange(event: PageEvent) {
    this.currentPageSize = event.pageSize;
    this.currentPage = event.pageIndex + 1;
    this.fetchReportData();
  }

  handleSortChange(sort: Sort) {
    this.currentSortBy = sort.active;
    this.currentSortOrder = (sort.direction as 'asc' | 'desc') || 'desc';
    this.fetchReportData();
  }

  onDownloadReport() {
    const req = this.buildReportRequest(100000);
    if (!req) return;
    this.isLoading = true;
    this.reportService.downloadReport(req).subscribe({
      next: (blob) => {
        this.reportService.triggerFileDownload(blob, `controlup_report_${new Date().toISOString().slice(0,10)}.csv`);
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
        this.snackBar.open('Download failed', 'Close', { duration: 3000 });
      }
    });
  }
}