import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { LivroService } from '../../shared/services/livro.service';
import { ActivatedRoute, Router } from '@angular/router';
import { Livro } from '../../shared/models/livro.model';

@Component({
  selector: 'app-livro-form',
  templateUrl: './livro-form.component.html',
  styleUrl: './livro-form.component.css'
})

export class LivroFormComponent implements OnInit {

  form = new FormGroup({
    titulo: new FormControl('', Validators.required),
    autor: new FormControl('', Validators.required),
    genero: new FormControl('', Validators.required),
    ano: new FormControl<number | null>(null, [Validators.required, Validators.min(1901)]),
  });

  idLivro: string | null = null;
  erroSalvar = '';

  constructor(
    private livroService: LivroService,
    private router: Router,
    private route: ActivatedRoute
  ) { }

  ngOnInit(): void {
    this.idLivro = this.route.snapshot.paramMap.get('id');

    if (this.idLivro) {
      this.livroService.buscarPorId(this.idLivro).subscribe({
        next: (livro) => this.form.patchValue(livro),
        error: () => this.erroSalvar = 'Não foi possível carregar os dados do livro.'
      });
    }
  }

  salvarLivro(): void {
    // 1. Verifica
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    // 2. Envia
    const dados = this.form.getRawValue() as Omit<Livro, 'id'>;

    const requisicao = this.idLivro
      ? this.livroService.atualizar(this.idLivro, dados)
      : this.livroService.criar(dados);

    requisicao.subscribe({
      // 3. Volta para a lista
      next: () => this.router.navigate(['/livros']),
      error: () => this.erroSalvar = 'Não foi possível salvar o livro.'
    });
  }

  cancelar(): void {
    this.router.navigate(['/livros']);
  }
}
