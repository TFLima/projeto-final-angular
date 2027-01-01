import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NavbarComponent } from './components/navbar/navbar.component';
import { RouterModule } from '@angular/router';
import { ErroCampoComponent } from './components/erro-campo/erro-campo.component';



@NgModule({
  declarations: [
    NavbarComponent,
    ErroCampoComponent
  ],
  imports: [
    CommonModule,
    RouterModule
  ],
  exports: [
    NavbarComponent,
    RouterModule,
    ErroCampoComponent
  ]
})
export class SharedModule { }
