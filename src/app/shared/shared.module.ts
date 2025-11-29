import { HttpClientModule } from '@angular/common/http';
import { CommonModule, DatePipe } from '@angular/common';
import {
  BsDatepickerModule,
  BsDatepickerConfig,
} from 'ngx-bootstrap/datepicker';
import { TimepickerModule } from 'ngx-bootstrap/timepicker';
import { NgxEditorModule } from 'ngx-editor';
import { NgxMaskModule } from 'ngx-mask';
import { NgScrollbarModule } from 'ngx-scrollbar';
import { NgModule } from '@angular/core';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { ClipboardModule } from 'ngx-clipboard';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { ScrollingModule } from '@angular/cdk/scrolling';
import { ToastrModule } from 'ngx-toastr';
import { LightboxModule } from 'ngx-lightbox';
import { TooltipModule } from 'ngx-bootstrap/tooltip';
import { NgApexchartsModule } from 'ng-apexcharts';
import { CarouselModule } from 'ngx-owl-carousel-o';
import { ToastModule } from 'primeng/toast';
import { NgxDropzoneModule } from 'ngx-dropzone';
import { MaterialModule } from './material/material.module';
import { ConfirmationDialogComponent } from './dialogs/confirmation-dialog/confirmation-dialog.component';
import { LeaveDialogComponent } from './dialogs/leave-dialog/leave-dialog.component';
import { NgxColorsModule } from 'ngx-colors';
import { RouterModule } from '@angular/router';
import { ShareProjectDialogComponent } from './dialogs/share-project-dialog/share-project-dialog.component';
import { EditorModule } from 'primeng/editor';
import { BreakDialogComponent } from './dialogs/break-dialog/break-dialog.component';
import { NgxDocViewerModule } from 'ngx-doc-viewer';
import { PreviewDialogComponent } from './dialogs/preview-dialog/preview-dialog.component';
import { FullCalendarModule } from '@fullcalendar/angular';
import { AngularEditorModule } from '@kolkov/angular-editor';
import { DesignationsComponent } from '../feature-module/employee/employees/designations/designations.component';
import { HasClaimDirective } from './has-claim.directive';
import { CommonDialogService } from './common/common-dialog/common-dialog.service';
import { RolesAndPermissionsComponent } from '../feature-module/account/account-content-page/create-account/location-details/roles-and-permissions/roles-and-permissions.component';
import { NumberDirectiveModule } from './only-number/number-only.directive';
import { AddTaskGroupDialogComponent } from '../feature-module/employee/projects/add-task-dialog/add-task-group-dialog.component';
import { NgxMatTimepickerModule } from 'ngx-mat-timepicker';
import { EmployeeDaychartComponent } from '../feature-module/employee/attendance/employee-daychart/employee-daychart.component';
import { BreadcrumbsComponent } from './components/breadcrumbs/breadcrumbs.component';
import { FooterComponent } from './components/footer/footer.component';
import { LoaderComponent } from './loader/loader.component';
import { SpinnerComponent } from './spinner/spinner.component';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { DocumentsComponent } from './components/documents/documents.component';
import { NotesComponent } from './components/notes/notes.component';
import { HeaderCardListComponent } from './common/header-card-list/header-card-list.component';
import { DailyChartComponent } from './components/daily-chart/daily-chart.component';
import { ActivitiesComponent } from './components/activities/activities.component';
import { CategoryComponent } from '../feature-module/account/account-content-page/create-account/location-details/category/category.component';
import { CheckInDialogComponent } from './dialogs/check-in-dialog/check-in-dialog.component';
import { MaskPipe } from '../core/pipes/mask.pipe';
import { InfoDialogComponent } from './dialogs/info-dialog/info-dialog.component';

@NgModule({
  declarations: [
    ConfirmationDialogComponent,
    HasClaimDirective,
    LeaveDialogComponent,
    AddTaskGroupDialogComponent,
    ShareProjectDialogComponent,
    BreakDialogComponent,
    PreviewDialogComponent,
    RolesAndPermissionsComponent,
    CategoryComponent,
    DesignationsComponent,
    BreadcrumbsComponent,
    EmployeeDaychartComponent,
    FooterComponent,
    LoaderComponent,
    SpinnerComponent,
    DocumentsComponent,
    NotesComponent,
    HeaderCardListComponent,
    DailyChartComponent,
    ActivitiesComponent,
    CheckInDialogComponent,
    InfoDialogComponent,
    MaskPipe,
  ],
  imports: [
    CommonModule,
    HttpClientModule,
    MatProgressSpinnerModule,
    ReactiveFormsModule,
    FormsModule,
    ReactiveFormsModule,
    BsDatepickerModule.forRoot(),
    TimepickerModule.forRoot(),
    NgxMaskModule.forRoot({
      showMaskTyped: false,
    }),
    NgxEditorModule,
    NgScrollbarModule,
    ClipboardModule,
    DragDropModule,
    ScrollingModule,
    ToastrModule.forRoot({
      timeOut: 1000,
      progressBar: true,
      progressAnimation: 'increasing',
      preventDuplicates: true,
    }),
    LightboxModule,
    TooltipModule.forRoot(),
    NgApexchartsModule,
    CarouselModule,
    ToastModule,
    NgxDropzoneModule,
    MaterialModule,
    NgxColorsModule,
    RouterModule,
    EditorModule,
    NgxDocViewerModule,
    AngularEditorModule,
    NumberDirectiveModule,
    NgxMatTimepickerModule,
  ],
  exports: [
    CommonModule,
    HttpClientModule,
    ReactiveFormsModule,
    FormsModule,
    HeaderCardListComponent,
    ReactiveFormsModule,
    BsDatepickerModule,
    TimepickerModule,
    NgxMaskModule,
    NgScrollbarModule,
    ClipboardModule,
    DragDropModule,
    ScrollingModule,
    ToastrModule,
    LightboxModule,
    TooltipModule,
    NgApexchartsModule,
    NgxEditorModule,
    CarouselModule,
    ToastModule,
    NgxDropzoneModule,
    MaterialModule,
    NgxColorsModule,
    RouterModule,
    EditorModule,

    NgxMatTimepickerModule,
    HasClaimDirective,
    ShareProjectDialogComponent,
    RolesAndPermissionsComponent,
    AddTaskGroupDialogComponent,
    CategoryComponent,
    EmployeeDaychartComponent,
    NgxDocViewerModule,
    FullCalendarModule,
    AngularEditorModule,
    NumberDirectiveModule,
    DesignationsComponent,
    BreadcrumbsComponent,
    FooterComponent,
    LoaderComponent,
    SpinnerComponent,
    DocumentsComponent,
    NotesComponent,
    DailyChartComponent,
    ActivitiesComponent,
    MaskPipe,
  ],

  providers: [BsDatepickerConfig, DatePipe, CommonDialogService],
})
export class SharedModule {}
