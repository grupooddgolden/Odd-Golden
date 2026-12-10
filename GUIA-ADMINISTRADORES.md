# Guia dos administradores

Este guia mostra como publicar fotos e textos sem mexer em código, inclusive pelo celular.

## Antes de publicar qualquer foto

1. **Autorização.** Todo mundo que aparece na foto precisa concordar. Se alguém tem menos de 18 anos, um responsável legal também precisa concordar.
2. **Nada sensível.** Não publique foto que mostre endereço, placa de carro, nome da escola, uniforme com nome, documentos ou rotina.
3. **Sem localização escondida.** Fotos de celular guardam o local onde foram tiradas. Antes de enviar, tire isso. No iPhone: ao compartilhar a foto, toque em *Opções* e desligue *Localização*. No Android: abra a foto na galeria, toque em *Detalhes* e escolha *Remover localização* (o nome pode variar). Se não achar, mande um print da foto em vez do arquivo original.
4. **Tamanho.** Prefira fotos em JPG com até uns 1600 pixels de largura e menos de 1 MB. Fica mais rápido de abrir.

## Primeira vez: colocar o site no ar com o GitHub Pages

1. Crie uma conta em github.com e um repositório novo (por exemplo, `odd-golden`).
2. Envie todos os arquivos desta pasta para o repositório (botão *Add file* > *Upload files*).
3. No repositório, abra *Settings* > *Pages*.
4. Em *Build and deployment*, escolha *Deploy from a branch*, depois a branch `main` e a pasta `/ (root)`, e salve.
5. Espere cerca de um a dois minutos. O endereço aparece na mesma tela, no formato `https://SEU-USUARIO.github.io/odd-golden/`.

## Como publicar uma foto

Escolha **uma** das duas formas.

### Forma A: pelo Pages CMS (formulário, bom para o celular)

O Pages CMS é um serviço gratuito que mostra formulários e salva as mudanças direto no repositório. A configuração já está pronta no arquivo `.pages.yml`.

**Uma vez só:**

1. Abra https://app.pagescms.org e entre com a conta do GitHub.
2. Instale o aplicativo do Pages CMS na conta que tem o repositório (o próprio site orienta).
3. Abra o repositório `odd-golden`. Você verá as áreas *Galeria de fotos*, *Diário* e *Novidades*.

**Sempre que quiser publicar:**

1. Abra *Galeria de fotos*.
2. Toque para adicionar um item na lista.
3. Escolha a **Foto** (ela é enviada para a pasta `fotos/`), a **Data**, a **Legenda** (opcional) e a **Descrição da imagem** (obrigatória, descreve a foto para quem não enxerga).
4. Salve. Em um ou dois minutos a foto aparece no site.

Para **remover** uma foto: abra a mesma lista, apague o item e salve.

### Forma B: pelo site do GitHub no navegador do celular

1. Abra o repositório no github.com pelo navegador do celular.
2. Entre na pasta `fotos`, toque em *Add file* > *Upload files*, escolha a foto e confirme (*Commit changes*). Anote o nome do arquivo, por exemplo `fotos/festa-01.jpg`.
3. Abra `conteudo/galeria.json`, toque no lápis (*Edit*) e acrescente um bloco dentro da lista `fotos`, separado dos outros por vírgula:

```json
{
  "arquivo": "fotos/festa-01.jpg",
  "data": "2026-12-09",
  "legenda": "Texto opcional da legenda",
  "alt": "Descrição da imagem para quem não enxerga a foto"
}
```

4. Toque em *Commit changes*. Em um ou dois minutos a foto aparece no site.

Dicas:

- A **data** deve estar no formato `AAAA-MM-DD`. O site organiza as fotos por data, da mais nova para a mais antiga, e separa por mês.
- A **legenda** é opcional. Se não quiser legenda, apague a linha `"legenda"` ou deixe vazia.
- Para **remover** uma foto, apague o bloco dela no `galeria.json` e, se quiser, apague o arquivo na pasta `fotos`.
- Cuidado com as vírgulas: entre blocos tem vírgula, depois do último bloco não tem.

## Como publicar uma história no diário

Pelo Pages CMS, abra *Diário* e adicione um item. Pelo GitHub, edite `conteudo/diario.json` e acrescente:

```json
{
  "titulo": "Título da história",
  "data": "2026-12-09",
  "autor": "Nome de quem escreveu",
  "texto": "Texto da história."
}
```

Enquanto o diário estiver vazio, o site mostra o aviso "Em breve". Assim que a primeira história for publicada, o aviso some e as histórias aparecem da mais nova para a mais antiga. As novidades funcionam igual, em `conteudo/novidades.json`.

## Como editar os textos fixos

Textos do Início, nomes do grupo, playlist e artes ficam em `index.html`. No GitHub, abra o arquivo, toque no lápis, mude o texto entre as marcas `>` e `<` e confirme. Não apague as marcas, porque elas fazem o site funcionar.

## Como as atualizações chegam ao site

Todo salvamento (*Commit changes*, ou *Salvar* no Pages CMS) é uma atualização no GitHub. O GitHub Pages publica sozinho em alguns minutos. Se não mudou, atualize a página do site e espere mais um pouco. Na aba *Actions* do repositório dá para ver se a publicação terminou.

## Preencher a página de privacidade

Abra `privacidade.html` e o e-mail de contato (grupooddgolden@gmail.com) já está preenchido. Procure os campos **PENDENTE**: nomes dos responsáveis, responsável legal pelos menores e nome da hospedagem. Troque cada um pelo dado real. Não coloque telefone nem endereço de casa de integrantes.

## Cuidados de segurança

- Nunca coloque senhas, chaves ou tokens nos arquivos. O site não precisa de nenhum.
- Ative a verificação em duas etapas na conta do GitHub.
- Dê acesso de edição ao repositório só para quem realmente administra o site.
- Se alguém pedir a remoção de uma foto ou informação, remova primeiro e converse depois.

## Quiz

As perguntas e os resultados ficam em `js/quiz.js`, nas listas PERGUNTAS e TIPOS. Pode mudar os textos entre aspas. O quiz não guarda nada de quem joga.

## Mixtapes, Vídeos e Zine

Os três funcionam como o Diário: o texto fica em um arquivo da pasta `conteudo/` e o site monta as seções sozinho. Dá pra editar pelo Pages CMS (menus "Mixtapes", "Vídeos" e "Zine") ou direto no arquivo.

- **Mixtapes** (`conteudo/musica.json`): cada mixtape tem nome, mês (como `2026-12`) e uma lista de faixas com nome, artista, quem escolheu e, se quiserem, um link `https://`. Enquanto não houver nenhuma, o site mostra a fita em branco.
- **Vídeos** (`conteudo/videos.json`): cada vídeo tem título, data, link `https://` e descrição. O vídeo **não** fica dentro do site: ele abre no YouTube ou onde estiver publicado. Só publique com a autorização de todo mundo que aparece, e dos responsáveis se for menor de 18.
- **Zine / Dicionário Odd** (`conteudo/zine.json`): uma lista de verbetes com palavra, tipo (verbo, gíria...) e significado. Não escreva nada que exponha alguém, como nome de escola ou dado pessoal.

Links que não começam com `https://` são ignorados pelo site, por segurança.

## Visual de blog 2010 (barra lateral, etiquetas e arquivo)

- **Barra lateral:** Status, Humor do dia, Ouvindo agora e Blogs amigos ficam em `conteudo/lateral.json` (ou no menu "Barra lateral" do Pages CMS). Se "ouvindo" ou "amigos" ficarem vazios, a caixinha some. O contador de dias e o arquivo por mês se atualizam sozinhos.
- **Etiquetas:** em cada história do Diário (`conteudo/diario.json`), adicione `"etiquetas": ["resenha", "rolê"]`. Quem clicar numa etiqueta ou num mês do arquivo vê só aqueles posts.
- **Se não gostar e quiser voltar ao visual anterior:** no `index.html`, apague a linha `<link rel="stylesheet" href="css/blog2010.css">`. O visual retrô some e o site volta como era, mas a barra lateral continua. Para tirar a barra também, peça pra eu desfazer, ou use o arquivo `odd-golden-ANTES-do-blog-2010.zip` que ficou guardado.

