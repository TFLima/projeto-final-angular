import { Component } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { LivroService } from '../../shared/services/livro.service';
import { Router } from '@angular/router';
import { Livro } from '../../shared/models/livro.model';

@Component({
  selector: 'app-livro-form',
  templateUrl: './livro-form.component.html',
  styleUrl: './livro-form.component.css'
})

export class LivroFormComponent {

  form = new FormGroup({
    titulo: new FormControl('', Validators.required),
    autor: new FormControl('', Validators.required),
    genero: new FormControl('', Validators.required),
    ano: new FormControl<number | null>(null, [Validators.required, Validators.min(1901)]),
  });

  erroSalvar = '';

  constructor(private livroService: LivroService, private router: Router) { }

  salvarLivro(): void {
    // 1. Verifica
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    // 2. Envia
    const dados = this.form.getRawValue() as Omit<Livro, 'id'>;
    this.livroService.criar(dados).subscribe({
      // 3. Volta para a lista
      next: () => this.router.navigate(['/livros']),
      error: () => this.erroSalvar = 'Não foi possível salvar o livro.'
    });
  }

  cancelar(): void {
    this.router.navigate(['/livros']);
  }
}
