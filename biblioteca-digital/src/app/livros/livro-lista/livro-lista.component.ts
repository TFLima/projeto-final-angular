import { Component, OnInit } from '@angular/core';
import { Livro } from '../../shared/models/livro.model';
import { LivroService } from '../../shared/services/livro.service';

@Component({
  selector: 'app-livro-lista',
  templateUrl: './livro-lista.component.html',
  styleUrl: './livro-lista.component.css',
})
export class LivroListaComponent implements OnInit {
  livros: Livro[] = [];

  erroCarregar = '';
  erroRemover = '';

  constructor(private livroService: LivroService) { }

  ngOnInit(): void {
    this.carregarLivros();
  }

  carregarLivros(): void {
    this.livroService.listar().subscribe({
      next: dados => {
        this.livros = dados;
        this.erroCarregar = '';
        this.erroRemover = '';
      },
      error: () => this.erroCarregar = 'Não foi possível carregar os livros.'
    });
  }

  excluirLivro(livro: Livro): void {
    if (confirm(`Deseja realmente excluir o livro "${livro.titulo}"?`)) {
      this.livroService.excluir(livro.id).subscribe({
        next: () => {
          alert('Livro excluído com sucesso!');
          this.carregarLivros();
        },
        error: () => this.erroRemover = 'Não foi possível excluir o livro.'
      });
    }
  }
}
