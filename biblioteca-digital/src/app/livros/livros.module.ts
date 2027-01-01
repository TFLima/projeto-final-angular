import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { LivrosRoutingModule } from './livros-routing.module';
import { LivroListaComponent } from './livro-lista/livro-lista.component';

import { ReactiveFormsModule } from '@angular/forms';
import { LivroFormComponent } from './livro-form/livro-form.component';
import { SharedModule } from '../shared/shared.module';

@NgModule({
  declarations: [
    LivroListaComponent,
    LivroFormComponent
  ],
  imports: [
    CommonModule,
    LivrosRoutingModule,
    ReactiveFormsModule,
    SharedModule
  ]
})
export class LivrosModule { }
