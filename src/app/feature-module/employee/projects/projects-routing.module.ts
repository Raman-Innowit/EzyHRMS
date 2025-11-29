import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ProjectContentComponent } from './project-content/project-content.component';
import { ProjectListComponent } from './project-list/project-list.component';
import { ProjectsComponent } from './projects.component';
import { TaskBoardComponent } from './task-board/task-board.component';
import { TasksComponent } from './tasks/tasks.component';
import { SprintMeetingComponent } from './sprint-meeting/sprint-meeting.component';
import { TaskWorkingHoursComponent } from './task-working-hours/task-working-hours.component';
import { WorkItemsComponent } from './work-items/work-items.component';
import { CreateWorkItemComponent } from './create-work-item/create-work-item.component';
import { AddTaskGroupDialogComponent } from './add-task-dialog/add-task-group-dialog.component';
import { ProjectDetailsComponent } from './project-details/project-details.component';
import { TaskDetailsComponent } from './task-details/task-details.component';

const routes: Routes = [
  {
    path: '',
    component: ProjectsComponent,
    children: [
      {
        path: '',
        redirectTo: 'project-list',
        pathMatch: 'full',
      },
      {
        path: 'project-page',
        component: ProjectContentComponent,
        data: { breadcrumb: 'Project-page' },
      },
      {
        path: 'project-list',
        component: ProjectListComponent,
        data: { breadcrumb: 'Project-list' },
      },

      {
        path: 'project-details/:id',
        component: ProjectDetailsComponent,
        data: { breadcrumb: 'Project-details' },
        title: 'Project - Details',
      },
      {
        path: 'task-board',
        component: TaskBoardComponent,
        data: { breadcrumb: 'Task-board' },
      },
      {
        path: 'tasks',
        component: TasksComponent,
        data: { breadcrumb: 'Tasks' },
      },
      {
        path: 'task-description/:id',
        component: AddTaskGroupDialogComponent,
        data: { breadcrumb: 'Task Description' },
      },
      {
        path: 'task-details/:id',
        component: TaskDetailsComponent,
        data: { breadcrumb: 'Task Details' },
      },
      {
        path: 'sprint-meeting',
        component: SprintMeetingComponent,
        data: { breadcrumb: 'Sprint Meeting' },
      },
      {
        path: 'task-hours',
        component: TaskWorkingHoursComponent,
        data: { breadcrumb: 'Task Working Hours' },
      },
      {
        path: 'work-items',
        component: WorkItemsComponent,
        data: { breadcrumb: 'Work Items' },
      },
      {
        path: 'create-work-item',
        component: CreateWorkItemComponent,
        data: { breadcrumb: 'Create Work Item' },
        title: 'Project - Create Work Item',
      },
      {
        path: 'edit-work-item/:taskId',
        component: CreateWorkItemComponent,
        data: { breadcrumb: 'Create Work Item' },
        title: 'Project - Edit Work Item',
      },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ProjectsRoutingModule {}
