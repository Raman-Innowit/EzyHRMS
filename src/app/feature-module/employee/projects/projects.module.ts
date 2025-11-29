import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProjectsRoutingModule } from './projects-routing.module';
import { ProjectsComponent } from './projects.component';
import { ProjectContentComponent } from './project-content/project-content.component';
import { ProjectListComponent } from './project-list/project-list.component';
import { TaskBoardComponent } from './task-board/task-board.component';
import { TasksComponent } from './tasks/tasks.component';
import { ProjectModalComponent } from './project-modal/project-modal.component';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { MatSortModule } from '@angular/material/sort';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SharedModule } from 'src/app/shared/shared.module';
import { TaskSidebarComponent } from './task-sidebar/task-sidebar.component';
import { SprintMeetingComponent } from './sprint-meeting/sprint-meeting.component';
import { TaskWorkingHoursComponent } from './task-working-hours/task-working-hours.component';
import { WorkItemsComponent } from './work-items/work-items.component';
import { CreateWorkItemComponent } from './create-work-item/create-work-item.component';
import { ProjectDialogComponent } from './project-dialog/project-dialog.component';
import { SprintMeetingDialogComponent } from './sprint-meeting-dialog/sprint-meeting-dialog.component';
import { NotesDialogComponent } from './notes-dialog/notes-dialog.component';
import { BreakListComponent } from './break-list/break-list.component';
import { ProjectDetailsComponent } from './project-details/project-details.component';
import { TaskDetailsComponent } from './task-details/task-details.component';

@NgModule({
  declarations: [
    ProjectsComponent,
    ProjectContentComponent,
    ProjectListComponent,
    TaskBoardComponent,
    TasksComponent,
    ProjectModalComponent,
    TaskSidebarComponent,
    SprintMeetingComponent,
    TaskWorkingHoursComponent,
    WorkItemsComponent,
    CreateWorkItemComponent,
    ProjectDialogComponent,
    SprintMeetingDialogComponent,
    NotesDialogComponent,
    BreakListComponent,
    ProjectDetailsComponent,
    TaskDetailsComponent,
  ],
  imports: [
    CommonModule,
    ProjectsRoutingModule,
    DragDropModule,
    MatSortModule,
    FormsModule,
    ReactiveFormsModule,
    SharedModule,
  ],
})
export class ProjectsModule {}
