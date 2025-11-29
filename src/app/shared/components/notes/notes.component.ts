import { Component, EventEmitter, Input, Output } from '@angular/core';
import { NoteList } from 'src/app/core/helpers/models/project.model';

@Component({
  selector: 'app-notes',
  templateUrl: './notes.component.html',
  styleUrl: './notes.component.scss',
})
export class NotesComponent {
  @Input() notesList: NoteList[] = [];
  @Input() totalRecords!: number;
  @Input() claim!: string;

  @Output() createBtnClick = new EventEmitter();
  @Output() deleteDialog = new EventEmitter<string>();

  createNote(): void {
    this.createBtnClick.emit(null);
  }

  openDeleteDialog(id: string): void {
    this.deleteDialog.emit(id);
  }
}
