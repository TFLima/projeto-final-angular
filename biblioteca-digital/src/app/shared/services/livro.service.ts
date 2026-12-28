import { Injectable } from '@angular/core';
import { Livro } from '../models/livro.model';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class LivroService {
  private readonly url = 'http://localhost:3000/livros';

  constructor(private http: HttpClient) { }

  listar(): Observable<Livro[]> {
    return this.http.get<Livro[]>(this.url);
  }

  criar(dados: Omit<Livro, 'id'>): Observable<Livro> {
    const livro: Livro = { id: crypto.randomUUID(), ...dados };
    return this.http.post<Livro>(this.url, livro);
  }  

  buscarPorId(id: string): Observable<Livro> {
    return this.http.get<Livro>(`${this.url}/${id}`);
  }

  atualizar(id: string, dados: Omit<Livro, 'id'>): Observable<Livro> {
    return this.http.put<Livro>(`${this.url}/${id}`, { id, ...dados });
  }

  excluir(id: string): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
