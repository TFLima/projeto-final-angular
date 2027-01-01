import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LivroListaComponent } from './livro-lista/livro-lista.component';
import { LivroFormComponent } from './livro-form/livro-form.component';

const routes: Routes = [
  { path: 'novo', component: LivroFormComponent },
  { path: 'editar/:id', component: LivroFormComponent },
  { path: '', component: LivroListaComponent }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class LivrosRoutingModule { }
