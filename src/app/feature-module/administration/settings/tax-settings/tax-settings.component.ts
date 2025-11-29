import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialog } from '@angular/material/dialog';
import { AddTaxComponent } from './component/add-tax/add-tax.component';
import { DeleteTaxComponent } from './component/delete-tax/delete-tax.component';

@Component({
  selector: 'app-tax-settings',
  templateUrl: './tax-settings.component.html',
  styleUrl: './tax-settings.component.scss'
})
export class TaxSettingsComponent {
constructor(private dialog: MatDialog,){

  }
  openTaxRatesModal(){
    const dialogRef = this.dialog.open(AddTaxComponent, {
              height: '55vh',
              width: '30vw',
              disableClose: true,
              data: '',
            });
            dialogRef.afterClosed().subscribe((result: any) => {
              if (result) {
                 
              }
            });
  }
  deleteModal(){
    const dialogRef = this.dialog.open(DeleteTaxComponent, {
      height: '50vh',
      width: '40vw',
      disableClose: true,
      data: '',
    });
    dialogRef.afterClosed().subscribe((result: any) => {
      if (result) {
         
      }
    });
  }
}
