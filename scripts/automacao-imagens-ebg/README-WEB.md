# EBG — imagens por resultados de pesquisa na web

Esta versão troca bancos de imagens genéricos por resultados de **pesquisa de imagens na web**. Ela foi desenhada para catálogos com produtos comerciais específicos, como perfumes Afnan, Lattafa, Armaf e Carolina Herrera.

## Segurança do fluxo

- não exige cartão nem chave de API;
- pesquisa via biblioteca `ddgs`;
- usa uma busca por vez e atraso entre consultas;
- mantém cache por 24 horas;
- exige que marca e termos do modelo apareçam no resultado;
- rebaixa Pinterest/redes sociais e rejeita bancos genéricos como Pixabay;
- **nunca aprova automaticamente**;
- baixa apenas as URLs selecionadas por você na revisão.

> Importante: `ddgs` é uma integração não oficial com mecanismos públicos. Pode sofrer limitação, CAPTCHA ou mudança sem aviso. Faça lotes pequenos. As imagens encontradas continuam sujeitas a direitos autorais e condições da página de origem; use somente conteúdo para o qual você tenha autorização.

## 1. Substituir o pacote

Extraia esta pasta em:

```text
scripts\automacao-imagens-ebg-web\
```

Arquivos esperados:

```text
baixar_imagens_catalogo.py
requirements.txt
README-WEB.md
```

## 2. Instalar dependências

Na raiz do projeto, com o ambiente virtual ativo:

```powershell
python -m pip install -r scripts\automacao-imagens-ebg-web\requirements.txt
```

Confirme:

```powershell
python scripts\automacao-imagens-ebg-web\baixar_imagens_catalogo.py --version
```

Resultado esperado:

```text
2.0.0-web-ebg
```

## 3. Validar o parser sem fazer pesquisas

```powershell
python scripts\automacao-imagens-ebg-web\baixar_imagens_catalogo.py scan `
  --products-js public\js\produtos.js `
  --work-dir .catalogo-imagens-web `
  --provider none
```

Confira as contagens mostradas pelo seu catálogo real antes de continuar.

## 4. Testar apenas 10 grupos na web

```powershell
python scripts\automacao-imagens-ebg-web\baixar_imagens_catalogo.py scan `
  --products-js public\js\produtos.js `
  --work-dir .catalogo-imagens-web `
  --provider web `
  --limit 10 `
  --workers 1 `
  --delay 2
```

Abra a revisão:

```powershell
Start-Process .catalogo-imagens-web\revisao.html
```

A página mostra:

- imagem candidata;
- título do resultado;
- página de origem;
- pontuação lexical;
- indicação “filtro OK” ou “revisar”;
- links de busca manual no Google Imagens, Bing Imagens e DuckDuckGo;
- campo para colar uma URL manual.

**A indicação “filtro OK” não significa aprovação.** Confirme visualmente frasco, caixa, concentração e versão.

## 5. Processar em lotes

Se os primeiros 10 forem bons, use lotes de 20:

```powershell
python scripts\automacao-imagens-ebg-web\baixar_imagens_catalogo.py scan `
  --products-js public\js\produtos.js `
  --work-dir .catalogo-imagens-web `
  --provider web `
  --offset 10 `
  --limit 20 `
  --workers 1 `
  --delay 2
```

Próximo lote: `--offset 30 --limit 20`, depois `--offset 50 --limit 20` etc. O cache evita repetir buscas já realizadas.

Se ocorrer bloqueio/erro, aguarde e rode o mesmo lote novamente. Não use `--refresh`, pois ele ignora o cache.

## 6. Aprovar

Na página `revisao.html`:

1. abra a página de origem;
2. confirme que a foto corresponde exatamente ao perfume;
3. selecione a candidata correta, ou cole uma URL direta autorizada;
4. clique em **Exportar revisao-aprovada.csv**.

## 7. Baixar e converter

Mova o CSV exportado para a raiz do projeto ou informe seu caminho:

```powershell
python scripts\automacao-imagens-ebg-web\baixar_imagens_catalogo.py download `
  --review-csv .\revisao-aprovada.csv `
  --work-dir .catalogo-imagens-web `
  --project-root . `
  --size 800 `
  --background white
```

O comando:

- baixa somente aprovadas;
- valida se a URL retorna uma imagem;
- rejeita imagens menores que 150×150;
- preserva a proporção;
- centraliza em 800×800;
- converte para WebP;
- salva em `public\img\importados\` ou `public\img\arabes\`;
- gera `.catalogo-imagens-web\image-map.json`;
- gera `public\img\CREDITOS-IMAGENS.csv` com URLs e páginas de origem.

## 8. Gerar catálogo atualizado sem substituir o original

```powershell
python scripts\automacao-imagens-ebg-web\baixar_imagens_catalogo.py apply `
  --products-js public\js\produtos.js `
  --work-dir .catalogo-imagens-web `
  --output public\js\produtos-com-imagens.js
```

O script insere `FOTOS_PRODUTOS` e `obterFotoProduto(marca, nome)`. Quando encontra exatamente o padrão `imagem: criarPlaceholder(marca, nome)`, conecta o mapa automaticamente. Se o factory usar outra estrutura, o terminal mostra um aviso e mantém o catálogo intacto além da inclusão do mapa.

Somente depois de validar o site, use alteração direta:

```powershell
python scripts\automacao-imagens-ebg-web\baixar_imagens_catalogo.py apply `
  --products-js public\js\produtos.js `
  --work-dir .catalogo-imagens-web `
  --in-place
```

Nesse modo é criado `public\js\produtos.js.bak`.

## Recomendações de qualidade

Rejeite resultados quando houver diferença de:

- EDP, EDT, Parfum ou Extrait;
- feminino, masculino ou unissex;
- Intense, Elixir, Absolu, Qahwa, Bourbon etc.;
- frasco/embalagem antiga versus nova;
- kit versus unidade;
- tester versus produto de venda;
- cor, flankers e edições especiais.

O mecanismo de busca encontra candidatos; a decisão final continua humana.
