import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http'
import { Observable } from 'rxjs';

export interface Lancamento {
  _id?: string;
  data_lanc: Date;
  valor: number;
  categoria: string;
  descricao: string;
}

@Injectable({
  providedIn: 'root',
})

export class LancamentosService {
  private http = inject(HttpClient);
  private base = `http://localhost:3000/lancamentos`;

  listar(): Observable<Lancamento[]> {
    return this.http.get<Lancamento[]>(this.base);
  }

  criar(lancamento: Lancamento): Observable<Lancamento> {
    console.log(lancamento);
    return this.http.post<Lancamento>(this.base, lancamento);
  }

  excluir(id: string){
    return this.http.delete(`${this.base}/${id}`);
  }
}
