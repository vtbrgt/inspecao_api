# Sobre o projeto

Esse projeto foi desenvolvido como parte do desafio técnico proposto para vaga de desenvolvedor na empresa Ammarhes - Ximed. O desafio consistia na construção de uma aplicação mobile para realizar inspeções técnicas relacionadas a segurança do trabalho, sendo possível no fim da inspeção a geração de um relatório. 
Essa API cria os endpoints para realizar as operações de leitura, escrita, edição e exclusão realizadas na aplicação mobile conectando ao banco SQLite local do aparelho.

## Deploy

O deploy da API foi feito no Render e pode ser consumido na seguinte [URL](https://inspecao-api-anlw.onrender.com).

## Como executar

1. Instale as dependências

   ```bash
   npm install
   ```

2. Inicie o servidor

   ```bash
   npm run start:dev
   ```

## Endpoints

### Inspeções

| Método | Rota                        | Descrição                                              |
|--------|-----------------------------|----------------------------------------------------------|
| POST   | `/inspections`               | Cria uma inspeção (cabeçalho)                            |
| GET    | `/inspections`               | Lista todas as inspeções (mais recentes primeiro)        |
| GET    | `/inspections/:id`           | Busca uma inspeção com seus itens                        |
| PATCH  | `/inspections/:id/finalize`  | Finaliza a inspeção (trava edição de itens)               |
| DELETE | `/inspections/:id`           | Exclui a inspeção, seus itens e as imagens no disco       |

`POST /inspections`:
```json
{
  "empresa": "Bens Sorveteria",
  "identificacaoLocal": "Loja 2",
  "unidade": "Unidade Bangu"
}
```
Os três campos são obrigatórios (`400` com mensagem por campo se faltar).

### Itens da inspeção

| Método | Rota                                   | Descrição                          |
|--------|-----------------------------------------|-------------------------------------|
| POST   | `/inspections/:id/items`                | Adiciona um item à inspeção          |
| GET    | `/inspections/:id/items/:itemId`        | Busca um item específico             |
| PATCH  | `/inspections/:id/items/:itemId`        | Atualiza um item (campos parciais)   |
| DELETE | `/inspections/:id/items/:itemId`        | Remove um item (e suas imagens)      |

`POST /inspections/:id/items`:
```json
{
  "local": "Banheiro",
  "subLocal": "Pia",
  "risco": "Físico",
  "situacao": "nao_conforme",
  "observacao": "Pia com rachadura (opcional)",
  "imagens": ["https://res.cloudinary.com/<cloud>/image/upload/v.../inspecoes/abc123.jpg", ...]
}
```
`situacao` aceita apenas `conforme`, `nao_conforme` ou `nao_se_aplica`.
`imagens` é obrigatório com pelo menos 1 URL — vêm do endpoint de upload
abaixo (upload e criação do item são passos separados de propósito, assim o
app pode subir a foto assim que o usuário tira/escolhe, sem esperar o
formulário inteiro).

Criar/editar/excluir itens numa inspeção já **finalizada** retorna `409
Conflict`.

### Upload de imagens

| Método | Rota        | Descrição                                                    |
|--------|-------------|-----------------------------------------------------------------|
| POST   | `/uploads`  | Recebe 1+ imagens (`multipart/form-data`, campo `files`)        |

O arquivo fica em memória e é enviado direto pro Cloudinary via stream. Resposta:
```json
{ "urls": ["https://res.cloudinary.com/<cloud>/image/upload/v.../inspecoes/abc123.jpg"] }
```
Aceita `image/jpeg`, `image/png`, `image/webp`, `image/heic`, `image/heif`; até 10MB por
arquivo, até 10 arquivos por requisição.

### Erros

Todo erro (validação, 404, 409, ou qualquer exceção não tratada) sai no
mesmo formato, via um `ExceptionFilter` global:
```json
{
  "statusCode": 400,
  "error": "BadRequestException",
  "message": "Empresa é obrigatória.",
  "path": "/inspections",
  "timestamp": "2026-08-14T04:55:15.873Z"
}
```
