import { inject, Injectable } from '@angular/core';
import { HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { HttpService } from 'src/app/core/services/http/http.service';
import { BaseResponse } from 'src/app/core/helpers/models/common.model';
import {
  ProjectDetails,
  TaskRecordData,
} from 'src/app/core/helpers/models/project.model';

@Injectable({
  providedIn: 'root',
})
export class ProjectService {
  private httpService = inject(HttpService);

  headers = new HttpHeaders({
    clientId: 'DigiHRMS',
    clientSecret: 'DigiHRMSSecret',
  });
  options = { headers: this.headers };

  saveAndUpdateProject(data: ProjectDetails): Observable<BaseResponse> {
    return this.httpService.post(
      `/api/Project/SaveAndUpdateProjectRecord`,
      data,
      this.options
    );
  }

  saveAndUpdateTaskRecord(data: TaskRecordData): Observable<BaseResponse> {
    return this.httpService.post(
      `/api/Project/SaveAndUpdateTaskRecord`,
      data,
      this.options
    );
  }

  getProjectById(id: string): Observable<BaseResponse> {
    return this.httpService.get(
      `/api/Project/GetProjectRecordByProjectId?projectId=${id}`,
      this.options
    );
  }

  getTaskById(id: string): Observable<BaseResponse> {
    return this.httpService.get(
      `/api/Project/GetTaskByTaskId?Id=${id}`,
      this.options
    );
  }

  getTaskByProjectId(id: string): Observable<BaseResponse> {
    return this.httpService.get(
      `/api/Project/GetTaskByProjectId?Id=${id}`,
      this.options
    );
  }

  getProjectList(
    search: string,
    pageNumber: number,
    pageSize: number,
    accountId: string,
    locationId: string,
    clientId?: string
  ): Observable<BaseResponse> {
    return this.httpService.get(
      `/api/Project/GetProjectList?SearchQuery=${search}&PageNumber=${pageNumber}&PageSize=${pageSize}&AccountId=${accountId}&LocationId=${locationId}&ClientId=${
        clientId || ''
      }`,
      this.options
    );
  }

  getProjectTaskList(
    search: string,
    pageNumber: number,
    pageSize: number,
    accountId: string,
    locationId: string
  ): Observable<BaseResponse> {
    return this.httpService.get(
      `/api/Project/GetTaskList?SearchQuery=${search}&PageNumber=${pageNumber}&PageSize=${pageSize}&AccountId=${accountId}&LocationId=${locationId}`,
      this.options
    );
  }

  getProjectCount(
    accountId: string,
    locationId: string
  ): Observable<BaseResponse> {
    return this.httpService.get(
      `/api/Project/GetProjectCount?accountId=${accountId}&locationId=${locationId}`,
      this.options
    );
  }

  deleteProject(id: string, userId: string): Observable<BaseResponse> {
    return this.httpService.delete(
      `/api/Project/DeleteProjectRecordByProjectId?projectId=${id}&userId=${userId}`,
      this.options
    );
  }

  deleteProjectTask(id: string, userId: string): Observable<BaseResponse> {
    return this.httpService.delete(
      `/api/Project/DeleteTaskdByTaskId?taskId=${id}&userId=${userId}`,
      this.options
    );
  }
}
