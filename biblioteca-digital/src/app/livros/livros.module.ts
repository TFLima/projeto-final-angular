import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { LivrosRoutingModule } from './livros-routing.module';
import { LivroListaComponent } from './livro-lista/livro-lista.component';

import { ReactiveFormsModule } from '@angular/forms';
import { LivroFormComponent } from './livro-form/livro-form.component';

@NgModule({
  declarations: [
    LivroListaComponent,
    LivroFormComponent
  ],
  imports: [
    CommonModule,
    LivrosRoutingModule,
    ReactiveFormsModule
  ]
})
export class LivrosModule { }
