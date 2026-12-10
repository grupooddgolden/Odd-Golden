# Odd Golden

Site do coletivo Odd Golden. Slogan: **Stay odd**.
É um site estático (só HTML, CSS e JavaScript), feito para rodar no **GitHub Pages**. Não precisa de servidor, banco de dados nem senha guardada no código.

## Como o projeto está organizado

```
odd-golden/
├── index.html               Página principal (entrada em 3D + site)
├── privacidade.html         Privacidade e Avisos
├── termos.html              Termos de uso
├── css/
│   └── estilo.css           Cores, fontes e layout (as cores estão no topo, em :root)
├── js/
│   ├── site.js              Estrela 3D, entrada, transição e menu
│   ├── som.js               Efeitos sonoros e botão de som
│   └── conteudo.js          Monta Diário, Galeria e Novidades a partir dos .json
├── conteudo/
│   ├── galeria.json         Lista das fotos (arquivo, data, legenda, descrição)
│   ├── diario.json          Histórias do diário
│   └── novidades.json       Novidades do coletivo
├── fotos/                   Coloque aqui as fotos publicadas
├── imagens/
│   └── logo.png             A estrela (símbolo do coletivo)
├── .pages.yml               Configuração do Pages CMS (edição pelo celular)
├── .nojekyll                Diz ao GitHub Pages para publicar os arquivos como estão
├── LEIA-ME.md               Este arquivo
└── GUIA-ADMINISTRADORES.md  Passo a passo para publicar fotos e textos
```

## Onde mudar cada coisa

| Quero mudar | Onde |
| --- | --- |
| Fotos da galeria | pasta `fotos/` + arquivo `conteudo/galeria.json` |
| Histórias do diário | `conteudo/diario.json` |
| Novidades | `conteudo/novidades.json` |
| Texto do Início, nomes do grupo, playlist, artes | `index.html` (cada seção tem um comentário com o nome dela) |
| Privacidade, contato e avisos | `privacidade.html` (procure os campos marcados como PENDENTE) |
| Termos de uso | `termos.html` |
| Cores | `css/estilo.css`, bloco `:root` no começo do arquivo |
| Volume e tipo dos sons | `js/som.js` |

O passo a passo para publicar fotos, inclusive pelo celular, está em **GUIA-ADMINISTRADORES.md**.

## Funcionalidades

- Tela de entrada com a estrela em 3D que gira ao arrastar (dedo ou mouse).
- Sons opcionais: botão fixo no canto da tela, começa **desligado**, nunca toca sozinho.
- Respeita a preferência de movimento reduzido do aparelho.
- Navegação por teclado, textos alternativos nas imagens e links para pular direto ao conteúdo.
- Música com mixtapes, Vídeos (só links) e Zine com o Dicionário Odd, todos lidos de arquivos em `conteudo/`.
- Um jogo secreto. Quem descobrir como abrir vai saber.
- Quiz "Qual tipo de Odd você é?" (roda só no navegador, não guarda nada).
- Caixinha de recados: a mensagem vai por e-mail para o grupo (serviço FormSubmit) e **não** aparece no site. Veja o GUIA-ADMINISTRADORES.md.
- Nenhum cookie nem ferramenta de análise.

## Informações que ainda precisam ser preenchidas pelos responsáveis

O e-mail de contato já está preenchido (grupooddgolden@gmail.com). Estes campos ainda estão marcados como **PENDENTE** em `privacidade.html`:

1. Nomes dos responsáveis pelo site.
2. Responsável legal pelos integrantes menores de idade.
3. Nome da hospedagem usada (por exemplo, GitHub Pages).

Também é preciso:

- Escrever a primeira história do Diário. Por enquanto ele mostra "Em breve" (o arquivo `conteudo/diario.json` está vazio).
- Conferir as apresentações do grupo e a playlist.
- Ter a autorização de cada integrante, e de um responsável legal no caso de menores de 18 anos, antes de publicar qualquer foto.

## Aviso

Os textos de privacidade e de termos de uso são um ponto de partida simples e não substituem a orientação de um profissional do direito.
