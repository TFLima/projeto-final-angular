# Guia passo a passo: Projeto Final "Biblioteca Digital" (Angular 18 + Bootstrap + JSON Server)

> Documento de orientação didática baseado em `Formação Angular - Projeto final.pdf`.
> Use-o como roteiro de estudo e como controle de progresso. Marque `[x]` em cada tarefa concluída.

---

## 0. INSTRUÇÕES PARA AGENTES DE IA (leia antes de qualquer ação)

Se você é um agente de IA (Claude ou outro) dando continuidade a esta orientação, siga estas regras **sem exceção**:

1. **Seu papel é de professor/orientador, não de desenvolvedor.** NÃO crie, edite nem gere arquivos de código do projeto (componentes, serviços, módulos, `db.json`, `angular.json` etc.) e não rode comandos que gerem código (`ng new`, `ng generate`, `npm install` etc.) no lugar do aluno, **a menos que o aluno peça explicitamente** para aquela tarefa específica. Uma permissão vale só para a tarefa em que foi dada, não para as seguintes.
2. **O que você PODE fazer:**
   - Explicar conceitos, o motivo de cada passo e as alternativas.
   - Mostrar trechos **curtos e genéricos** de exemplo para ilustrar um conceito (ex.: como funciona `Validators.min`), de preferência com nomes diferentes dos do projeto, para que o aluno escreva o código dele.
   - Ler e **revisar** o código que o aluno escreveu, apontar erros e sugerir correções em forma de explicação.
   - Ajudar a interpretar mensagens de erro.
   - Fazer perguntas de verificação para checar o entendimento.
   - Atualizar **este guia**: marcar checkboxes e preencher o *Registro de progresso* (seção 12), sempre depois de confirmar com o aluno que a tarefa foi feita e funciona.
3. **Propague esta regra:** se você criar outro agente, subagente ou resumo de contexto, inclua estas instruções (seção 0) nele.
4. **Como retomar de onde parou:**
   1. Leia este guia inteiro, principalmente a seção 12 (*Registro de progresso*).
   2. Encontre a primeira tarefa sem `[x]` no checklist. É ali que o aluno está.
   3. Pergunte ao aluno se o estado está atualizado (ele pode ter avançado sem marcar). Se ele permitir, leia a pasta do projeto para confirmar o que já existe.
   4. Continue a partir dessa etapa: explique o objetivo, os conceitos e o que fazer, e espere o aluno executar.
   5. Ao final de cada etapa, use o *Ponto de verificação* da etapa para validar, marque o checklist e registre a sessão na seção 12.
5. **Ritmo:** uma etapa de cada vez. Não despeje várias etapas de uma vez. Responda em português.
6. **Versões:** o projeto exige **Angular 18** com **módulos (NgModules)**. Não sugira migrar para standalone/Angular mais novo.

---

## 1. Resumo dos requisitos (extraído do PDF)

**Objetivo:** aplicação web *Biblioteca Digital* em **Angular 18 + Bootstrap** para cadastrar, listar, editar e excluir livros.

| Área | Requisito |
|---|---|
| API | JSON Server como backend simulado, recurso `livros` |
| Modelo | `id` (UUID), `titulo` (string), `autor` (string), `ano` (número), `genero` (string) |
| CRUD | Criar (formulário), Listar (tabela), Editar (formulário), Excluir (botão) |
| Módulos | Pelo menos 2: **Módulo principal** (gestão de livros) e **Módulo compartilhado** (componentes e serviços reutilizáveis) |
| Rotas | Página inicial (apresentação), listagem, formulário de adição, formulário de edição |
| Formulários | Campos de texto (título, autor, gênero) e numérico (ano). Todos obrigatórios. Ano **> 1900** |
| Estilo | Bootstrap no layout; navbar com links; tabela estilizada com Bootstrap |
| `db.json` inicial | 2 livros: "O Senhor dos Anéis" (Tolkien, 1954, Fantasia) e "1984" (Orwell, 1949, Distopia) |
| Extras (opcional) | Busca por título; página de detalhes; paginação |

---

## 2. Arquitetura sugerida (visão geral)

```
biblioteca-digital/
├── db.json                         ← banco do JSON Server
├── package.json                    ← scripts "start" e "api"
└── src/
    ├── styles.css
    └── app/
        ├── app.module.ts           ← módulo raiz
        ├── app-routing.module.ts   ← rotas principais (home + lazy loading de livros)
        ├── app.component.html      ← <app-navbar> + <router-outlet>
        ├── home/                   ← página inicial (apresentação)
        ├── shared/                 ← MÓDULO COMPARTILHADO
        │   ├── shared.module.ts
        │   ├── components/navbar/
        │   ├── components/(outros reutilizáveis: alerta, erro de campo...)
        │   ├── models/livro.model.ts
        │   └── services/livro.service.ts
        └── livros/                 ← MÓDULO PRINCIPAL (gestão de livros)
            ├── livros.module.ts
            ├── livros-routing.module.ts
            ├── livro-lista/
            ├── livro-form/         ← usado para adicionar E editar
            └── livro-detalhe/      ← (extra)
```

**Decisões de projeto e por quê:**
- **NgModules, não standalone:** o Angular 18 cria projetos *standalone* por padrão, mas o PDF exige módulos. Por isso o projeto é criado com `--no-standalone`.
- **`LivroService` no SharedModule:** o PDF pede "serviços reutilizáveis" no módulo compartilhado, e o serviço é usado por várias telas (lista, formulário, detalhe). Com `providedIn: 'root'` ele fica disponível em toda a aplicação.
- **Um único componente de formulário** para adicionar e editar: ele lê a rota. Se houver `:id`, está em modo edição. Isso evita código duplicado e atende às duas "páginas" (duas rotas).
- **Lazy loading** do `LivrosModule`: boa prática que mostra domínio de módulos e rotas.
- **Reactive Forms:** validações mais claras e testáveis que template-driven.
- **JSON Server 0.17.4:** a versão estável aceita o `id` que enviarmos (o UUID), tem `_like` para a busca e `_page`/`_limit` com o cabeçalho `X-Total-Count` para a paginação. A versão 1.x (beta) mudou essas funcionalidades.

**Rotas planejadas:**

| URL | Componente | Módulo |
|---|---|---|
| `/` | `HomeComponent` | AppModule |
| `/livros` | `LivroListaComponent` | LivrosModule (lazy) |
| `/livros/novo` | `LivroFormComponent` | LivrosModule |
| `/livros/editar/:id` | `LivroFormComponent` | LivrosModule |
| `/livros/:id` (extra) | `LivroDetalheComponent` | LivrosModule |
| `**` | redireciona para `/` | AppModule |

> Atenção à ordem: `novo` deve vir **antes** de `:id` nas rotas, senão "novo" seria lido como um id.

---

## 3. ETAPA 1: Preparação do ambiente

**Objetivo:** ter Node, npm e Angular CLI 18 funcionando.

**Conceitos:** Node.js/npm, Angular CLI, versões compatíveis.

**O que fazer:**
1. Verifique a versão do Node (`node -v`). O Angular 18 aceita Node **18.19.1+, 20.11.1+ ou 22.x**. Recomendo o Node 20 LTS.
2. Instale a Angular CLI **na versão 18**: `npm install -g @angular/cli@18`.
3. Confirme com `ng version`.
4. Instale um editor (VS Code) e, se quiser, a extensão *Angular Language Service*.

**Ponto de verificação:** `ng version` mostra Angular CLI 18.x.

**Erros comuns:**
- No PowerShell, erro "execução de scripts foi desabilitada": rode `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`.
- CLI global de outra versão: desinstale (`npm uninstall -g @angular/cli`) e reinstale a 18.

- [x] 1.1 Node na versão compatível
- [x] 1.2 Angular CLI 18 instalada
- [x] 1.3 Editor configurado

---

## 4. ETAPA 2: Criação do projeto e Bootstrap

**Objetivo:** criar o projeto com módulos e rotas e integrar o Bootstrap.

**Conceitos:** estrutura de um projeto Angular, `angular.json`, dependências npm.

**O que fazer:**
1. Na pasta onde quer guardar o projeto, crie-o **com módulos**:
   `ng new biblioteca-digital --no-standalone --routing --style=css`
   (Se perguntar sobre SSR/prerendering, responda **Não**.)
2. Entre na pasta e rode `ng serve`. Abra `http://localhost:4200`.
3. Confirme que existem `app.module.ts` e `app-routing.module.ts`. Se não existirem, o projeto foi criado como standalone: apague e recrie.
4. Instale o Bootstrap: `npm install bootstrap`.
5. Registre o CSS e o JS do Bootstrap no `angular.json` (seção `projects > biblioteca-digital > architect > build > options`):
   - em `styles`: `node_modules/bootstrap/dist/css/bootstrap.min.css` (antes de `src/styles.css`)
   - em `scripts`: `node_modules/bootstrap/dist/js/bootstrap.bundle.min.js` (necessário para o menu "hambúrguer" da navbar abrir no celular)
6. Pare e reinicie o `ng serve` (alterações no `angular.json` exigem reinício).
7. Limpe o conteúdo de exemplo do `app.component.html`, deixando apenas `<router-outlet></router-outlet>`.
8. (Recomendado) `git init` e primeiro commit.

**Ponto de verificação:** coloque temporariamente um `<button class="btn btn-primary">Teste</button>` no `app.component.html`. Ele deve aparecer azul, no estilo do Bootstrap.

**Pergunta para fixação:** por que adicionamos o Bootstrap no `angular.json` em vez de usar um `<link>` no `index.html`? (Ambos funcionam; pense em versionamento via npm e build.)

- [x] 2.1 Projeto criado com `--no-standalone --routing`
- [x] 2.2 `ng serve` funcionando
- [x] 2.3 Bootstrap instalado e configurado (CSS + JS)
- [x] 2.4 Template inicial limpo
- [x] 2.5 Repositório git iniciado (opcional)

---

## 5. ETAPA 3: API com JSON Server

**Objetivo:** ter uma API REST simulada servindo `/livros`.

**Conceitos:** API REST, verbos HTTP (GET, POST, PUT, DELETE), JSON Server.

**O que fazer:**
1. Instale como dependência de desenvolvimento: `npm install -D json-server@0.17.4`.
2. Crie o `db.json` **na raiz do projeto** (fora de `src`) com o conteúdo inicial do PDF (os 2 livros).
3. No `package.json`, crie um script: `"api": "json-server --watch db.json --port 3000"`.
4. Rode `npm run api` **em outro terminal** (o `ng serve` continua no primeiro).
5. Teste no navegador:
   - `http://localhost:3000/livros` → lista
   - `http://localhost:3000/livros/1` → um livro
6. (Opcional) Teste POST/PUT/DELETE com Postman, Insomnia ou a extensão REST Client do VS Code.

**Sobre o UUID (requisito `id (UUID)`):**
- O `db.json` do PDF começa com ids numéricos (1 e 2). Os **novos** livros devem receber um UUID gerado **no frontend** com `crypto.randomUUID()` (nativo do navegador, não precisa instalar nada) e enviado no corpo do POST.
- Decida e registre: (a) manter os ids 1 e 2 como estão, tipando `id` como `string | number`; ou (b) trocar os ids iniciais por UUIDs, para todos os registros seguirem o mesmo padrão. **Recomendo (b)**: o modelo fica consistente, com `id: string`. Converse com o professor da formação se o `db.json` precisa ser idêntico ao do PDF.

**Ponto de verificação:** `http://localhost:3000/livros` retorna o JSON com os 2 livros.

**Erros comuns:** porta 3000 ocupada (use `--port 3001` e ajuste a URL depois); `db.json` com vírgula sobrando (JSON inválido).

- [x] 3.1 json-server 0.17.4 instalado
- [x] 3.2 `db.json` criado com dados iniciais
- [x] 3.3 Script `npm run api` funcionando
- [x] 3.4 Endpoints testados no navegador ou cliente HTTP
- [x] 3.5 Decisão sobre ids iniciais registrada na seção 12

---

## 6. ETAPA 4: Módulo compartilhado (SharedModule)

**Objetivo:** criar o módulo de itens reutilizáveis: modelo, serviço e navbar.

**Conceitos:** NgModule (`declarations`, `imports`, `exports`), interfaces TypeScript, injeção de dependência, `HttpClient`, `Observable`.

### 4A. Estrutura e modelo
1. `ng generate module shared`
2. Crie a interface `Livro` em `shared/models/livro.model.ts` com os 5 campos e seus tipos (`ng generate interface shared/models/livro model`).

### 4B. Configurar o HttpClient
3. No Angular 18, `HttpClientModule` está **depreciado**. No `AppModule`, adicione `provideHttpClient()` (de `@angular/common/http`) no array `providers`.

### 4C. Serviço de livros
4. `ng generate service shared/services/livro`
5. No serviço:
   - Injete o `HttpClient` (construtor ou `inject()`).
   - Defina a URL base (`http://localhost:3000/livros`). Opcional: use `ng generate environments` e guarde a URL em `environment.ts`.
   - Crie os métodos, todos retornando `Observable`:
     - `listar()` → GET na URL base
     - `buscarPorId(id)` → GET em `URL/id`
     - `criar(livro)` → POST (o livro já deve ter o UUID; decida se o UUID é gerado aqui ou no componente. **Recomendo no serviço**, assim o componente não precisa saber disso)
     - `atualizar(id, livro)` → PUT em `URL/id`
     - `excluir(id)` → DELETE em `URL/id`

### 4D. Navbar
6. `ng generate component shared/components/navbar --module shared`
7. Monte uma navbar do Bootstrap (consulte a documentação oficial, componente *Navbar*) com: nome do app (link para `/`), "Início", "Livros", "Novo livro".
8. Use `routerLink` (não `href`) nos links e `routerLinkActive="active"` para destacar a página atual.
9. No `SharedModule`: importe `CommonModule` e `RouterModule` (por causa do `routerLink`) e **exporte** o `NavbarComponent`.
10. Importe o `SharedModule` no `AppModule` e coloque `<app-navbar>` acima do `<router-outlet>` no `app.component.html`, com o outlet dentro de um `<div class="container mt-4">`.

### 4E. (Recomendado) Outros reutilizáveis
Para o SharedModule ser realmente "compartilhado", considere criar ao menos um destes:
- Um componente de **mensagem de erro de campo** que recebe um `FormControl` via `@Input()` e mostra a mensagem adequada (obrigatório, ano mínimo).
- Um componente de **alerta** (sucesso/erro) reutilizável.

**Ponto de verificação:**
- A navbar aparece em todas as páginas e os links mudam a URL sem recarregar a página.
- Teste temporário: injete o `LivroService` no `AppComponent`, chame `listar()` com `subscribe` e `console.log`. Os 2 livros devem aparecer no console. Remova o teste depois.

**Perguntas para fixação:** qual a diferença entre `declarations` e `exports`? Por que o `Observable` só faz a requisição depois do `subscribe`?

- [x] 4.1 SharedModule criado
- [x] 4.2 Interface `Livro` criada
- [x] 4.3 `provideHttpClient()` configurado no AppModule
- [x] 4.4 `LivroService` com os 5 métodos CRUD
- [x] 4.5 NavbarComponent com links `routerLink` e `routerLinkActive`
- [x] 4.6 Navbar exportada e exibida no AppComponent
- [x] 4.7 Teste de `listar()` no console OK
- [x] 4.8 (Recomendado) componente reutilizável extra (erro de campo / alerta)

---

## 7. ETAPA 5: Página inicial e rotas principais

**Objetivo:** criar a Home e configurar as rotas raiz com lazy loading do módulo de livros.

**Conceitos:** `RouterModule.forRoot` vs `forChild`, lazy loading com `loadChildren`, rota coringa `**`.

**O que fazer:**
1. `ng generate component home` (será declarado no AppModule).
2. Monte a apresentação do projeto com Bootstrap: título, descrição da aplicação, tecnologias usadas e um botão "Ver livros" (`routerLink="/livros"`). Dica: os componentes *card* e utilitários de espaçamento ajudam.
3. Crie o módulo de livros **já com roteamento**: `ng generate module livros --routing`.
4. No `app-routing.module.ts`, configure:
   - `''` → `HomeComponent`
   - `'livros'` → `loadChildren` importando o `LivrosModule`
   - `'**'` → `redirectTo: ''`
5. **Não** importe o `LivrosModule` no `AppModule` (isso anularia o lazy loading).

**Ponto de verificação:** `/` mostra a Home; o link "Início" da navbar leva até ela; uma URL inexistente (`/xyz`) volta para a Home. Na aba *Network* do DevTools, o chunk do módulo de livros só carrega ao acessar `/livros` (depois da etapa 6).

- [x] 5.1 HomeComponent criado e estilizado
- [x] 5.2 LivrosModule criado com `--routing`
- [x] 5.3 Rotas raiz com lazy loading e rota coringa
- [x] 5.4 Navegação Home funcionando

---

## 8. ETAPA 6: Listagem de livros (Read) e exclusão (Delete)

**Objetivo:** exibir os livros em uma tabela do Bootstrap e permitir excluir.

**Conceitos:** ciclo de vida (`ngOnInit`), `subscribe`, `@for`/`*ngFor`, `@if`/`*ngIf`, eventos `(click)`.

**O que fazer:**
1. `ng generate component livros/livro-lista --module livros`
2. No `livros-routing.module.ts`, rota `''` → `LivroListaComponent` (vira `/livros`).
3. No componente:
   - Injete o `LivroService`.
   - Em `ngOnInit`, chame um método `carregarLivros()` que faz `listar()` e guarda o resultado em uma propriedade (`livros: Livro[] = []`).
4. No template:
   - Título da página + botão "Novo livro" (`routerLink="/livros/novo"`).
   - `<table class="table table-striped table-hover">` com colunas: Título, Autor, Ano, Gênero, Ações.
   - Uma linha por livro (`@for (livro of livros; track livro.id)`, a nova sintaxe do Angular 17+, ou `*ngFor`).
   - Coluna Ações: botão **Editar** (`[routerLink]="['/livros/editar', livro.id]"`) e botão **Excluir** (`(click)`).
   - Mensagem "Nenhum livro cadastrado" quando a lista estiver vazia (`@if` / `@empty`).
5. Exclusão:
   - Peça confirmação (`confirm('Deseja excluir...?')`, ou um modal do Bootstrap como melhoria).
   - Se confirmado, chame `excluir(id)` e, no `subscribe`, **recarregue a lista** (ou remova o item do array local).
6. Trate erros no `subscribe` (objeto `{ next, error }`), por exemplo exibindo um alerta se a API estiver desligada.

**Ponto de verificação:** `/livros` mostra os 2 livros em tabela estilizada; excluir remove da tela **e** do `db.json`; com a API desligada aparece uma mensagem de erro amigável.

**Erros comuns:** `NullInjectorError: HttpClient` (faltou `provideHttpClient()`); `routerLink` não funciona (o `LivrosModule` precisa importar `RouterModule`, que já vem pelo `LivrosRoutingModule`).

- [x] 6.1 LivroListaComponent criado e roteado em `/livros`
- [x] 6.2 Tabela Bootstrap exibindo os livros
- [x] 6.3 Mensagem para lista vazia
- [x] 6.4 Botão Editar levando à rota de edição
- [x] 6.5 Exclusão com confirmação, atualizando a lista
- [x] 6.6 Tratamento de erro da API

---

## 9. ETAPA 7: Formulário de cadastro (Create)

**Objetivo:** cadastrar livros com validações.

**Conceitos:** Reactive Forms (`FormGroup`, `FormControl`, `FormBuilder`), `Validators`, estados do controle (`touched`, `invalid`), `Router.navigate`.

**O que fazer:**
1. Importe `ReactiveFormsModule` no `LivrosModule` (e o `SharedModule`, se for usar componentes compartilhados nos templates de livros).
2. `ng generate component livros/livro-form --module livros`
3. Rota `'novo'` → `LivroFormComponent`.
4. Crie o `FormGroup` com os controles `titulo`, `autor`, `ano`, `genero`:
   - Todos com `Validators.required`.
   - `ano` também com `Validators.min(1901)`, porque "maior que 1900" significa 1900 **não** é válido.
   - (Opcional) Impeça anos no futuro com `Validators.max(anoAtual)`.
5. Template com classes do Bootstrap (`form-label`, `form-control`, `mb-3`):
   - `<input type="text">` para título, autor e gênero; `<input type="number">` para ano.
   - Vincule com `[formGroup]` no `<form>` e `formControlName` em cada input.
   - Use `(ngSubmit)` no form.
   - Mostre mensagens de erro **apenas depois que o campo for tocado** (`touched`), com `is-invalid` + `invalid-feedback` do Bootstrap. Mensagens diferentes para "obrigatório" e "ano deve ser maior que 1900".
   - Botões "Salvar" (`type="submit"`) e "Cancelar" (volta para `/livros`).
6. No submit:
   - Se o form for inválido: `markAllAsTouched()` e pare.
   - Se for válido: chame `criar()` e, no sucesso, navegue para `/livros` com o `Router`.
7. Garanta que `ano` seja enviado como **número**, não string (com `type="number"` e Reactive Forms ele já vem numérico; confira no `db.json`).

**Ponto de verificação:**
- Enviar vazio mostra todos os erros.
- Ano 1900 dá erro; ano 1901 é aceito.
- Ao salvar, volta para a lista com o novo livro, e o `db.json` contém o livro com **id UUID** e `ano` numérico.

**Pergunta para fixação:** por que validar no frontend não dispensa validação no backend em um sistema real?

- [x] 7.1 ReactiveFormsModule importado no LivrosModule
- [x] 7.2 LivroFormComponent criado e roteado em `/livros/novo`
- [x] 7.3 FormGroup com required em todos os campos e min(1901) no ano
- [x] 7.4 Mensagens de validação com estilo Bootstrap
- [x] 7.5 Cadastro salvando com UUID e redirecionando
- [x] 7.6 Botão Cancelar

---

## 10. ETAPA 8: Formulário de edição (Update)

**Objetivo:** reaproveitar o formulário para editar um livro existente.

**Conceitos:** `ActivatedRoute`, parâmetros de rota, `patchValue`, modo criação vs edição.

**O que fazer:**
1. Rota `'editar/:id'` → o **mesmo** `LivroFormComponent`.
2. No `ngOnInit`, leia o `id` da rota (`ActivatedRoute.snapshot.paramMap.get('id')`).
   - Se houver id: modo edição. Chame `buscarPorId(id)` e preencha o form com `patchValue`.
   - Se não houver: modo criação.
3. Guarde o modo em uma propriedade (ex.: `idEdicao`) e use-a para:
   - mudar o título da página ("Novo livro" / "Editar livro");
   - no submit, chamar `atualizar(id, dados)` em vez de `criar`.
4. No PUT, o JSON Server substitui o objeto inteiro: envie todos os campos, incluindo o `id`.
5. Trate o caso de id inexistente (erro 404): mostre uma mensagem ou redirecione para a lista.

**Ponto de verificação:** clicar em Editar abre o form preenchido; alterar e salvar atualiza a tabela e o `db.json` sem mudar o `id`; `/livros/editar/id-que-nao-existe` é tratado.

- [x] 8.1 Rota `editar/:id` configurada
- [x] 8.2 Leitura do id e preenchimento do form
- [x] 8.3 Título e ação do submit variam conforme o modo
- [x] 8.4 Atualização (PUT) funcionando
- [x] 8.5 Tratamento de id inexistente

---

## 11. ETAPA 9: Acabamento, revisão e entrega

**O que fazer:**
1. Revise o visual: espaçamentos, responsividade (teste a navbar em tela pequena), botões com cores coerentes (`btn-warning`/`btn-outline-primary` para editar, `btn-danger` para excluir).
2. Feedback ao usuário: mensagem de sucesso após salvar/excluir (o componente de alerta do Shared ajuda aqui).
3. Limpeza: remova `console.log`, imports não usados e código comentado.
4. Rode `ng build` e verifique que compila sem erros.
5. Escreva um `README.md` com: descrição, tecnologias, como instalar (`npm install`), como rodar (`npm run api` + `ng serve`) e as funcionalidades.
6. (Opcional) Use o pacote `concurrently` para subir API e Angular com um só comando.
7. Percorra o **checklist de requisitos do PDF** abaixo.

### Checklist final de requisitos (conferência com o PDF)
- [ ] 9.1 Angular 18 + Bootstrap
- [ ] 9.2 JSON Server rodando com recurso `livros` e o `db.json` inicial
- [ ] 9.3 Campos id (UUID), titulo, autor, ano, genero
- [ ] 9.4 Criar: formulário de adição
- [ ] 9.5 Listar: tabela com todos os livros
- [ ] 9.6 Editar: formulário de atualização
- [ ] 9.7 Excluir: botão de remoção
- [ ] 9.8 Módulo principal (Livros) + Módulo compartilhado (Shared) com componentes e serviços
- [ ] 9.9 Rotas: inicial, listagem, adicionar, editar
- [ ] 9.10 Formulário com 3 campos texto + 1 numérico
- [ ] 9.11 Todos os campos obrigatórios; ano > 1900
- [ ] 9.12 Navbar com links de navegação
- [ ] 9.13 Tabela estilizada com Bootstrap
- [ ] 9.14 `ng build` sem erros
- [ ] 9.15 README escrito

### Extras (opcionais), faça depois do obrigatório

**E1. Busca por título**
- Campo de busca acima da tabela. Com JSON Server 0.17: `GET /livros?titulo_like=termo` (busca parcial, sem diferenciar maiúsculas).
- Adicione um método no serviço que recebe o termo. Para busca "ao digitar", estude `FormControl.valueChanges` com `debounceTime` e `switchMap` (RxJS).
- [ ] E1.1 Busca por título funcionando

**E2. Página de detalhes**
- Componente `livro-detalhe`, rota `':id'` (declarada **depois** de `novo` e `editar/:id`).
- Mostre os dados em um *card* do Bootstrap, com botões Voltar e Editar. Na tabela, torne o título um link para os detalhes.
- [ ] E2.1 Página de detalhes funcionando

**E3. Paginação**
- JSON Server 0.17: `GET /livros?_page=1&_limit=5`. O total vem no cabeçalho `X-Total-Count`.
- Para ler cabeçalhos, use `http.get(url, { observe: 'response' })` e `resposta.headers.get('X-Total-Count')`.
- Use o componente *Pagination* do Bootstrap; calcule o total de páginas e combine com a busca (se fizer E1).
- Cadastre livros suficientes para testar (mais de 5).
- [ ] E3.1 Paginação funcionando

---

## 12. Registro de progresso (atualizar ao fim de cada sessão)

**Estado atual:** Etapas 1 a 8 concluídas, incluindo o componente extra (4.8, `app-erro-campo`). CRUD completo. Próximo: Etapa 9 (acabamento, README e conferência com o PDF). O `ng build` já compila sem erros, com um aviso de tamanho do pacote inicial (600 kB, limite de 512 kB); repetir no final para marcar a 9.14.

**Decisões tomadas:**
- Ids iniciais: mantidos como "1" e "2", iguais aos do PDF, mas em texto (com aspas). Novos livros recebem UUID, então `id` será tipado como `string` (tarefa 4.2).
- Componente reutilizável extra (4.8): mensagem de erro de campo, a ser criado na Etapa 7, junto com o formulário.

**Pasta do projeto:** `~/Documentos/projetos/projeto-final-angular/biblioteca-digital` (Linux; antes em `C:\curso-angular\biblioteca-digital`, no Windows)

**Histórico de sessões:**

| Data | Etapas trabalhadas | Observações / dúvidas pendentes |
|---|---|---|
| 2026-12-25 | Guia criado | Nenhuma etapa iniciada |
| 2026-12-27 | Etapa 1 | Node 22.24.0, npm 10.9.9 e Angular CLI 18.2.21 instalados. Execução de scripts liberada no PowerShell (`RemoteSigned`, usuário atual) |
| 2026-12-28 | Etapas 2, 3 e 4 (parcial) | Projeto agora no Linux, com Node 22 via nvm (`nvm use 22`; o Node 26 não é compatível com o Angular 18). Bootstrap testado e funcionando |
| 2026-12-29 | Etapas 4 (4.5), 5, 6 e 7 (parcial) | Home, LivrosModule com lazy loading, rota coringa, listagem, exclusão e erros da API testados no navegador. O link Editar volta para a Home até a rota da Etapa 8 existir. Se uma mudança não aparecer no navegador e o código compilar, reiniciar o `npm start`. Projeto de volta ao Windows, em `Documents\cursos\projeto-final-angular`. `.node-version` fixa o Node 22 (fnm); conferir `node -v` ao abrir o terminal |
| 2026-12-31 | Etapa 7 (7.4 a 7.6) | Mensagens de validação com Bootstrap, cadastro com UUID e `ano` numérico, redirecionamento e Cancelar testados pelo aluno. Dependência `angular` (AngularJS), instalada por engano, removida. Projeto novamente no Linux |
| 2027-01-01 | Etapas 4 (4.8) e 8 | Componente `app-erro-campo` criado no SharedModule, com `@Input()` do tipo `AbstractControl`, e usado nos quatro campos. Rota de edição, preenchimento com `patchValue`, PUT e id inexistente testados pelo aluno |

---

## 13. Referências úteis
- Angular (v18): https://v18.angular.dev
- Reactive Forms: https://v18.angular.dev/guide/forms/reactive-forms
- Roteamento e lazy loading: https://v18.angular.dev/guide/routing
- Bootstrap 5 (Navbar, Tables, Forms, Validation, Pagination, Cards): https://getbootstrap.com/docs/5.3
- JSON Server 0.17 (README da versão): https://github.com/typicode/json-server/tree/v0.17.4
