import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ProjectDocuments } from 'src/app/core/helpers/models/project.model';

@Component({
  selector: 'app-documents',
  templateUrl: './documents.component.html',
  styleUrl: './documents.component.scss',
})
export class DocumentsComponent {
  @Input() projectDocuments: ProjectDocuments[] = [];

  @Output() multipleSelect = new EventEmitter<File[]>();
  @Output() preview = new EventEmitter<{
    file: ProjectDocuments;
    flag: string;
  }>();
  @Output() deleteDialog = new EventEmitter<string>();

  onMultipleSelect(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input && input.files) {
      this.multipleSelect.emit(Array.from(input.files));
      input.value = '';
    }
  }

  previewDoc(file: ProjectDocuments, flag: string): void {
    this.preview.emit({ file, flag });
  }

  openDeleteDialog(id: string): void {
    this.deleteDialog.emit(id);
  }

  convertIntoNumber(value: string): number {
    return Number(value);
  }
}
