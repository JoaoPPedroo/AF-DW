import { Component, OnInit, inject } from '@angular/core';
import { LancamentosService, Lancamento } from '../../services/lancamentos-service'
import { FormsModule } from '@angular/forms';
import { CommonModule, DatePipe } from '@angular/common';

@Component({
  selector: 'app-lancamentos',
  imports: [FormsModule, DatePipe, CommonModule],
  templateUrl: './lancamentos.html',
  standalone: true,
  styleUrl: './lancamentos.css'
})
export class Lancamentos {
  private api = inject(LancamentosService);

  lancamentos: Lancamento[] = [];
  todosLancamentos: Lancamento[] = [];
  categoriaFiltro: string = '';
  carregando = false;
  salvando = false;
  erro = '';

  data_lanc: '' | undefined;
  valor: number | null = null;
  categoria: '' | undefined;
  descricao: '' | undefined;

  saldoTotal: number = 0;

  categoriaLabels: Record<string, string> = {
    alimentacao: 'Alimentação',
    farmacia: 'Farmácia',
    roupas: 'Roupas',
    compra_online: 'Compras Online',
    mercado: 'Mercado',
    lazer: 'Lazer',
    academia: 'Academia',
    esporte: 'Esporte',
    estetica: 'Estética',
    saque: 'Saque',
    deposito: 'Depósito',
    salario: 'Salário'
  };

  ngOnInit() { this.carregar(); }

  carregar() {
  this.carregando = true;
  this.api.listar().subscribe({
    next: xs => {
      this.todosLancamentos = xs
      this.lancamentos = [...this.todosLancamentos];
        this.calcularSaldoTotal();
        this.carregando = false;
      },
      error: e => {
        this.erro = e.message ?? 'Falha ao carregar';
        this.carregando = false;
      }
    });
  }

  calcularSaldoTotal() {
    const categoriasEntrada = ['salario', 'deposito'];

    this.saldoTotal = this.lancamentos.reduce((total, item) => {
      const valor = Number(item.valor);
      if (categoriasEntrada.includes(item.categoria)) {
        return total + valor;
      }
        return total - valor;
    }, 0);
  }

  criar() {
    console.log("Entrou aqui: " + this.data_lanc +" - "+ this.valor +" - "+ this.categoria +" - "+ this.descricao)
    if (!this.data_lanc || this.valor == null || !this.categoria || !this.descricao)
      return;

    const lancamento: Lancamento = {
      data_lanc: new Date(this.data_lanc! + 'T12:00:00'),
      valor: Number(this.valor),
      categoria: this.categoria,
      descricao: this.descricao
    };


    this.salvando = true;
    this.api.criar(lancamento).subscribe({
      next: _ => {
        this.data_lanc = '';
        this.valor = null;
        this.categoria = '';
        this.descricao = '';
        this.salvando = false;
        this.carregar();
      },
      error: e => { this.erro = e.message ?? 'Falha ao criar';
        this.salvando = false;
        this.carregar();
      }
    });
  }

  excluir(id?: string){
    if(!id) return;
    this.api.excluir(id).subscribe({
      next: _ => this.carregar(),
      error: e => this.erro = e.message ?? 'Falha ao excluir'
    });
  }

  filtrarPorCategoria() {
    if (!this.categoriaFiltro) {
      this.lancamentos = [...this.todosLancamentos];
      return;
    }

    this.lancamentos = this.todosLancamentos.filter(l =>
      l.categoria === this.categoriaFiltro
    );
  }
}
