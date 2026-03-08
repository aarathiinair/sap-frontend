import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { ImageBannerComponent } from '../../../shared/components/image-banner/image-banner.component';

// Correct imports matching the refactored filenames/classes
import { ControlupReportingComponent } from '../controlup-reporting/controlup-reporting.component';
import { CertificatesReportingComponent } from '../certificates-reporting/certificates-reporting.component';
import { PrtgReportingComponent } from '../prtg-reporting/prtg-reporting.component';
import { ImcReportingComponent } from '../imc-reporting/imc-reporting.component';
import { MicrosoftReportingComponent } from '../microsoft-reporting/microsoft-reporting.component';
import { SapReportingComponent } from '../sap-reporting/sap-reporting.component';
import { GmsReportingComponent } from '../gms-reporting/gms-reporting.component';

@Component({
  selector: 'app-generate-report',
  standalone: true,
  imports: [
    CommonModule, 
    MatSelectModule, 
    MatFormFieldModule, 
    MatIconModule,
    ImageBannerComponent,
    ControlupReportingComponent,
    CertificatesReportingComponent,
    PrtgReportingComponent,
    ImcReportingComponent,
    MicrosoftReportingComponent,
    SapReportingComponent,
    GmsReportingComponent
  ],
  templateUrl: './generate-report.component.html',
  styleUrls: ['./generate-report.component.scss']
})
export class GenerateReportComponent {
  selectedSource: string | null = null;

  // Easy-add configuration: Just add new sources here
  readonly sources = [
    { value: 'ControlUp', label: 'ControlUp' },
    { value: 'Certificates', label: 'Certificates' },
    { value: 'PRTG', label: 'PRTG' },
    { value: 'IMC', label: 'IMC' },
    { value: 'Microsoft', label: 'Microsoft' },
    { value: 'SAP', label: 'SAP' },
    { value: 'GMS', label: 'GMS' }
  ];
}