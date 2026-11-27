
"use strict";
import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { randomUUID } from "node:crypto";
/* =========================================================
   EBG IMPORTS
   Servidor Node.js para Hostinger
   Rotas disponíveis:
   GET  /api/health
   GET  /api/precos
   GET  /api/checkout
   POST /api/checkout
   Variáveis obrigatórias:
   MP_ACCESS_TOKEN
   Variáveis recomendadas:
   SITE_URL=https://ebgperfumes.com.br
   Variável opcional:
   PORT=3000
========================================================= */
const app = express();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PUBLIC_DIR = path.join(__dirname, "public");
const PORT = Number(process.env.PORT) || 3000;
const MERCADO_PAGO_ORDERS_URL =
  "https://api.mercadopago.com/v1/orders";
const LIMITE_TIPOS_DE_PRODUTO = 21;
const LIMITE_POR_PRODUTO = 10;
const LIMITE_TOTAL_DE_UNIDADES = 30;
const TIMEOUT_MERCADO_PAGO_MS = 15_000;
/* =========================================================
   CATÁLOGO OFICIAL DO BACKEND
   O preço sempre é obtido no servidor.
   O navegador envia apenas:
   {
     "k": "Marca|Produto",
     "q": 1
   }
========================================================= */
const CATALOGO = Object.freeze({
  "ANIMALE|ANIMALE ANIMALE EDT MASC — 200 ml": Object.freeze({
    nome: "ANIMALE ANIMALE EDT MASC — 200 ml",
    marca: "ANIMALE",
    preco: 395
  }),
  "ANIMALE|ANIMALE SEDUCTION EDP FEM — 100 ml": Object.freeze({
    nome: "ANIMALE SEDUCTION EDP FEM — 100 ml",
    marca: "ANIMALE",
    preco: 375
  }),
  "AZZARO|AZZARO CHROME EDT MASC — 100 ml": Object.freeze({
    nome: "AZZARO CHROME EDT MASC — 100 ml",
    marca: "AZZARO",
    preco: 569
  }),
  "AZZARO|AZZARO SPORT EDT MASC — 100 ml": Object.freeze({
    nome: "AZZARO SPORT EDT MASC — 100 ml",
    marca: "AZZARO",
    preco: 315
  }),
  "AZZARO|AZZARO THE MOST WANTED EDP MASC — 100 ml": Object.freeze({
    nome: "AZZARO THE MOST WANTED EDP MASC — 100 ml",
    marca: "AZZARO",
    preco: 569
  }),
  "AZZARO|AZZARO THE MOST WANTED PARFUM MASC — 100 ml": Object.freeze({
    nome: "AZZARO THE MOST WANTED PARFUM MASC — 100 ml",
    marca: "AZZARO",
    preco: 598
  }),
  "BANDERAS|BLUE SEDUCTION EDT FEM — 50 ml": Object.freeze({
    nome: "BLUE SEDUCTION EDT FEM — 50 ml",
    marca: "BANDERAS",
    preco: 224
  }),
  "BANDERAS|BLUE SEDUCTION EDT FEM — 80 ml": Object.freeze({
    nome: "BLUE SEDUCTION EDT FEM — 80 ml",
    marca: "BANDERAS",
    preco: 248
  }),
  "BANDERAS|HER GOLDEN SECRET EDT FEM — 80 ml": Object.freeze({
    nome: "HER GOLDEN SECRET EDT FEM — 80 ml",
    marca: "BANDERAS",
    preco: 250
  }),
  "BANDERAS|HER SECRET FLAME EDT FEM — 80 ml": Object.freeze({
    nome: "HER SECRET FLAME EDT FEM — 80 ml",
    marca: "BANDERAS",
    preco: 209
  }),
  "BANDERAS|HER SECRET TEMPTATION EDT FEM — 80 ml": Object.freeze({
    nome: "HER SECRET TEMPTATION EDT FEM — 80 ml",
    marca: "BANDERAS",
    preco: 250
  }),
  "BANDERAS|ICON EDP MASC — 200 ml": Object.freeze({
    nome: "ICON EDP MASC — 200 ml",
    marca: "BANDERAS",
    preco: 319
  }),
  "BANDERAS|ICON SUPREME EDP FEM — 100 ml": Object.freeze({
    nome: "ICON SUPREME EDP FEM — 100 ml",
    marca: "BANDERAS",
    preco: 275
  }),
  "BANDERAS|ICON SUPREME EDP MASC — 100 ml": Object.freeze({
    nome: "ICON SUPREME EDP MASC — 100 ml",
    marca: "BANDERAS",
    preco: 275
  }),
  "BANDERAS|COFFRET ICON SPLENDIDA FEM 100ML + DEO 150ML — 100 ml": Object.freeze({
    nome: "COFFRET ICON SPLENDIDA FEM 100ML + DEO 150ML — 100 ml",
    marca: "BANDERAS",
    preco: 275
  }),
  "BANDERAS|KING OF SEDUCTION ABSOLUTE EDT MASC — 200 ml": Object.freeze({
    nome: "KING OF SEDUCTION ABSOLUTE EDT MASC — 200 ml",
    marca: "BANDERAS",
    preco: 275
  }),
  "BANDERAS|KING OF SEDUCTION SUMMERLAND EDT MASC — 100 ml": Object.freeze({
    nome: "KING OF SEDUCTION SUMMERLAND EDT MASC — 100 ml",
    marca: "BANDERAS",
    preco: 215
  }),
  "BANDERAS|QUEEN SUMMERLAND EDT FEM — 80 ml": Object.freeze({
    nome: "QUEEN SUMMERLAND EDT FEM — 80 ml",
    marca: "BANDERAS",
    preco: 215
  }),
  "BANDERAS|SEDUCTION X EDP MASC — 100 ml": Object.freeze({
    nome: "SEDUCTION X EDP MASC — 100 ml",
    marca: "BANDERAS",
    preco: 255
  }),
  "BANDERAS|THE ICON ATTITUDE EDP MASC — 100 ml": Object.freeze({
    nome: "THE ICON ATTITUDE EDP MASC — 100 ml",
    marca: "BANDERAS",
    preco: 229
  }),
  "BANDERAS|THE ICON EDP MASC — 50 ml": Object.freeze({
    nome: "THE ICON EDP MASC — 50 ml",
    marca: "BANDERAS",
    preco: 225
  }),
  "BANDERAS|THE ICON EDT MASC — 200 ml": Object.freeze({
    nome: "THE ICON EDT MASC — 200 ml",
    marca: "BANDERAS",
    preco: 289
  }),
  "BANDERAS|THE ICON SPLENDID EDP FEM — 50 ml": Object.freeze({
    nome: "THE ICON SPLENDID EDP FEM — 50 ml",
    marca: "BANDERAS",
    preco: 225
  }),
  "BENETTON|AIM HIGH EDT MASC — 100 ml": Object.freeze({
    nome: "AIM HIGH EDT MASC — 100 ml",
    marca: "BENETTON",
    preco: 238
  }),
  "BENETTON|AIM HIGH EDT MASC — 200 ml": Object.freeze({
    nome: "AIM HIGH EDT MASC — 200 ml",
    marca: "BENETTON",
    preco: 269
  }),
  "BENETTON|SISTERLAND BLUE NEROLI EDT FEM — 80 ml": Object.freeze({
    nome: "SISTERLAND BLUE NEROLI EDT FEM — 80 ml",
    marca: "BENETTON",
    preco: 215
  }),
  "BVLGARI|MAN IN BLACK EDP MASC — 100 ml": Object.freeze({
    nome: "MAN IN BLACK EDP MASC — 100 ml",
    marca: "BVLGARI",
    preco: 608
  }),
  "BVLGARI|MAN IN BLACK EDP MASC — 150 ml": Object.freeze({
    nome: "MAN IN BLACK EDP MASC — 150 ml",
    marca: "BVLGARI",
    preco: 739
  }),
  "BVLGARI|OMNIA CRYSTALLINE EDP FEM — 100 ml": Object.freeze({
    nome: "OMNIA CRYSTALLINE EDP FEM — 100 ml",
    marca: "BVLGARI",
    preco: 685
  }),
  "BVLGARI|POUR HOMME EDT MASC — 100 ml": Object.freeze({
    nome: "POUR HOMME EDT MASC — 100 ml",
    marca: "BVLGARI",
    preco: 539
  }),
  "CACHAREL|AMOR AMOR EDT FEM — 50 ml": Object.freeze({
    nome: "AMOR AMOR EDT FEM — 50 ml",
    marca: "CACHAREL",
    preco: 320
  }),
  "CACHAREL|AMOR AMOR EDT FEM — 100 ml": Object.freeze({
    nome: "AMOR AMOR EDT FEM — 100 ml",
    marca: "CACHAREL",
    preco: 479
  }),
  "CALVIN KLEIN|CK EVERYONE EDT UNISSEX — 200 ml": Object.freeze({
    nome: "CK EVERYONE EDT UNISSEX — 200 ml",
    marca: "CALVIN KLEIN",
    preco: 379
  }),
  "CALVIN KLEIN|COFFRET ETERNITY EDP FEM 50ML + LOÇÃO 100ML + SHOWER GEL 100ML — 50 ml": Object.freeze({
    nome: "COFFRET ETERNITY EDP FEM 50ML + LOÇÃO 100ML + SHOWER GEL 100ML — 50 ml",
    marca: "CALVIN KLEIN",
    preco: 389
  }),
  "CAROLINA HERRERA|212 NYC EDT MASC — 100 ml": Object.freeze({
    nome: "212 NYC EDT MASC — 100 ml",
    marca: "CAROLINA HERRERA",
    preco: 495
  }),
  "CAROLINA HERRERA|212 NYC EDT MASC — 200 ml": Object.freeze({
    nome: "212 NYC EDT MASC — 200 ml",
    marca: "CAROLINA HERRERA",
    preco: 619
  }),
  "CAROLINA HERRERA|212 NYC MASC BODY SPRAY — 250 ml": Object.freeze({
    nome: "212 NYC MASC BODY SPRAY — 250 ml",
    marca: "CAROLINA HERRERA",
    preco: 252
  }),
  "CAROLINA HERRERA|212 VIP BLACK CAB EDP MASC — 100 ml": Object.freeze({
    nome: "212 VIP BLACK CAB EDP MASC — 100 ml",
    marca: "CAROLINA HERRERA",
    preco: 545
  }),
  "CAROLINA HERRERA|212 VIP ROSE CAB EDP FEM — 80 ml": Object.freeze({
    nome: "212 VIP ROSE CAB EDP FEM — 80 ml",
    marca: "CAROLINA HERRERA",
    preco: 600
  }),
  "CAROLINA HERRERA|212 VIP ROSE EDP FEM — 80 ml": Object.freeze({
    nome: "212 VIP ROSE EDP FEM — 80 ml",
    marca: "CAROLINA HERRERA",
    preco: 590
  }),
  "CAROLINA HERRERA|BAD BOY COBALT ABSOLUTE EDP MASC — 100 ml": Object.freeze({
    nome: "BAD BOY COBALT ABSOLUTE EDP MASC — 100 ml",
    marca: "CAROLINA HERRERA",
    preco: 670
  }),
  "CAROLINA HERRERA|BAD BOY COBALT ELIXIR EDP MASC — 50 ml": Object.freeze({
    nome: "BAD BOY COBALT ELIXIR EDP MASC — 50 ml",
    marca: "CAROLINA HERRERA",
    preco: 490
  }),
  "CAROLINA HERRERA|BAD BOY EDT MASC — 100 ml": Object.freeze({
    nome: "BAD BOY EDT MASC — 100 ml",
    marca: "CAROLINA HERRERA",
    preco: 558
  }),
  "CAROLINA HERRERA|CH EDT FEM — 100 ml": Object.freeze({
    nome: "CH EDT FEM — 100 ml",
    marca: "CAROLINA HERRERA",
    preco: 629
  }),
  "CAROLINA HERRERA|CH EDT MASC (VALIDADE 2027) — 50 ml": Object.freeze({
    nome: "CH EDT MASC (VALIDADE 2027) — 50 ml",
    marca: "CAROLINA HERRERA",
    preco: 435
  }),
  "CAROLINA HERRERA|CH EDT MASC — 200 ml": Object.freeze({
    nome: "CH EDT MASC — 200 ml",
    marca: "CAROLINA HERRERA",
    preco: 699
  }),
  "CAROLINA HERRERA|CH WILD LOVE EDP — 100 ml": Object.freeze({
    nome: "CH WILD LOVE EDP — 100 ml",
    marca: "CAROLINA HERRERA",
    preco: 517
  }),
  "CAROLINA HERRERA|COFFRET GOOD GIRL EDP FEM 80ML + LOÇÃO — 80 ml": Object.freeze({
    nome: "COFFRET GOOD GIRL EDP FEM 80ML + LOÇÃO — 80 ml",
    marca: "CAROLINA HERRERA",
    preco: 714
  }),
  "CAROLINA HERRERA|GOOD GIRL BLUSH EDP FEM — 80 ml": Object.freeze({
    nome: "GOOD GIRL BLUSH EDP FEM — 80 ml",
    marca: "CAROLINA HERRERA",
    preco: 658
  }),
  "CAROLINA HERRERA|GOOD GIRL EDP FEM — 80 ml": Object.freeze({
    nome: "GOOD GIRL EDP FEM — 80 ml",
    marca: "CAROLINA HERRERA",
    preco: 615
  }),
  "CAROLINA HERRERA|GOOD GIRL JASMINE EDP FEM — 30 ml": Object.freeze({
    nome: "GOOD GIRL JASMINE EDP FEM — 30 ml",
    marca: "CAROLINA HERRERA",
    preco: 459
  }),
  "CAROLINA HERRERA|GOOD GIRL JASMINE EDP FEM — 50 ml": Object.freeze({
    nome: "GOOD GIRL JASMINE EDP FEM — 50 ml",
    marca: "CAROLINA HERRERA",
    preco: 599
  }),
  "CAROLINA HERRERA|GOOD GIRL JASMINE EDP FEM — 80 ml": Object.freeze({
    nome: "GOOD GIRL JASMINE EDP FEM — 80 ml",
    marca: "CAROLINA HERRERA",
    preco: 729
  }),
  "CAROLINA HERRERA|GOOD GIRL VERY ELIXIR EDP FEM — 80 ml": Object.freeze({
    nome: "GOOD GIRL VERY ELIXIR EDP FEM — 80 ml",
    marca: "CAROLINA HERRERA",
    preco: 710
  }),
  "CHLOÉ|CHLOÉ LUMINEUSE EDP FEM — 50 ml": Object.freeze({
    nome: "CHLOÉ LUMINEUSE EDP FEM — 50 ml",
    marca: "CHLOÉ",
    preco: 519
  }),
  "DOLCE & GABBANA|DEVOTION INTENSE EDP FEM — 30 ml": Object.freeze({
    nome: "DEVOTION INTENSE EDP FEM — 30 ml",
    marca: "DOLCE & GABBANA",
    preco: 457
  }),
  "DOLCE & GABBANA|DEVOTION INTENSE EDP FEM — 50 ml": Object.freeze({
    nome: "DEVOTION INTENSE EDP FEM — 50 ml",
    marca: "DOLCE & GABBANA",
    preco: 619
  }),
  "DOLCE & GABBANA|LIGHT BLUE EDP FEM — 100 ml": Object.freeze({
    nome: "LIGHT BLUE EDP FEM — 100 ml",
    marca: "DOLCE & GABBANA",
    preco: 609
  }),
  "DOLCE & GABBANA|MY DEVOTION EDP FEM — 50 ml": Object.freeze({
    nome: "MY DEVOTION EDP FEM — 50 ml",
    marca: "DOLCE & GABBANA",
    preco: 515
  }),
  "DOLCE & GABBANA|MY DEVOTION EDP FEM — 100 ml": Object.freeze({
    nome: "MY DEVOTION EDP FEM — 100 ml",
    marca: "DOLCE & GABBANA",
    preco: 689
  }),
  "DOLCE & GABBANA|THE ONE EDP FEM — 50 ml": Object.freeze({
    nome: "THE ONE EDP FEM — 50 ml",
    marca: "DOLCE & GABBANA",
    preco: 549
  }),
  "DOLCE & GABBANA|THE ONE EDP MASC — 100 ml": Object.freeze({
    nome: "THE ONE EDP MASC — 100 ml",
    marca: "DOLCE & GABBANA",
    preco: 595
  }),
  "GABRIELA SABATINI|GABRIELA SABATINI EDT FEM — 30 ml": Object.freeze({
    nome: "GABRIELA SABATINI EDT FEM — 30 ml",
    marca: "GABRIELA SABATINI",
    preco: 169
  }),
  "GABRIELA SABATINI|GABRIELA SABATINI EDT FEM — 60 ml": Object.freeze({
    nome: "GABRIELA SABATINI EDT FEM — 60 ml",
    marca: "GABRIELA SABATINI",
    preco: 197
  }),
  "GABRIELA SABATINI|GABRIELA SABATINI MISS EDT FEM — 30 ml": Object.freeze({
    nome: "GABRIELA SABATINI MISS EDT FEM — 30 ml",
    marca: "GABRIELA SABATINI",
    preco: 179
  }),
  "GABRIELA SABATINI|GABRIELA SABATINI MISS NIGHT EDT FEM — 30 ml": Object.freeze({
    nome: "GABRIELA SABATINI MISS NIGHT EDT FEM — 30 ml",
    marca: "GABRIELA SABATINI",
    preco: 179
  }),
  "GIORGIO ARMANI|ACQUA DI GIO PROFONDO PARFUM MASC (VALIDADE ATÉ 03/2027) — 100 ml": Object.freeze({
    nome: "ACQUA DI GIO PROFONDO PARFUM MASC (VALIDADE ATÉ 03/2027) — 100 ml",
    marca: "GIORGIO ARMANI",
    preco: 629
  }),
  "GIORGIO ARMANI|ACQUA DI GIO PROFONDO PARFUM MASC (VALIDADE ATÉ 06/2027) — 200 ml": Object.freeze({
    nome: "ACQUA DI GIO PROFONDO PARFUM MASC (VALIDADE ATÉ 06/2027) — 200 ml",
    marca: "GIORGIO ARMANI",
    preco: 857
  }),
  "GIORGIO ARMANI|ACQUA DI GIOIA INTENSE EDP FEM — 100 ml": Object.freeze({
    nome: "ACQUA DI GIOIA INTENSE EDP FEM — 100 ml",
    marca: "GIORGIO ARMANI",
    preco: 680
  }),
  "GIORGIO ARMANI|ACQUA DI GIOIA INTENSE EDP FEM — 50 ml": Object.freeze({
    nome: "ACQUA DI GIOIA INTENSE EDP FEM — 50 ml",
    marca: "GIORGIO ARMANI",
    preco: 527
  }),
  "GIORGIO ARMANI|ARMANI CODE EDP FEM — 30 ml": Object.freeze({
    nome: "ARMANI CODE EDP FEM — 30 ml",
    marca: "GIORGIO ARMANI",
    preco: 457
  }),
  "GIORGIO ARMANI|ARMANI CODE EDP FEM — 50 ml": Object.freeze({
    nome: "ARMANI CODE EDP FEM — 50 ml",
    marca: "GIORGIO ARMANI",
    preco: 607
  }),
  "GIORGIO ARMANI|ARMANI CODE EDP MASC (VALIDADE ATÉ 02/2027) — 125 ml": Object.freeze({
    nome: "ARMANI CODE EDP MASC (VALIDADE ATÉ 02/2027) — 125 ml",
    marca: "GIORGIO ARMANI",
    preco: 628
  }),
  "GIORGIO ARMANI|ARMANI CODE EDP MASC (VALIDADE ATÉ 02/2027) — 50 ml": Object.freeze({
    nome: "ARMANI CODE EDP MASC (VALIDADE ATÉ 02/2027) — 50 ml",
    marca: "GIORGIO ARMANI",
    preco: 405
  }),
  "GIORGIO ARMANI|ARMANI CODE EDT MASC (VALIDADE ATÉ 02/2027) — 125 ml": Object.freeze({
    nome: "ARMANI CODE EDT MASC (VALIDADE ATÉ 02/2027) — 125 ml",
    marca: "GIORGIO ARMANI",
    preco: 580
  }),
  "GIORGIO ARMANI|ARMANI CODE PARFUM MASC — 125 ml": Object.freeze({
    nome: "ARMANI CODE PARFUM MASC — 125 ml",
    marca: "GIORGIO ARMANI",
    preco: 705
  }),
  "GIORGIO ARMANI|COFFRET ACQUA DI GIO EDT KIT MASC 100ML + GEL DOUCHE 75ML — 100 ml": Object.freeze({
    nome: "COFFRET ACQUA DI GIO EDT KIT MASC 100ML + GEL DOUCHE 75ML — 100 ml",
    marca: "GIORGIO ARMANI",
    preco: 538
  }),
  "GIORGIO ARMANI|COFFRET MY WAY EDP FEM 90ML + SHOWER GEL 50ML — 90 ml": Object.freeze({
    nome: "COFFRET MY WAY EDP FEM 90ML + SHOWER GEL 50ML — 90 ml",
    marca: "GIORGIO ARMANI",
    preco: 680
  }),
  "GIORGIO ARMANI|MY WAY EDP FEM (VALIDADE ATÉ 11/2027) — 30 ml": Object.freeze({
    nome: "MY WAY EDP FEM (VALIDADE ATÉ 11/2027) — 30 ml",
    marca: "GIORGIO ARMANI",
    preco: 415
  }),
  "GIORGIO ARMANI|POWER OF YOU EDP FEM — 90 ml": Object.freeze({
    nome: "POWER OF YOU EDP FEM — 90 ml",
    marca: "GIORGIO ARMANI",
    preco: 629
  }),
  "GIORGIO ARMANI|SI EDP FEM (VALIDADE ATÉ 04/2027) — 100 ml": Object.freeze({
    nome: "SI EDP FEM (VALIDADE ATÉ 04/2027) — 100 ml",
    marca: "GIORGIO ARMANI",
    preco: 680
  }),
  "GIORGIO ARMANI|SI EDP FEM (VALIDADE ATÉ 11/2027) — 50 ml": Object.freeze({
    nome: "SI EDP FEM (VALIDADE ATÉ 11/2027) — 50 ml",
    marca: "GIORGIO ARMANI",
    preco: 568
  }),
  "GIORGIO ARMANI|SI EDP FEM REFIL — 100 ml": Object.freeze({
    nome: "SI EDP FEM REFIL — 100 ml",
    marca: "GIORGIO ARMANI",
    preco: 538
  }),
  "GIORGIO ARMANI|SI INTENSE EDP FEM — 100 ml": Object.freeze({
    nome: "SI INTENSE EDP FEM — 100 ml",
    marca: "GIORGIO ARMANI",
    preco: 747
  }),
  "GIORGIO ARMANI|SI INTENSE EDP FEM (VALIDADE ATÉ 11/2027) — 100 ml": Object.freeze({
    nome: "SI INTENSE EDP FEM (VALIDADE ATÉ 11/2027) — 100 ml",
    marca: "GIORGIO ARMANI",
    preco: 728
  }),
  "GIORGIO ARMANI|SI PASSIONE INTENSE EDP FEM (VALIDADE ATÉ 11/2027) — 100 ml": Object.freeze({
    nome: "SI PASSIONE INTENSE EDP FEM (VALIDADE ATÉ 11/2027) — 100 ml",
    marca: "GIORGIO ARMANI",
    preco: 748
  }),
  "GIORGIO ARMANI|SI PASSIONE INTENSE EDP FEM (VALIDADE ATÉ 06/2027) — 30 ml": Object.freeze({
    nome: "SI PASSIONE INTENSE EDP FEM (VALIDADE ATÉ 06/2027) — 30 ml",
    marca: "GIORGIO ARMANI",
    preco: 475
  }),
  "GIORGIO ARMANI|SI PASSIONE INTENSE EDP FEM (VALIDADE ATÉ 06/2027) — 50 ml": Object.freeze({
    nome: "SI PASSIONE INTENSE EDP FEM (VALIDADE ATÉ 06/2027) — 50 ml",
    marca: "GIORGIO ARMANI",
    preco: 618
  }),
  "GIORGIO ARMANI|STRONGER WITH YOU PARFUM MASC — 100 ml": Object.freeze({
    nome: "STRONGER WITH YOU PARFUM MASC — 100 ml",
    marca: "GIORGIO ARMANI",
    preco: 599
  }),
  "GIORGIO ARMANI|STRONGER WITH YOU PARFUM MASC — 50 ml": Object.freeze({
    nome: "STRONGER WITH YOU PARFUM MASC — 50 ml",
    marca: "GIORGIO ARMANI",
    preco: 495
  }),
  "GIVENCHY|ANGE OU DEMON LE SECRET EDP FEM (VALIDADE ATÉ 12/2027) — 100 ml": Object.freeze({
    nome: "ANGE OU DEMON LE SECRET EDP FEM (VALIDADE ATÉ 12/2027) — 100 ml",
    marca: "GIVENCHY",
    preco: 607
  }),
  "GIVENCHY|PI EDT MASC — 100 ml": Object.freeze({
    nome: "PI EDT MASC — 100 ml",
    marca: "GIVENCHY",
    preco: 460
  }),
  "ISSEY MIYAKE|L'EAU D'ISSEY EDP MASC — 125 ml": Object.freeze({
    nome: "L'EAU D'ISSEY EDP MASC — 125 ml",
    marca: "ISSEY MIYAKE",
    preco: 599
  }),
  "ISSEY MIYAKE|L'EAU D'ISSEY EDT MASC — 200 ml": Object.freeze({
    nome: "L'EAU D'ISSEY EDT MASC — 200 ml",
    marca: "ISSEY MIYAKE",
    preco: 659
  }),
  "JEAN PAUL GAULTIER|DIVINE COUTURE EDP FEM — 100 ml": Object.freeze({
    nome: "DIVINE COUTURE EDP FEM — 100 ml",
    marca: "JEAN PAUL GAULTIER",
    preco: 689
  }),
  "JEAN PAUL GAULTIER|DIVINE COUTURE EDP FEM — 30 ml": Object.freeze({
    nome: "DIVINE COUTURE EDP FEM — 30 ml",
    marca: "JEAN PAUL GAULTIER",
    preco: 439
  }),
  "JEAN PAUL GAULTIER|DIVINE COUTURE EDP FEM — 50 ml": Object.freeze({
    nome: "DIVINE COUTURE EDP FEM — 50 ml",
    marca: "JEAN PAUL GAULTIER",
    preco: 579
  }),
  "JEAN PAUL GAULTIER|DIVINE ELIXIR EDP FEM — 100 ml": Object.freeze({
    nome: "DIVINE ELIXIR EDP FEM — 100 ml",
    marca: "JEAN PAUL GAULTIER",
    preco: 727
  }),
  "JEAN PAUL GAULTIER|DIVINE LE PARFUM FEM — 50 ml": Object.freeze({
    nome: "DIVINE LE PARFUM FEM — 50 ml",
    marca: "JEAN PAUL GAULTIER",
    preco: 569
  }),
  "JEAN PAUL GAULTIER|DIVINE LE PARFUM FEM — 100 ml": Object.freeze({
    nome: "DIVINE LE PARFUM FEM — 100 ml",
    marca: "JEAN PAUL GAULTIER",
    preco: 725
  }),
  "JEAN PAUL GAULTIER|JEAN PAUL EDT FEM (TRADICIONAL) — 50 ml": Object.freeze({
    nome: "JEAN PAUL EDT FEM (TRADICIONAL) — 50 ml",
    marca: "JEAN PAUL GAULTIER",
    preco: 489
  }),
  "JEAN PAUL GAULTIER|LA BELLE EDP FEM — 100 ml": Object.freeze({
    nome: "LA BELLE EDP FEM — 100 ml",
    marca: "JEAN PAUL GAULTIER",
    preco: 675
  }),
  "JEAN PAUL GAULTIER|LA BELLE FLOWER EDITION EDP FEM — 100 ml": Object.freeze({
    nome: "LA BELLE FLOWER EDITION EDP FEM — 100 ml",
    marca: "JEAN PAUL GAULTIER",
    preco: 669
  }),
  "JEAN PAUL GAULTIER|LE BEAU LE PARFUM MASC — 125 ml": Object.freeze({
    nome: "LE BEAU LE PARFUM MASC — 125 ml",
    marca: "JEAN PAUL GAULTIER",
    preco: 639
  }),
  "JEAN PAUL GAULTIER|LE MALE EDT MASC — 125 ml": Object.freeze({
    nome: "LE MALE EDT MASC — 125 ml",
    marca: "JEAN PAUL GAULTIER",
    preco: 565
  }),
  "JEAN PAUL GAULTIER|LE MALE EDT MASC — 200 ml": Object.freeze({
    nome: "LE MALE EDT MASC — 200 ml",
    marca: "JEAN PAUL GAULTIER",
    preco: 689
  }),
  "JEAN PAUL GAULTIER|LE MALE ELIXIR ABSOLU MASC — 125 ml": Object.freeze({
    nome: "LE MALE ELIXIR ABSOLU MASC — 125 ml",
    marca: "JEAN PAUL GAULTIER",
    preco: 605
  }),
  "JEAN PAUL GAULTIER|LE MALE IN BLUE EDP MASC — 125 ml": Object.freeze({
    nome: "LE MALE IN BLUE EDP MASC — 125 ml",
    marca: "JEAN PAUL GAULTIER",
    preco: 609
  }),
  "JEAN PAUL GAULTIER|LE MALE LE PARFUM MASC — 125 ml": Object.freeze({
    nome: "LE MALE LE PARFUM MASC — 125 ml",
    marca: "JEAN PAUL GAULTIER",
    preco: 559
  }),
  "JEAN PAUL GAULTIER|SCANDAL ABSOLU PARFUM MASC — 100 ml": Object.freeze({
    nome: "SCANDAL ABSOLU PARFUM MASC — 100 ml",
    marca: "JEAN PAUL GAULTIER",
    preco: 675
  }),
  "JEAN PAUL GAULTIER|SCANDAL ABSOLU PARFUM MASC — 150 ml": Object.freeze({
    nome: "SCANDAL ABSOLU PARFUM MASC — 150 ml",
    marca: "JEAN PAUL GAULTIER",
    preco: 799
  }),
  "JEAN PAUL GAULTIER|SCANDAL EDP FEM — 80 ml": Object.freeze({
    nome: "SCANDAL EDP FEM — 80 ml",
    marca: "JEAN PAUL GAULTIER",
    preco: 595
  }),
  "JEAN PAUL GAULTIER|SCANDAL EDT MASC — 100 ml": Object.freeze({
    nome: "SCANDAL EDT MASC — 100 ml",
    marca: "JEAN PAUL GAULTIER",
    preco: 555
  }),
  "JEAN PAUL GAULTIER|SCANDAL LE PARFUM FEM — 80 ml": Object.freeze({
    nome: "SCANDAL LE PARFUM FEM — 80 ml",
    marca: "JEAN PAUL GAULTIER",
    preco: 699
  }),
  "JOOP|JOOP EDT MASC — 125 ml": Object.freeze({
    nome: "JOOP EDT MASC — 125 ml",
    marca: "JOOP",
    preco: 254
  }),
  "JOOP|JOOP EDT MASC — 200 ml": Object.freeze({
    nome: "JOOP EDT MASC — 200 ml",
    marca: "JOOP",
    preco: 295
  }),
  "JOOP|JOOP EDT MASC — 75 ml": Object.freeze({
    nome: "JOOP EDT MASC — 75 ml",
    marca: "JOOP",
    preco: 245
  }),
  "KENZO|FLOWER LA RECOLTE PARISIENNE EDP FEM (VALIDADE ATÉ 04/2027) — 75 ml": Object.freeze({
    nome: "FLOWER LA RECOLTE PARISIENNE EDP FEM (VALIDADE ATÉ 04/2027) — 75 ml",
    marca: "KENZO",
    preco: 459
  }),
  "LANCÔME|IDÔLE PEACH N ROSES EDP FEM — 100 ml": Object.freeze({
    nome: "IDÔLE PEACH N ROSES EDP FEM — 100 ml",
    marca: "LANCÔME",
    preco: 719
  }),
  "LANCÔME|LA VIE EST BELLE EDP FEM (VALIDADE ATÉ 09/2027) — 50 ml": Object.freeze({
    nome: "LA VIE EST BELLE EDP FEM (VALIDADE ATÉ 09/2027) — 50 ml",
    marca: "LANCÔME",
    preco: 529
  }),
  "LANCÔME|LA VIE EST BELLE ELIXIR EDP FEM — 100 ml": Object.freeze({
    nome: "LA VIE EST BELLE ELIXIR EDP FEM — 100 ml",
    marca: "LANCÔME",
    preco: 727
  }),
  "LANCÔME|LA VIE EST BELLE ELIXIR EDP FEM (VALIDADE ATÉ 11/2027) — 30 ml": Object.freeze({
    nome: "LA VIE EST BELLE ELIXIR EDP FEM (VALIDADE ATÉ 11/2027) — 30 ml",
    marca: "LANCÔME",
    preco: 427
  }),
  "LANCÔME|LA VIE EST BELLE ELIXIR EDP FEM (VALIDADE ATÉ 10/2027) — 50 ml": Object.freeze({
    nome: "LA VIE EST BELLE ELIXIR EDP FEM (VALIDADE ATÉ 10/2027) — 50 ml",
    marca: "LANCÔME",
    preco: 600
  }),
  "LANCÔME|LA VIE EST BELLE IRIS ABSOLU EDP FEM (VALIDADE ATÉ 11/2027) — 100 ml": Object.freeze({
    nome: "LA VIE EST BELLE IRIS ABSOLU EDP FEM (VALIDADE ATÉ 11/2027) — 100 ml",
    marca: "LANCÔME",
    preco: 768
  }),
  "LANCÔME|MIRACLE EDP FEM — 50 ml": Object.freeze({
    nome: "MIRACLE EDP FEM — 50 ml",
    marca: "LANCÔME",
    preco: 649
  }),
  "LANCÔME|TRESOR LA NUIT EDP FEM (VALIDADE ATÉ 09/2027) — 50 ml": Object.freeze({
    nome: "TRESOR LA NUIT EDP FEM (VALIDADE ATÉ 09/2027) — 50 ml",
    marca: "LANCÔME",
    preco: 627
  }),
  "MARINA DE BOURBON|COFFRET MARINA DE BOURBON EDP FEM 100ML + LOÇÃO 100ML + NECESSAIRE — 100 ml": Object.freeze({
    nome: "COFFRET MARINA DE BOURBON EDP FEM 100ML + LOÇÃO 100ML + NECESSAIRE — 100 ml",
    marca: "MARINA DE BOURBON",
    preco: 389
  }),
  "MARINA DE BOURBON|MARINA DE BOURBON EDP FEM — 100 ml": Object.freeze({
    nome: "MARINA DE BOURBON EDP FEM — 100 ml",
    marca: "MARINA DE BOURBON",
    preco: 365
  }),
  "MICHAEL KORS|COFFRET MK POUR HOMME EDT MASC 50ML + AFTER SHAVE + SHOWER GEL 50ML — 50 ml": Object.freeze({
    nome: "COFFRET MK POUR HOMME EDT MASC 50ML + AFTER SHAVE + SHOWER GEL 50ML — 50 ml",
    marca: "MICHAEL KORS",
    preco: 455
  }),
  "MICHAEL KORS|POUR HOMME ABSOLU EDP MASC — 100 ml": Object.freeze({
    nome: "POUR HOMME ABSOLU EDP MASC — 100 ml",
    marca: "MICHAEL KORS",
    preco: 498
  }),
  "MICHAEL KORS|WONDERLUST EDP FEM — 100 ml": Object.freeze({
    nome: "WONDERLUST EDP FEM — 100 ml",
    marca: "MICHAEL KORS",
    preco: 345
  }),
  "MONT BLANC|COFFRET EXPLORER EDP MASC 100ML + CANETA 7,5ML + SHOWER GEL — 100 ml": Object.freeze({
    nome: "COFFRET EXPLORER EDP MASC 100ML + CANETA 7,5ML + SHOWER GEL — 100 ml",
    marca: "MONT BLANC",
    preco: 539
  }),
  "MONT BLANC|EXPLORER EDP MASC — 100 ml": Object.freeze({
    nome: "EXPLORER EDP MASC — 100 ml",
    marca: "MONT BLANC",
    preco: 529
  }),
  "MONT BLANC|SIGNATURE EDP FEM — 90 ml": Object.freeze({
    nome: "SIGNATURE EDP FEM — 90 ml",
    marca: "MONT BLANC",
    preco: 480
  }),
  "MONT BLANC|SIGNATURE ELIXIR EDP FEM — 90 ml": Object.freeze({
    nome: "SIGNATURE ELIXIR EDP FEM — 90 ml",
    marca: "MONT BLANC",
    preco: 529
  }),
  "MOSCHINO|CHEAP AND CHIC EDT FEM — 30 ml": Object.freeze({
    nome: "CHEAP AND CHIC EDT FEM — 30 ml",
    marca: "MOSCHINO",
    preco: 239
  }),
  "MOSCHINO|CHEAP AND CHIC EDT FEM — 50 ml": Object.freeze({
    nome: "CHEAP AND CHIC EDT FEM — 50 ml",
    marca: "MOSCHINO",
    preco: 319
  }),
  "MOSCHINO|FUNNY EDT FEM — 100 ml": Object.freeze({
    nome: "FUNNY EDT FEM — 100 ml",
    marca: "MOSCHINO",
    preco: 329
  }),
  "MOSCHINO|LOVE LOVE EDT FEM — 50 ml": Object.freeze({
    nome: "LOVE LOVE EDT FEM — 50 ml",
    marca: "MOSCHINO",
    preco: 319
  }),
  "MOSCHINO|SO REAL EDT FEM — 30 ml": Object.freeze({
    nome: "SO REAL EDT FEM — 30 ml",
    marca: "MOSCHINO",
    preco: 199
  }),
  "MOSCHINO|SO REAL EDT FEM — 50 ml": Object.freeze({
    nome: "SO REAL EDT FEM — 50 ml",
    marca: "MOSCHINO",
    preco: 229
  }),
  "MOSCHINO|SO REAL EDT FEM — 100 ml": Object.freeze({
    nome: "SO REAL EDT FEM — 100 ml",
    marca: "MOSCHINO",
    preco: 259
  }),
  "MOSCHINO|TOY 2 BUBBLE GUM EDT — 30 ml": Object.freeze({
    nome: "TOY 2 BUBBLE GUM EDT — 30 ml",
    marca: "MOSCHINO",
    preco: 299
  }),
  "MOSCHINO|TOY 2 BUBBLE GUM EDT — 100 ml": Object.freeze({
    nome: "TOY 2 BUBBLE GUM EDT — 100 ml",
    marca: "MOSCHINO",
    preco: 425
  }),
  "MOSCHINO|TOY 2 EDP FEM — 30 ml": Object.freeze({
    nome: "TOY 2 EDP FEM — 30 ml",
    marca: "MOSCHINO",
    preco: 290
  }),
  "MOSCHINO|TOY 2 EDP FEM — 50 ml": Object.freeze({
    nome: "TOY 2 EDP FEM — 50 ml",
    marca: "MOSCHINO",
    preco: 339
  }),
  "MOSCHINO|TOY 2 PEARL EDP — 30 ml": Object.freeze({
    nome: "TOY 2 PEARL EDP — 30 ml",
    marca: "MOSCHINO",
    preco: 299
  }),
  "MOSCHINO|TOY 2 PEARL EDP — 50 ml": Object.freeze({
    nome: "TOY 2 PEARL EDP — 50 ml",
    marca: "MOSCHINO",
    preco: 349
  }),
  "MOSCHINO|TOY BOY EDP MASC — 100 ml": Object.freeze({
    nome: "TOY BOY EDP MASC — 100 ml",
    marca: "MOSCHINO",
    preco: 455
  }),
  "MUGLER|ALIEN EDP FEM — 30 ml": Object.freeze({
    nome: "ALIEN EDP FEM — 30 ml",
    marca: "MUGLER",
    preco: 519
  }),
  "MUGLER|ANGEL BODY CREAM — 200 ml": Object.freeze({
    nome: "ANGEL BODY CREAM — 200 ml",
    marca: "MUGLER",
    preco: 729
  }),
  "MUGLER|ANGEL BODY LOTION — 200 ml": Object.freeze({
    nome: "ANGEL BODY LOTION — 200 ml",
    marca: "MUGLER",
    preco: 479
  }),
  "MUGLER|ANGEL EDP FEM (VALIDADE ATÉ 07/2027) — 25 ml": Object.freeze({
    nome: "ANGEL EDP FEM (VALIDADE ATÉ 07/2027) — 25 ml",
    marca: "MUGLER",
    preco: 515
  }),
  "NINA RICCI|NINA RICCI EDP FEM — 80 ml": Object.freeze({
    nome: "NINA RICCI EDP FEM — 80 ml",
    marca: "NINA RICCI",
    preco: 565
  }),
  "NINA RICCI|NINA RICCI EDT FEM — 80 ml": Object.freeze({
    nome: "NINA RICCI EDT FEM — 80 ml",
    marca: "NINA RICCI",
    preco: 499
  }),
  "NINA RICCI|NINA RICCI EDT FEM — 30 ml": Object.freeze({
    nome: "NINA RICCI EDT FEM — 30 ml",
    marca: "NINA RICCI",
    preco: 325
  }),
  "NINA RICCI|NINA FLEUR EDT FEM — 50 ml": Object.freeze({
    nome: "NINA FLEUR EDT FEM — 50 ml",
    marca: "NINA RICCI",
    preco: 334
  }),
  "NINA RICCI|NINA VENUS EDP FEM — 30 ml": Object.freeze({
    nome: "NINA VENUS EDP FEM — 30 ml",
    marca: "NINA RICCI",
    preco: 409
  }),
  "NINA RICCI|NINA VENUS EDP FEM — 50 ml": Object.freeze({
    nome: "NINA VENUS EDP FEM — 50 ml",
    marca: "NINA RICCI",
    preco: 558
  }),
  "PRADA|CANDY EDP FEM (VALIDADE ATÉ 11/2027) — 50 ml": Object.freeze({
    nome: "CANDY EDP FEM (VALIDADE ATÉ 11/2027) — 50 ml",
    marca: "PRADA",
    preco: 647
  }),
  "PRADA|LA FEMME EDP FEM — 100 ml": Object.freeze({
    nome: "LA FEMME EDP FEM — 100 ml",
    marca: "PRADA",
    preco: 815
  }),
  "PRADA|LUNA ROSSA BLACK EDP MASC (VALIDADE ATÉ 12/2027) — 100 ml": Object.freeze({
    nome: "LUNA ROSSA BLACK EDP MASC (VALIDADE ATÉ 12/2027) — 100 ml",
    marca: "PRADA",
    preco: 720
  }),
  "PRADA|LUNA ROSSA EDT MASC (VALIDADE ATÉ 09/2027) — 100 ml": Object.freeze({
    nome: "LUNA ROSSA EDT MASC (VALIDADE ATÉ 09/2027) — 100 ml",
    marca: "PRADA",
    preco: 725
  }),
  "PRADA|LUNA ROSSA EDT MASC (VALIDADE ATÉ 06/2027) — 150 ml": Object.freeze({
    nome: "LUNA ROSSA EDT MASC (VALIDADE ATÉ 06/2027) — 150 ml",
    marca: "PRADA",
    preco: 845
  }),
  "PRADA|PARADIGME EDP MASC — 100 ml": Object.freeze({
    nome: "PARADIGME EDP MASC — 100 ml",
    marca: "PRADA",
    preco: 729
  }),
  "PRADA|PARADOXE ESSENCE PARFUM FEM — 30 ml": Object.freeze({
    nome: "PARADOXE ESSENCE PARFUM FEM — 30 ml",
    marca: "PRADA",
    preco: 619
  }),
  "PRADA|PARADOXE ESSENCE PARFUM FEM — 50 ml": Object.freeze({
    nome: "PARADOXE ESSENCE PARFUM FEM — 50 ml",
    marca: "PRADA",
    preco: 749
  }),
  "RABANNE|1 MILLION EDT MASC — 200 ml": Object.freeze({
    nome: "1 MILLION EDT MASC — 200 ml",
    marca: "RABANNE",
    preco: 588
  }),
  "RABANNE|1 MILLION ELIXIR EDP MASC — 50 ml": Object.freeze({
    nome: "1 MILLION ELIXIR EDP MASC — 50 ml",
    marca: "RABANNE",
    preco: 469
  }),
  "RABANNE|BLACK XS EDP FEM — 80 ml": Object.freeze({
    nome: "BLACK XS EDP FEM — 80 ml",
    marca: "RABANNE",
    preco: 525
  }),
  "RABANNE|BLACK XS EDT MASC — 100 ml": Object.freeze({
    nome: "BLACK XS EDT MASC — 100 ml",
    marca: "RABANNE",
    preco: 529
  }),
  "RABANNE|CALANDRE EDT FEM — 100 ml": Object.freeze({
    nome: "CALANDRE EDT FEM — 100 ml",
    marca: "RABANNE",
    preco: 389
  }),
  "RABANNE|FAME EDP FEM — 80 ml": Object.freeze({
    nome: "FAME EDP FEM — 80 ml",
    marca: "RABANNE",
    preco: 655
  }),
  "RABANNE|FAME INTENSE EDP FEM — 50 ml": Object.freeze({
    nome: "FAME INTENSE EDP FEM — 50 ml",
    marca: "RABANNE",
    preco: 518
  }),
  "RABANNE|FAME INTENSE EDP FEM — 80 ml": Object.freeze({
    nome: "FAME INTENSE EDP FEM — 80 ml",
    marca: "RABANNE",
    preco: 655
  }),
  "RABANNE|FAME PARFUM EDP FEM — 30 ml": Object.freeze({
    nome: "FAME PARFUM EDP FEM — 30 ml",
    marca: "RABANNE",
    preco: 425
  }),
  "RABANNE|FAME PARFUM EDP FEM — 50 ml": Object.freeze({
    nome: "FAME PARFUM EDP FEM — 50 ml",
    marca: "RABANNE",
    preco: 558
  }),
  "RABANNE|FAME PARFUM EDP FEM — 80 ml": Object.freeze({
    nome: "FAME PARFUM EDP FEM — 80 ml",
    marca: "RABANNE",
    preco: 678
  }),
  "RABANNE|LADY MILLION EDP FEM — 80 ml": Object.freeze({
    nome: "LADY MILLION EDP FEM — 80 ml",
    marca: "RABANNE",
    preco: 599
  }),
  "RABANNE|MILLION GOLD ELIXIR EDP MASC — 50 ml": Object.freeze({
    nome: "MILLION GOLD ELIXIR EDP MASC — 50 ml",
    marca: "RABANNE",
    preco: 505
  }),
  "RABANNE|MILLION GOLD FOR HER EDP FEM — 90 ml": Object.freeze({
    nome: "MILLION GOLD FOR HER EDP FEM — 90 ml",
    marca: "RABANNE",
    preco: 639
  }),
  "RABANNE|OLYMPEA EDP FEM — 80 ml": Object.freeze({
    nome: "OLYMPEA EDP FEM — 80 ml",
    marca: "RABANNE",
    preco: 595
  }),
  "RABANNE|OLYMPEA PARFUM FEM — 80 ml": Object.freeze({
    nome: "OLYMPEA PARFUM FEM — 80 ml",
    marca: "RABANNE",
    preco: 585
  }),
  "RABANNE|PHANTOM IN RED PARFUM ELIXIR MASC — 100 ml": Object.freeze({
    nome: "PHANTOM IN RED PARFUM ELIXIR MASC — 100 ml",
    marca: "RABANNE",
    preco: 565
  }),
  "RABANNE|PHANTOM INTENSE EDP MASC — 50 ml": Object.freeze({
    nome: "PHANTOM INTENSE EDP MASC — 50 ml",
    marca: "RABANNE",
    preco: 445
  }),
  "RABANNE|PHANTOM PARFUM MASC — 100 ml": Object.freeze({
    nome: "PHANTOM PARFUM MASC — 100 ml",
    marca: "RABANNE",
    preco: 579
  }),
  "RALPH LAUREN|POLO 67 EDT MASC (VALIDADE 2027) — 125 ml": Object.freeze({
    nome: "POLO 67 EDT MASC (VALIDADE 2027) — 125 ml",
    marca: "RALPH LAUREN",
    preco: 545
  }),
  "RALPH LAUREN|POLO BLACK EDT MASC (VALIDADE ATÉ 05/2027) — 125 ml": Object.freeze({
    nome: "POLO BLACK EDT MASC (VALIDADE ATÉ 05/2027) — 125 ml",
    marca: "RALPH LAUREN",
    preco: 547
  }),
  "RALPH LAUREN|POLO BLUE EDT MASC (VALIDADE ATÉ 10/2027) — 40 ml": Object.freeze({
    nome: "POLO BLUE EDT MASC (VALIDADE ATÉ 10/2027) — 40 ml",
    marca: "RALPH LAUREN",
    preco: 397
  }),
  "REVLON|KIT UNIQ ALL IN ONE HAIR — 2x150 ml": Object.freeze({
    nome: "KIT UNIQ ALL IN ONE HAIR — 2x150 ml",
    marca: "REVLON",
    preco: 229
  }),
  "REVLON|UNIQ ALL IN ONE HAIR — 150 ml": Object.freeze({
    nome: "UNIQ ALL IN ONE HAIR — 150 ml",
    marca: "REVLON",
    preco: 190
  }),
  "SHAKIRA|AMARILLO EDP FEM — 80 ml": Object.freeze({
    nome: "AMARILLO EDP FEM — 80 ml",
    marca: "SHAKIRA",
    preco: 218
  }),
  "SHAKIRA|ROJO EDP FEM — 80 ml": Object.freeze({
    nome: "ROJO EDP FEM — 80 ml",
    marca: "SHAKIRA",
    preco: 218
  }),
  "SHAKIRA|SHAKIRA EDT FEM — 80 ml": Object.freeze({
    nome: "SHAKIRA EDT FEM — 80 ml",
    marca: "SHAKIRA",
    preco: 225
  }),
  "TOMMY HILFIGER|TOMMY GIRL VIBRANT SUMMER EDT FEM — 100 ml": Object.freeze({
    nome: "TOMMY GIRL VIBRANT SUMMER EDT FEM — 100 ml",
    marca: "TOMMY HILFIGER",
    preco: 329
  }),
  "VALENTINO|DONNA CORAL EDP FEM (VALIDADE ATÉ 10/2027) — 30 ml": Object.freeze({
    nome: "DONNA CORAL EDP FEM (VALIDADE ATÉ 10/2027) — 30 ml",
    marca: "VALENTINO",
    preco: 475
  }),
  "VALENTINO|DONNA INTENSE EDP FEM (VALIDADE ATÉ 09/2027) — 50 ml": Object.freeze({
    nome: "DONNA INTENSE EDP FEM (VALIDADE ATÉ 09/2027) — 50 ml",
    marca: "VALENTINO",
    preco: 645
  }),
  "VALENTINO|DONNA GREEN EDP FEM (VALIDADE ATÉ 07/2027) — 100 ml": Object.freeze({
    nome: "DONNA GREEN EDP FEM (VALIDADE ATÉ 07/2027) — 100 ml",
    marca: "VALENTINO",
    preco: 655
  }),
  "VALENTINO|DONNA YELLOW EDP FEM (VALIDADE ATÉ 08/2027) — 30 ml": Object.freeze({
    nome: "DONNA YELLOW EDP FEM (VALIDADE ATÉ 08/2027) — 30 ml",
    marca: "VALENTINO",
    preco: 448
  }),
  "VALENTINO|UOMO GREEN EDT MASC (VALIDADE ATÉ 11/2027) — 100 ml": Object.freeze({
    nome: "UOMO GREEN EDT MASC (VALIDADE ATÉ 11/2027) — 100 ml",
    marca: "VALENTINO",
    preco: 610
  }),
  "VALENTINO|UOMO EDT MASC — 100 ml": Object.freeze({
    nome: "UOMO EDT MASC — 100 ml",
    marca: "VALENTINO",
    preco: 589
  }),
  "VALENTINO|UOMO YELLOW EDT MASC — 50 ml": Object.freeze({
    nome: "UOMO YELLOW EDT MASC — 50 ml",
    marca: "VALENTINO",
    preco: 509
  }),
  "VALENTINO|UOMO YELLOW EDT MASC — 100 ml": Object.freeze({
    nome: "UOMO YELLOW EDT MASC — 100 ml",
    marca: "VALENTINO",
    preco: 629
  }),
  "VERSACE|VERSACE CRYSTAL NOIR EDP FEM — 30 ml": Object.freeze({
    nome: "VERSACE CRYSTAL NOIR EDP FEM — 30 ml",
    marca: "VERSACE",
    preco: 325
  }),
  "VERSACE|VERSACE CRYSTAL NOIR EDP FEM — 90 ml": Object.freeze({
    nome: "VERSACE CRYSTAL NOIR EDP FEM — 90 ml",
    marca: "VERSACE",
    preco: 565
  }),
  "VERSACE|VERSACE CRYSTAL NOIR EDT FEM — 30 ml": Object.freeze({
    nome: "VERSACE CRYSTAL NOIR EDT FEM — 30 ml",
    marca: "VERSACE",
    preco: 310
  }),
  "VERSACE|VERSACE CRYSTAL NOIR EDT FEM — 50 ml": Object.freeze({
    nome: "VERSACE CRYSTAL NOIR EDT FEM — 50 ml",
    marca: "VERSACE",
    preco: 439
  }),
  "VERSACE|VERSACE DYLAN BLUE EDP FEM — 100 ml": Object.freeze({
    nome: "VERSACE DYLAN BLUE EDP FEM — 100 ml",
    marca: "VERSACE",
    preco: 570
  }),
  "VERSACE|VERSACE DYLAN BLUE EDP FEM — 30 ml": Object.freeze({
    nome: "VERSACE DYLAN BLUE EDP FEM — 30 ml",
    marca: "VERSACE",
    preco: 320
  }),
  "VERSACE|VERSACE DYLAN PURPLE EDP FEM — 30 ml": Object.freeze({
    nome: "VERSACE DYLAN PURPLE EDP FEM — 30 ml",
    marca: "VERSACE",
    preco: 320
  }),
  "VERSACE|VERSACE DYLAN PURPLE EDP FEM — 50 ml": Object.freeze({
    nome: "VERSACE DYLAN PURPLE EDP FEM — 50 ml",
    marca: "VERSACE",
    preco: 370
  }),
  "VERSACE|VERSACE EROS EDP FEM — 50 ml": Object.freeze({
    nome: "VERSACE EROS EDP FEM — 50 ml",
    marca: "VERSACE",
    preco: 460
  }),
  "VERSACE|VERSACE EROS EDP FEM — 100 ml": Object.freeze({
    nome: "VERSACE EROS EDP FEM — 100 ml",
    marca: "VERSACE",
    preco: 585
  }),
  "VERSACE|VERSACE EROS EDT MASC — 100 ml": Object.freeze({
    nome: "VERSACE EROS EDT MASC — 100 ml",
    marca: "VERSACE",
    preco: 465
  }),
  "VERSACE|VERSACE EROS EDT MASC — 200 ml": Object.freeze({
    nome: "VERSACE EROS EDT MASC — 200 ml",
    marca: "VERSACE",
    preco: 529
  }),
  "VERSACE|VERSACE EROS FLAME EDP MASC — 200 ml": Object.freeze({
    nome: "VERSACE EROS FLAME EDP MASC — 200 ml",
    marca: "VERSACE",
    preco: 525
  }),
  "VERSACE|VERSACE EROS PARFUM MASC — 200 ml": Object.freeze({
    nome: "VERSACE EROS PARFUM MASC — 200 ml",
    marca: "VERSACE",
    preco: 689
  }),
  "VERSACE|VERSACE VERSENSE EDT FEM — 30 ml": Object.freeze({
    nome: "VERSACE VERSENSE EDT FEM — 30 ml",
    marca: "VERSACE",
    preco: 349
  }),
  "YVES SAINT LAURENT|LIBRE EDP FEM — 30 ml": Object.freeze({
    nome: "LIBRE EDP FEM — 30 ml",
    marca: "YVES SAINT LAURENT",
    preco: 448
  }),
  "YVES SAINT LAURENT|MYSLF EDP MASC — 100 ml": Object.freeze({
    nome: "MYSLF EDP MASC — 100 ml",
    marca: "YVES SAINT LAURENT",
    preco: 729
  }),
  "YVES SAINT LAURENT|Y EDP MASC — 100 ml": Object.freeze({
    nome: "Y EDP MASC — 100 ml",
    marca: "YVES SAINT LAURENT",
    preco: 719
  }),
  "AL HARAMAIN|AMBER OUD AQUA DUBAI EXTRAIT DE PARFUM — 75 ml": Object.freeze({
    nome: "AMBER OUD AQUA DUBAI EXTRAIT DE PARFUM — 75 ml",
    marca: "AL HARAMAIN",
    preco: 449
  }),
  "AL HARAMAIN|AMBER OUD BLEU EDP — 100 ml": Object.freeze({
    nome: "AMBER OUD BLEU EDP — 100 ml",
    marca: "AL HARAMAIN",
    preco: 519
  }),
  "AL HARAMAIN|AMBER OUD CARBON EDP — 100 ml": Object.freeze({
    nome: "AMBER OUD CARBON EDP — 100 ml",
    marca: "AL HARAMAIN",
    preco: 585
  }),
  "AL HARAMAIN|AMBER OUD DUBAI NIGHT EXTRAIT DE PARFUM — 100 ml": Object.freeze({
    nome: "AMBER OUD DUBAI NIGHT EXTRAIT DE PARFUM — 100 ml",
    marca: "AL HARAMAIN",
    preco: 519
  }),
  "AL HARAMAIN|AMBER OUD GOLD EDP — 100 ml": Object.freeze({
    nome: "AMBER OUD GOLD EDP — 100 ml",
    marca: "AL HARAMAIN",
    preco: 585
  }),
  "AL HARAMAIN|AMBER OUD RUBY EDP — 100 ml": Object.freeze({
    nome: "AMBER OUD RUBY EDP — 100 ml",
    marca: "AL HARAMAIN",
    preco: 519
  }),
  "AL HARAMAIN|AMBER OUD WHITE EDP — 100 ml": Object.freeze({
    nome: "AMBER OUD WHITE EDP — 100 ml",
    marca: "AL HARAMAIN",
    preco: 585
  }),
  "AL HARAMAIN|AZLAN OUD AMBER EXTRAIT DE PARFUM — 100 ml": Object.freeze({
    nome: "AZLAN OUD AMBER EXTRAIT DE PARFUM — 100 ml",
    marca: "AL HARAMAIN",
    preco: 595
  }),
  "AL HARAMAIN|AZLAN OUD BLEU EXTRAIT DE PARFUM — 100 ml": Object.freeze({
    nome: "AZLAN OUD BLEU EXTRAIT DE PARFUM — 100 ml",
    marca: "AL HARAMAIN",
    preco: 595
  }),
  "AL HARAMAIN|BON CHÉRIE EXTRAIT DE PARFUM — 100 ml": Object.freeze({
    nome: "BON CHÉRIE EXTRAIT DE PARFUM — 100 ml",
    marca: "AL HARAMAIN",
    preco: 459
  }),
  "AL HARAMAIN|BON CHÉRIE VIOLETTE EXTRAIT DE PARFUM — 100 ml": Object.freeze({
    nome: "BON CHÉRIE VIOLETTE EXTRAIT DE PARFUM — 100 ml",
    marca: "AL HARAMAIN",
    preco: 459
  }),
  "AL HARAMAIN|COFFRET AMBER OUD AQUA DUBAI 75ML+30ML+BODY MIST 250ML — 75 ml": Object.freeze({
    nome: "COFFRET AMBER OUD AQUA DUBAI 75ML+30ML+BODY MIST 250ML — 75 ml",
    marca: "AL HARAMAIN",
    preco: 665
  }),
  "AL HARAMAIN|COFFRET AMBER OUD GOLD EDITION 75ML+30ML+DEO 200ML — 75 ml": Object.freeze({
    nome: "COFFRET AMBER OUD GOLD EDITION 75ML+30ML+DEO 200ML — 75 ml",
    marca: "AL HARAMAIN",
    preco: 665
  }),
  "AL HARAMAIN|L'AVENTURE BLANCHE EDP — 100 ml": Object.freeze({
    nome: "L'AVENTURE BLANCHE EDP — 100 ml",
    marca: "AL HARAMAIN",
    preco: 375
  }),
  "AL HARAMAIN|L'AVENTURE FEMME — 100 ml": Object.freeze({
    nome: "L'AVENTURE FEMME — 100 ml",
    marca: "AL HARAMAIN",
    preco: 419
  }),
  "AL HARAMAIN|L'AVENTURE GRAPEFRUIT EDP — 100 ml": Object.freeze({
    nome: "L'AVENTURE GRAPEFRUIT EDP — 100 ml",
    marca: "AL HARAMAIN",
    preco: 419
  }),
  "AL HARAMAIN|L'AVENTURE KNIGHT EDP — 100 ml": Object.freeze({
    nome: "L'AVENTURE KNIGHT EDP — 100 ml",
    marca: "AL HARAMAIN",
    preco: 375
  }),
  "AL HARAMAIN|NATURAL AMBER EXTRAIT DE PARFUM — 100 ml": Object.freeze({
    nome: "NATURAL AMBER EXTRAIT DE PARFUM — 100 ml",
    marca: "AL HARAMAIN",
    preco: 519
  }),
  "AL HARAMAIN|NATURAL IRIS EXTRAIT DE PARFUM — 100 ml": Object.freeze({
    nome: "NATURAL IRIS EXTRAIT DE PARFUM — 100 ml",
    marca: "AL HARAMAIN",
    preco: 519
  }),
  "AL HARAMAIN|PALM DUBAI EXTRAIT DE PARFUM — 100 ml": Object.freeze({
    nome: "PALM DUBAI EXTRAIT DE PARFUM — 100 ml",
    marca: "AL HARAMAIN",
    preco: 499
  }),
  "AZZARO|AZZARO EDT MASC — 50 ml": Object.freeze({
    nome: "AZZARO EDT MASC — 50 ml",
    marca: "AZZARO",
    preco: 294
  }),
  "AZZARO|AZZARO EDT MASC — 100 ml": Object.freeze({
    nome: "AZZARO EDT MASC — 100 ml",
    marca: "AZZARO",
    preco: 404
  }),
  "AZZARO|AZZARO EDT MASC — 200 ml": Object.freeze({
    nome: "AZZARO EDT MASC — 200 ml",
    marca: "AZZARO",
    preco: 580
  }),
  "AZZARO|AZZARO WANTED FOREVER ELIXIR EDP MASC — 100 ml": Object.freeze({
    nome: "AZZARO WANTED FOREVER ELIXIR EDP MASC — 100 ml",
    marca: "AZZARO",
    preco: 649
  }),
  "AZZARO|AZZARO WANTED EDT MASC — 100 ml": Object.freeze({
    nome: "AZZARO WANTED EDT MASC — 100 ml",
    marca: "AZZARO",
    preco: 570
  }),
  "BANDERAS|BLUE SEDUCTION EDT MASC — 200 ml": Object.freeze({
    nome: "BLUE SEDUCTION EDT MASC — 200 ml",
    marca: "BANDERAS",
    preco: 255
  }),
  "BANDERAS|HER SECRET PINK ABSOLU EDP FEM — 50 ml": Object.freeze({
    nome: "HER SECRET PINK ABSOLU EDP FEM — 50 ml",
    marca: "BANDERAS",
    preco: 229
  }),
  "BANDERAS|HER SECRET PINK ABSOLU EDP FEM — 80 ml": Object.freeze({
    nome: "HER SECRET PINK ABSOLU EDP FEM — 80 ml",
    marca: "BANDERAS",
    preco: 259
  }),
  "BANDERAS|HER SECRET PRIVE EDP FEM — 80 ml": Object.freeze({
    nome: "HER SECRET PRIVE EDP FEM — 80 ml",
    marca: "BANDERAS",
    preco: 255
  }),
  "BANDERAS|KING OF SEDUCTION EDT MASC — 200 ml": Object.freeze({
    nome: "KING OF SEDUCTION EDT MASC — 200 ml",
    marca: "BANDERAS",
    preco: 278
  }),
  "BANDERAS|THE SECRET EDT MASC — 200 ml": Object.freeze({
    nome: "THE SECRET EDT MASC — 200 ml",
    marca: "BANDERAS",
    preco: 279
  }),
  "BANDERAS|THE SECRET PRIVE EDT MASC — 100 ml": Object.freeze({
    nome: "THE SECRET PRIVE EDT MASC — 100 ml",
    marca: "BANDERAS",
    preco: 255
  }),
  "BENETTON|COLORS BLUE EDT MASC — 100 ml": Object.freeze({
    nome: "COLORS BLUE EDT MASC — 100 ml",
    marca: "BENETTON",
    preco: 245
  }),
  "BENETTON|COLORS BLUE EDT MASC — 200 ml": Object.freeze({
    nome: "COLORS BLUE EDT MASC — 200 ml",
    marca: "BENETTON",
    preco: 268
  }),
  "BURBERRY|BURBERRY HER EDP FEM — 100 ml": Object.freeze({
    nome: "BURBERRY HER EDP FEM — 100 ml",
    marca: "BURBERRY",
    preco: 629
  }),
  "BURBERRY|GODDESS EDP FEM — 30 ml": Object.freeze({
    nome: "GODDESS EDP FEM — 30 ml",
    marca: "BURBERRY",
    preco: 419
  }),
  "BURBERRY|GODDESS EDP FEM — 50 ml": Object.freeze({
    nome: "GODDESS EDP FEM — 50 ml",
    marca: "BURBERRY",
    preco: 539
  }),
  "BURBERRY|MY BURBERRY EDP FEM — 90 ml": Object.freeze({
    nome: "MY BURBERRY EDP FEM — 90 ml",
    marca: "BURBERRY",
    preco: 609
  }),
  "BVLGARI|AQVA EDT MASC — 100 ml": Object.freeze({
    nome: "AQVA EDT MASC — 100 ml",
    marca: "BVLGARI",
    preco: 585
  }),
  "BVLGARI|BLOSSOM DELIGHT EDP FEM — 75 ml": Object.freeze({
    nome: "BLOSSOM DELIGHT EDP FEM — 75 ml",
    marca: "BVLGARI",
    preco: 639
  }),
  "BVLGARI|MAN WOOD ESSENCE EDP MASC — 100 ml": Object.freeze({
    nome: "MAN WOOD ESSENCE EDP MASC — 100 ml",
    marca: "BVLGARI",
    preco: 569
  }),
  "BVLGARI|OMNIA AMETHYSTE EDT FEM — 100 ml": Object.freeze({
    nome: "OMNIA AMETHYSTE EDT FEM — 100 ml",
    marca: "BVLGARI",
    preco: 599
  }),
  "BVLGARI|OMNIA CRYSTALLINE EDT FEM — 100 ml": Object.freeze({
    nome: "OMNIA CRYSTALLINE EDT FEM — 100 ml",
    marca: "BVLGARI",
    preco: 599
  }),
  "CALVIN KLEIN|CK IN 2U EDT FEM — 50 ml": Object.freeze({
    nome: "CK IN 2U EDT FEM — 50 ml",
    marca: "CALVIN KLEIN",
    preco: 249
  }),
  "CALVIN KLEIN|CK ONE EDT UNISSEX — 100 ml": Object.freeze({
    nome: "CK ONE EDT UNISSEX — 100 ml",
    marca: "CALVIN KLEIN",
    preco: 329
  }),
  "CALVIN KLEIN|CK ONE EDT UNISSEX — 200 ml": Object.freeze({
    nome: "CK ONE EDT UNISSEX — 200 ml",
    marca: "CALVIN KLEIN",
    preco: 389
  }),
  "CALVIN KLEIN|ETERNITY EDP FEM — 30 ml": Object.freeze({
    nome: "ETERNITY EDP FEM — 30 ml",
    marca: "CALVIN KLEIN",
    preco: 329
  }),
  "CALVIN KLEIN|ETERNITY EDP FEM — 50 ml": Object.freeze({
    nome: "ETERNITY EDP FEM — 50 ml",
    marca: "CALVIN KLEIN",
    preco: 405
  }),
  "CALVIN KLEIN|ETERNITY EDT MASC — 100 ml": Object.freeze({
    nome: "ETERNITY EDT MASC — 100 ml",
    marca: "CALVIN KLEIN",
    preco: 409
  }),
  "CALVIN KLEIN|EUPHORIA BOLD EDP FEM — 100 ml": Object.freeze({
    nome: "EUPHORIA BOLD EDP FEM — 100 ml",
    marca: "CALVIN KLEIN",
    preco: 525
  }),
  "CALVIN KLEIN|EUPHORIA EDT MASC — 100 ml": Object.freeze({
    nome: "EUPHORIA EDT MASC — 100 ml",
    marca: "CALVIN KLEIN",
    preco: 418
  }),
  "CALVIN KLEIN|EUPHORIA MAGNETIC EDP FEM — 100 ml": Object.freeze({
    nome: "EUPHORIA MAGNETIC EDP FEM — 100 ml",
    marca: "CALVIN KLEIN",
    preco: 525
  }),
  "CALVIN KLEIN|EUPHORIA SOLAR EDP FEM — 100 ml": Object.freeze({
    nome: "EUPHORIA SOLAR EDP FEM — 100 ml",
    marca: "CALVIN KLEIN",
    preco: 525
  }),
  "CAROLINA HERRERA|212 HEROES EDT MASC — 150 ml": Object.freeze({
    nome: "212 HEROES EDT MASC — 150 ml",
    marca: "CAROLINA HERRERA",
    preco: 679
  }),
  "CAROLINA HERRERA|212 NYC EDT FEM — 100 ml": Object.freeze({
    nome: "212 NYC EDT FEM — 100 ml",
    marca: "CAROLINA HERRERA",
    preco: 599
  }),
  "CAROLINA HERRERA|212 NYC EDT MASC — 50 ml": Object.freeze({
    nome: "212 NYC EDT MASC — 50 ml",
    marca: "CAROLINA HERRERA",
    preco: 455
  }),
  "CAROLINA HERRERA|212 NYC PARFUM MASC — 100 ml": Object.freeze({
    nome: "212 NYC PARFUM MASC — 100 ml",
    marca: "CAROLINA HERRERA",
    preco: 595
  }),
  "CAROLINA HERRERA|212 NYC PARFUM MASC — 50 ml": Object.freeze({
    nome: "212 NYC PARFUM MASC — 50 ml",
    marca: "CAROLINA HERRERA",
    preco: 499
  }),
  "CAROLINA HERRERA|212 SEXY EDP FEM — 100 ml": Object.freeze({
    nome: "212 SEXY EDP FEM — 100 ml",
    marca: "CAROLINA HERRERA",
    preco: 569
  }),
  "CAROLINA HERRERA|212 SEXY EDP FEM — 60 ml": Object.freeze({
    nome: "212 SEXY EDP FEM — 60 ml",
    marca: "CAROLINA HERRERA",
    preco: 499
  }),
  "CAROLINA HERRERA|212 VIP BLACK EDP MASC — 200 ml": Object.freeze({
    nome: "212 VIP BLACK EDP MASC — 200 ml",
    marca: "CAROLINA HERRERA",
    preco: 655
  }),
  "CAROLINA HERRERA|212 VIP BLACK ELIXIR EDP MASC — 50 ml": Object.freeze({
    nome: "212 VIP BLACK ELIXIR EDP MASC — 50 ml",
    marca: "CAROLINA HERRERA",
    preco: 475
  }),
  "CAROLINA HERRERA|212 VIP EDT MASC — 100 ml": Object.freeze({
    nome: "212 VIP EDT MASC — 100 ml",
    marca: "CAROLINA HERRERA",
    preco: 539
  }),
  "CAROLINA HERRERA|212 VIP EDT MASC — 200 ml": Object.freeze({
    nome: "212 VIP EDT MASC — 200 ml",
    marca: "CAROLINA HERRERA",
    preco: 700
  }),
  "CAROLINA HERRERA|212 VIP ROSE EDP FEM — 125 ml": Object.freeze({
    nome: "212 VIP ROSE EDP FEM — 125 ml",
    marca: "CAROLINA HERRERA",
    preco: 702
  }),
  "CAROLINA HERRERA|212 VIP ROSE EDP FEM — 50 ml": Object.freeze({
    nome: "212 VIP ROSE EDP FEM — 50 ml",
    marca: "CAROLINA HERRERA",
    preco: 528
  }),
  "CAROLINA HERRERA|BAD BOY EDT MASC — 150 ml": Object.freeze({
    nome: "BAD BOY EDT MASC — 150 ml",
    marca: "CAROLINA HERRERA",
    preco: 719
  }),
  "CAROLINA HERRERA|CH EDT FEM — 30 ml": Object.freeze({
    nome: "CH EDT FEM — 30 ml",
    marca: "CAROLINA HERRERA",
    preco: 415
  }),
  "CAROLINA HERRERA|COFFRET 212 NYC EDT MASC 100ML + DEO STICK 75GR — 100 ml": Object.freeze({
    nome: "COFFRET 212 NYC EDT MASC 100ML + DEO STICK 75GR — 100 ml",
    marca: "CAROLINA HERRERA",
    preco: 539
  }),
  "CAROLINA HERRERA|GOOD GIRL BOWTASTIC EDP FEM (LAÇO NO SAPATO) — 80 ml": Object.freeze({
    nome: "GOOD GIRL BOWTASTIC EDP FEM (LAÇO NO SAPATO) — 80 ml",
    marca: "CAROLINA HERRERA",
    preco: 649
  }),
  "CAROLINA HERRERA|GOOD GIRL EDP FEM — 50 ml": Object.freeze({
    nome: "GOOD GIRL EDP FEM — 50 ml",
    marca: "CAROLINA HERRERA",
    preco: 545
  }),
  "CAROLINA HERRERA|LA BOMBA BODY CREAM — 200 g": Object.freeze({
    nome: "LA BOMBA BODY CREAM — 200 g",
    marca: "CAROLINA HERRERA",
    preco: 545
  }),
  "CAROLINA HERRERA|LA BOMBA EDP FEM — 30 ml": Object.freeze({
    nome: "LA BOMBA EDP FEM — 30 ml",
    marca: "CAROLINA HERRERA",
    preco: 455
  }),
  "CAROLINA HERRERA|LA BOMBA EDP FEM — 50 ml": Object.freeze({
    nome: "LA BOMBA EDP FEM — 50 ml",
    marca: "CAROLINA HERRERA",
    preco: 585
  }),
  "CAROLINA HERRERA|LA BOMBA EDP FEM — 80 ml": Object.freeze({
    nome: "LA BOMBA EDP FEM — 80 ml",
    marca: "CAROLINA HERRERA",
    preco: 715
  }),
  "CAROLINA HERRERA|LA BOMBA INTENSA EDP FEM — 30 ml": Object.freeze({
    nome: "LA BOMBA INTENSA EDP FEM — 30 ml",
    marca: "CAROLINA HERRERA",
    preco: 465
  }),
  "CAROLINA HERRERA|LA BOMBA INTENSA EDP FEM — 50 ml": Object.freeze({
    nome: "LA BOMBA INTENSA EDP FEM — 50 ml",
    marca: "CAROLINA HERRERA",
    preco: 619
  }),
  "CAROLINA HERRERA|LA BOMBA INTENSA EDP FEM — 80 ml": Object.freeze({
    nome: "LA BOMBA INTENSA EDP FEM — 80 ml",
    marca: "CAROLINA HERRERA",
    preco: 739
  }),
  "COACH|COACH GOLD EDP FEM — 30 ml": Object.freeze({
    nome: "COACH GOLD EDP FEM — 30 ml",
    marca: "COACH",
    preco: 320
  }),
  "COACH|COACH GOLD EDP FEM — 90 ml": Object.freeze({
    nome: "COACH GOLD EDP FEM — 90 ml",
    marca: "COACH",
    preco: 485
  }),
  "COACH|COACH WILD ROSE EDP FEM — 50 ml": Object.freeze({
    nome: "COACH WILD ROSE EDP FEM — 50 ml",
    marca: "COACH",
    preco: 419
  }),
  "COACH|COACH WOMAN EDP FEM — 30 ml": Object.freeze({
    nome: "COACH WOMAN EDP FEM — 30 ml",
    marca: "COACH",
    preco: 338
  }),
  "CHLOÉ|CHLOÉ EDP FEM — 50 ml": Object.freeze({
    nome: "CHLOÉ EDP FEM — 50 ml",
    marca: "CHLOÉ",
    preco: 539
  }),
  "CHLOÉ|CHLOÉ EDP FEM — 75 ml": Object.freeze({
    nome: "CHLOÉ EDP FEM — 75 ml",
    marca: "CHLOÉ",
    preco: 599
  }),
  "CHLOÉ|CHLOÉ INTENSE EDP FEM — 30 ml": Object.freeze({
    nome: "CHLOÉ INTENSE EDP FEM — 30 ml",
    marca: "CHLOÉ",
    preco: 429
  }),
  "CHLOÉ|CHLOÉ INTENSE EDP FEM — 50 ml": Object.freeze({
    nome: "CHLOÉ INTENSE EDP FEM — 50 ml",
    marca: "CHLOÉ",
    preco: 550
  }),
  "DOLCE & GABBANA|INTENSO EDP MASC — 200 ml": Object.freeze({
    nome: "INTENSO EDP MASC — 200 ml",
    marca: "DOLCE & GABBANA",
    preco: 805
  }),
  "DOLCE & GABBANA|THE ONE EDP FEM — 30 ml": Object.freeze({
    nome: "THE ONE EDP FEM — 30 ml",
    marca: "DOLCE & GABBANA",
    preco: 469
  }),
  "GIORGIO ARMANI|ACQUA DI GIO EDT MASC — 100 ml": Object.freeze({
    nome: "ACQUA DI GIO EDT MASC — 100 ml",
    marca: "GIORGIO ARMANI",
    preco: 515
  }),
  "GIORGIO ARMANI|ACQUA DI GIO EDP MASC — 100 ml": Object.freeze({
    nome: "ACQUA DI GIO EDP MASC — 100 ml",
    marca: "GIORGIO ARMANI",
    preco: 610
  }),
  "GIORGIO ARMANI|ACQUA DI GIO EDT MASC — 200 ml": Object.freeze({
    nome: "ACQUA DI GIO EDT MASC — 200 ml",
    marca: "GIORGIO ARMANI",
    preco: 696
  }),
  "GIORGIO ARMANI|ACQUA DI GIO INTENSE EDP MASC — 100 ml": Object.freeze({
    nome: "ACQUA DI GIO INTENSE EDP MASC — 100 ml",
    marca: "GIORGIO ARMANI",
    preco: 639
  }),
  "GIORGIO ARMANI|ACQUA DI GIO PARFUM — 200 ml": Object.freeze({
    nome: "ACQUA DI GIO PARFUM — 200 ml",
    marca: "GIORGIO ARMANI",
    preco: 905
  }),
  "GIORGIO ARMANI|ACQUA DI GIO PROFONDO EDP MASC — 200 ml": Object.freeze({
    nome: "ACQUA DI GIO PROFONDO EDP MASC — 200 ml",
    marca: "GIORGIO ARMANI",
    preco: 824
  }),
  "GIORGIO ARMANI|ACQUA DI GIO PROFONDO PARFUM MASC — 100 ml": Object.freeze({
    nome: "ACQUA DI GIO PROFONDO PARFUM MASC — 100 ml",
    marca: "GIORGIO ARMANI",
    preco: 665
  }),
  "GIORGIO ARMANI|ACQUA DI GIOIA EDP FEM — 100 ml": Object.freeze({
    nome: "ACQUA DI GIOIA EDP FEM — 100 ml",
    marca: "GIORGIO ARMANI",
    preco: 665
  }),
  "GIORGIO ARMANI|ACQUA DI GIOIA EDP FEM — 30 ml": Object.freeze({
    nome: "ACQUA DI GIOIA EDP FEM — 30 ml",
    marca: "GIORGIO ARMANI",
    preco: 399
  }),
  "GIORGIO ARMANI|ARMANI CODE EDP MASC — 50 ml": Object.freeze({
    nome: "ARMANI CODE EDP MASC — 50 ml",
    marca: "GIORGIO ARMANI",
    preco: 429
  }),
  "GIORGIO ARMANI|ARMANI CODE EDT MASC — 125 ml": Object.freeze({
    nome: "ARMANI CODE EDT MASC — 125 ml",
    marca: "GIORGIO ARMANI",
    preco: 595
  }),
  "GIORGIO ARMANI|ARMANI CODE EDT MASC — 200 ml": Object.freeze({
    nome: "ARMANI CODE EDT MASC — 200 ml",
    marca: "GIORGIO ARMANI",
    preco: 725
  }),
  "GIORGIO ARMANI|MY WAY EDP FEM — 30 ml": Object.freeze({
    nome: "MY WAY EDP FEM — 30 ml",
    marca: "GIORGIO ARMANI",
    preco: 435
  }),
  "GIORGIO ARMANI|MY WAY EDP FEM — 50 ml": Object.freeze({
    nome: "MY WAY EDP FEM — 50 ml",
    marca: "GIORGIO ARMANI",
    preco: 589
  }),
  "GIORGIO ARMANI|MY WAY EDP FEM (VALIDADE ATÉ 07/2027) — 90 ml": Object.freeze({
    nome: "MY WAY EDP FEM (VALIDADE ATÉ 07/2027) — 90 ml",
    marca: "GIORGIO ARMANI",
    preco: 629
  }),
  "GIORGIO ARMANI|POWER OF YOU EDP FEM — 30 ml": Object.freeze({
    nome: "POWER OF YOU EDP FEM — 30 ml",
    marca: "GIORGIO ARMANI",
    preco: 410
  }),
  "GIORGIO ARMANI|POWER OF YOU EDP FEM — 50 ml": Object.freeze({
    nome: "POWER OF YOU EDP FEM — 50 ml",
    marca: "GIORGIO ARMANI",
    preco: 549
  }),
  "GIORGIO ARMANI|SI EDP FEM — 100 ml": Object.freeze({
    nome: "SI EDP FEM — 100 ml",
    marca: "GIORGIO ARMANI",
    preco: 719
  }),
  "GIORGIO ARMANI|SI EDP FEM — 30 ml": Object.freeze({
    nome: "SI EDP FEM — 30 ml",
    marca: "GIORGIO ARMANI",
    preco: 449
  }),
  "GIORGIO ARMANI|SI EDP FEM — 50 ml": Object.freeze({
    nome: "SI EDP FEM — 50 ml",
    marca: "GIORGIO ARMANI",
    preco: 599
  }),
  "GIORGIO ARMANI|SI PASSIONE INTENSE EDP FEM — 100 ml": Object.freeze({
    nome: "SI PASSIONE INTENSE EDP FEM — 100 ml",
    marca: "GIORGIO ARMANI",
    preco: 789
  }),
  "GIVENCHY|ANGE OU DEMON EDP FEM — 30 ml": Object.freeze({
    nome: "ANGE OU DEMON EDP FEM — 30 ml",
    marca: "GIVENCHY",
    preco: 349
  }),
  "GIVENCHY|ANGE OU DEMON EDP FEM — 50 ml": Object.freeze({
    nome: "ANGE OU DEMON EDP FEM — 50 ml",
    marca: "GIVENCHY",
    preco: 479
  }),
  "GIVENCHY|AMARIGE EDP FEM — 100 ml": Object.freeze({
    nome: "AMARIGE EDP FEM — 100 ml",
    marca: "GIVENCHY",
    preco: 555
  }),
  "GIVENCHY|GENTLEMAN BOISSE EDP MASC — 100 ml": Object.freeze({
    nome: "GENTLEMAN BOISSE EDP MASC — 100 ml",
    marca: "GIVENCHY",
    preco: 525
  }),
  "GIVENCHY|GENTLEMAN EDP MASC — 100 ml": Object.freeze({
    nome: "GENTLEMAN EDP MASC — 100 ml",
    marca: "GIVENCHY",
    preco: 525
  }),
  "GIVENCHY|GENTLEMAN SOCIETY AMBREE EDP MASC — 100 ml": Object.freeze({
    nome: "GENTLEMAN SOCIETY AMBREE EDP MASC — 100 ml",
    marca: "GIVENCHY",
    preco: 565
  }),
  "GIVENCHY|GENTLEMAN SOCIETY SPORT EDP MASC — 100 ml": Object.freeze({
    nome: "GENTLEMAN SOCIETY SPORT EDP MASC — 100 ml",
    marca: "GIVENCHY",
    preco: 524
  }),
  "GIVENCHY|IRRESISTIBLE BODY LOTION — 200 ml": Object.freeze({
    nome: "IRRESISTIBLE BODY LOTION — 200 ml",
    marca: "GIVENCHY",
    preco: 335
  }),
  "GIVENCHY|IRRESISTIBLE EDP FEM — 35 ml": Object.freeze({
    nome: "IRRESISTIBLE EDP FEM — 35 ml",
    marca: "GIVENCHY",
    preco: 395
  }),
  "GIVENCHY|IRRESISTIBLE EDP FEM — 80 ml": Object.freeze({
    nome: "IRRESISTIBLE EDP FEM — 80 ml",
    marca: "GIVENCHY",
    preco: 560
  }),
  "GIVENCHY|IRRESISTIBLE NECTAR EDP FEM — 50 ml": Object.freeze({
    nome: "IRRESISTIBLE NECTAR EDP FEM — 50 ml",
    marca: "GIVENCHY",
    preco: 479
  }),
  "GIVENCHY|IRRESISTIBLE NECTAR EDP FEM — 80 ml": Object.freeze({
    nome: "IRRESISTIBLE NECTAR EDP FEM — 80 ml",
    marca: "GIVENCHY",
    preco: 555
  }),
  "GIVENCHY|L'INTERDIT EDP FEM — 50 ml": Object.freeze({
    nome: "L'INTERDIT EDP FEM — 50 ml",
    marca: "GIVENCHY",
    preco: 498
  }),
  "GIVENCHY|L'INTERDIT EDP FEM — 80 ml": Object.freeze({
    nome: "L'INTERDIT EDP FEM — 80 ml",
    marca: "GIVENCHY",
    preco: 579
  }),
  "GIVENCHY|L'INTERDIT PARFUM FEM — 50 ml": Object.freeze({
    nome: "L'INTERDIT PARFUM FEM — 50 ml",
    marca: "GIVENCHY",
    preco: 520
  }),
  "GUCCI|GUCCI FLORA GARDENIA INTENSE EDP FEM — 50 ml": Object.freeze({
    nome: "GUCCI FLORA GARDENIA INTENSE EDP FEM — 50 ml",
    marca: "GUCCI",
    preco: 549
  }),
  "GUCCI|GUCCI FLORA JASMINE EDP FEM — 100 ml": Object.freeze({
    nome: "GUCCI FLORA JASMINE EDP FEM — 100 ml",
    marca: "GUCCI",
    preco: 625
  }),
  "GUCCI|GUCCI FLORA MAGNÓLIA EDP FEM — 100 ml": Object.freeze({
    nome: "GUCCI FLORA MAGNÓLIA EDP FEM — 100 ml",
    marca: "GUCCI",
    preco: 625
  }),
  "GUCCI|GUCCI GUILTY ELIXIR EDP FEM — 60 ml": Object.freeze({
    nome: "GUCCI GUILTY ELIXIR EDP FEM — 60 ml",
    marca: "GUCCI",
    preco: 649
  }),
  "GUCCI|GUCCI GUILTY PARFUM MASC — 90 ml": Object.freeze({
    nome: "GUCCI GUILTY PARFUM MASC — 90 ml",
    marca: "GUCCI",
    preco: 679
  }),
  "HUGO BOSS|BOSS BOTTLED BEYOND EDP MASC — 100 ml": Object.freeze({
    nome: "BOSS BOTTLED BEYOND EDP MASC — 100 ml",
    marca: "HUGO BOSS",
    preco: 564
  }),
  "HUGO BOSS|BOSS STRIKING LAVENDER EDP MASC — 100 ml": Object.freeze({
    nome: "BOSS STRIKING LAVENDER EDP MASC — 100 ml",
    marca: "HUGO BOSS",
    preco: 545
  }),
  "HUGO BOSS|BOSS THE SCENT EDT MASC — 100 ml": Object.freeze({
    nome: "BOSS THE SCENT EDT MASC — 100 ml",
    marca: "HUGO BOSS",
    preco: 475
  }),
  "HUGO BOSS|BOSS THE SCENT FOR HER EDP FEM — 100 ml": Object.freeze({
    nome: "BOSS THE SCENT FOR HER EDP FEM — 100 ml",
    marca: "HUGO BOSS",
    preco: 555
  }),
  "HUGO BOSS|BOSS THE SCENT MAGNETIC EDP MASC — 100 ml": Object.freeze({
    nome: "BOSS THE SCENT MAGNETIC EDP MASC — 100 ml",
    marca: "HUGO BOSS",
    preco: 499
  }),
  "HUGO BOSS|HUGO JUST DIFFERENT EDT MASC — 75 ml": Object.freeze({
    nome: "HUGO JUST DIFFERENT EDT MASC — 75 ml",
    marca: "HUGO BOSS",
    preco: 365
  }),
  "ISSEY MIYAKE|COFFRET ISSEY MIYAKE EDT FEM 50ML + LOÇÃO 50ML + SHOWER GEL 50ML — 50 ml": Object.freeze({
    nome: "COFFRET ISSEY MIYAKE EDT FEM 50ML + LOÇÃO 50ML + SHOWER GEL 50ML — 50 ml",
    marca: "ISSEY MIYAKE",
    preco: 499
  }),
  "ISSEY MIYAKE|COFFRET ISSEY MIYAKE EDT MASC 75ML + SHOWER GEL 50ML — 75 ml": Object.freeze({
    nome: "COFFRET ISSEY MIYAKE EDT MASC 75ML + SHOWER GEL 50ML — 75 ml",
    marca: "ISSEY MIYAKE",
    preco: 489
  }),
  "ISSEY MIYAKE|L'EAU D'ISSEY EDT MASC — 125 ml": Object.freeze({
    nome: "L'EAU D'ISSEY EDT MASC — 125 ml",
    marca: "ISSEY MIYAKE",
    preco: 578
  }),
  "JEAN PAUL GAULTIER|COFFRET SCANDAL EDP FEM 80ML + 20ML — 80 ml": Object.freeze({
    nome: "COFFRET SCANDAL EDP FEM 80ML + 20ML — 80 ml",
    marca: "JEAN PAUL GAULTIER",
    preco: 649
  }),
  "JEAN PAUL GAULTIER|LE BEAU NARCISSE EDP MASC — 125 ml": Object.freeze({
    nome: "LE BEAU NARCISSE EDP MASC — 125 ml",
    marca: "JEAN PAUL GAULTIER",
    preco: 639
  }),
  "JEAN PAUL GAULTIER|LE MALE ELIXIR EDP MASC — 125 ml": Object.freeze({
    nome: "LE MALE ELIXIR EDP MASC — 125 ml",
    marca: "JEAN PAUL GAULTIER",
    preco: 619
  }),
  "JEAN PAUL GAULTIER|SCANDAL ABSOLU EDP FEM — 50 ml": Object.freeze({
    nome: "SCANDAL ABSOLU EDP FEM — 50 ml",
    marca: "JEAN PAUL GAULTIER",
    preco: 625
  }),
  "JEAN PAUL GAULTIER|SCANDAL INTENSE EDP FEM — 80 ml": Object.freeze({
    nome: "SCANDAL INTENSE EDP FEM — 80 ml",
    marca: "JEAN PAUL GAULTIER",
    preco: 709
  }),
  "JEAN PAUL GAULTIER|SCANDAL INTENSE EDP MASC — 100 ml": Object.freeze({
    nome: "SCANDAL INTENSE EDP MASC — 100 ml",
    marca: "JEAN PAUL GAULTIER",
    preco: 639
  }),
  "JEAN PAUL GAULTIER|SCANDAL INTENSE EDP MASC — 150 ml": Object.freeze({
    nome: "SCANDAL INTENSE EDP MASC — 150 ml",
    marca: "JEAN PAUL GAULTIER",
    preco: 755
  }),
  "JOLI|JOLI PARADIS EDP FEM — 100 ml": Object.freeze({
    nome: "JOLI PARADIS EDP FEM — 100 ml",
    marca: "JOLI",
    preco: 240
  }),
  "KENZO|FLOWER BY KENZO EDP FEM — 100 ml": Object.freeze({
    nome: "FLOWER BY KENZO EDP FEM — 100 ml",
    marca: "KENZO",
    preco: 520
  }),
  "KENZO|FLOWER BY KENZO EDP FEM — 30 ml": Object.freeze({
    nome: "FLOWER BY KENZO EDP FEM — 30 ml",
    marca: "KENZO",
    preco: 335
  }),
  "KENZO|FLOWER BY KENZO EDP FEM — 50 ml": Object.freeze({
    nome: "FLOWER BY KENZO EDP FEM — 50 ml",
    marca: "KENZO",
    preco: 442
  }),
  "KENZO|FLOWER LE ROUGE EDP FEM — 100 ml": Object.freeze({
    nome: "FLOWER LE ROUGE EDP FEM — 100 ml",
    marca: "KENZO",
    preco: 549
  }),
  "KENZO|FLOWER LE ROUGE EDP FEM — 30 ml": Object.freeze({
    nome: "FLOWER LE ROUGE EDP FEM — 30 ml",
    marca: "KENZO",
    preco: 339
  }),
  "KENZO|KENZO JUNGLE EDP FEM — 30 ml": Object.freeze({
    nome: "KENZO JUNGLE EDP FEM — 30 ml",
    marca: "KENZO",
    preco: 319
  }),
  "KENZO|LEAU AMBREE EDP FEM — 30 ml": Object.freeze({
    nome: "LEAU AMBREE EDP FEM — 30 ml",
    marca: "KENZO",
    preco: 279
  }),
  "KENZO|LEAU AMBREE EDP FEM — 100 ml": Object.freeze({
    nome: "LEAU AMBREE EDP FEM — 100 ml",
    marca: "KENZO",
    preco: 439
  }),
  "LANCÔME|IDOLE BODY CREAM — 200 ml": Object.freeze({
    nome: "IDOLE BODY CREAM — 200 ml",
    marca: "LANCÔME",
    preco: 385
  }),
  "LANCÔME|IDOLE BODY LOTION POP UP — 200 ml": Object.freeze({
    nome: "IDOLE BODY LOTION POP UP — 200 ml",
    marca: "LANCÔME",
    preco: 339
  }),
  "LANCÔME|IDOLE EDP FEM — 100 ml": Object.freeze({
    nome: "IDOLE EDP FEM — 100 ml",
    marca: "LANCÔME",
    preco: 649
  }),
  "LANCÔME|LA VIE EST BELLE BODY LOTION — 200 ml": Object.freeze({
    nome: "LA VIE EST BELLE BODY LOTION — 200 ml",
    marca: "LANCÔME",
    preco: 419
  }),
  "LANCÔME|LA VIE EST BELLE EDP FEM — 100 ml": Object.freeze({
    nome: "LA VIE EST BELLE EDP FEM — 100 ml",
    marca: "LANCÔME",
    preco: 619
  }),
  "LANCÔME|LA VIE EST BELLE EDP FEM — 150 ml": Object.freeze({
    nome: "LA VIE EST BELLE EDP FEM — 150 ml",
    marca: "LANCÔME",
    preco: 855
  }),
  "LANCÔME|LA VIE EST BELLE EDP FEM — 50 ml": Object.freeze({
    nome: "LA VIE EST BELLE EDP FEM — 50 ml",
    marca: "LANCÔME",
    preco: 559
  }),
  "LANCÔME|LA VIE EST BELLE EDP FEM — 30 ml": Object.freeze({
    nome: "LA VIE EST BELLE EDP FEM — 30 ml",
    marca: "LANCÔME",
    preco: 405
  }),
  "LANCÔME|LA VIE EST BELLE ROSE EXTRAORDINAIRE EDP FEM — 100 ml": Object.freeze({
    nome: "LA VIE EST BELLE ROSE EXTRAORDINAIRE EDP FEM — 100 ml",
    marca: "LANCÔME",
    preco: 718
  }),
  "LANCÔME|LA VIE EST BELLE VERRY CHERRY EDP FEM — 100 ml": Object.freeze({
    nome: "LA VIE EST BELLE VERRY CHERRY EDP FEM — 100 ml",
    marca: "LANCÔME",
    preco: 839
  }),
  "LANCÔME|LA VIE EST BELLE VERRY CHERRY EDP FEM — 30 ml": Object.freeze({
    nome: "LA VIE EST BELLE VERRY CHERRY EDP FEM — 30 ml",
    marca: "LANCÔME",
    preco: 465
  }),
  "LANCÔME|LA VIE EST BELLE VERRY CHERRY EDP FEM — 50 ml": Object.freeze({
    nome: "LA VIE EST BELLE VERRY CHERRY EDP FEM — 50 ml",
    marca: "LANCÔME",
    preco: 655
  }),
  "LANCÔME|TRESOR LA NUIT EDP FEM — 100 ml": Object.freeze({
    nome: "TRESOR LA NUIT EDP FEM — 100 ml",
    marca: "LANCÔME",
    preco: 755
  }),
  "LANCÔME|TRESOR LA NUIT EDP FEM — 30 ml": Object.freeze({
    nome: "TRESOR LA NUIT EDP FEM — 30 ml",
    marca: "LANCÔME",
    preco: 499
  }),
  "LANCÔME|TRESOR LA NUIT EDP FEM — 50 ml": Object.freeze({
    nome: "TRESOR LA NUIT EDP FEM — 50 ml",
    marca: "LANCÔME",
    preco: 652
  }),
  "MERCEDES-BENZ|SIGN POWER EDP MASC — 100 ml": Object.freeze({
    nome: "SIGN POWER EDP MASC — 100 ml",
    marca: "MERCEDES-BENZ",
    preco: 369
  }),
  "MONT BLANC|EXPLORER EDP MASC — 30 ml": Object.freeze({
    nome: "EXPLORER EDP MASC — 30 ml",
    marca: "MONT BLANC",
    preco: 369
  }),
  "MONT BLANC|LEGEND ELIXIR PARFUM MASC — 30 ml": Object.freeze({
    nome: "LEGEND ELIXIR PARFUM MASC — 30 ml",
    marca: "MONT BLANC",
    preco: 375
  }),
  "MONT BLANC|LEGEND ELIXIR PARFUM MASC — 50 ml": Object.freeze({
    nome: "LEGEND ELIXIR PARFUM MASC — 50 ml",
    marca: "MONT BLANC",
    preco: 455
  }),
  "MUGLER|ANGEL NOVA EDP FEM — 25 ml": Object.freeze({
    nome: "ANGEL NOVA EDP FEM — 25 ml",
    marca: "MUGLER",
    preco: 525
  }),
  "MUGLER|ANGEL NOVA EDP FEM — 100 ml": Object.freeze({
    nome: "ANGEL NOVA EDP FEM — 100 ml",
    marca: "MUGLER",
    preco: 865
  }),
  "MUGLER|ANGEL STELLAR EDP FEM — 25 ml": Object.freeze({
    nome: "ANGEL STELLAR EDP FEM — 25 ml",
    marca: "MUGLER",
    preco: 525
  }),
  "MUGLER|ANGEL STELLAR EDP FEM — 100 ml": Object.freeze({
    nome: "ANGEL STELLAR EDP FEM — 100 ml",
    marca: "MUGLER",
    preco: 865
  }),
  "PRADA|LUNA ROSSA CARBON EDT MASC — 100 ml": Object.freeze({
    nome: "LUNA ROSSA CARBON EDT MASC — 100 ml",
    marca: "PRADA",
    preco: 779
  }),
  "PRADA|LUNA ROSSA CARBON EDT MASC — 150 ml": Object.freeze({
    nome: "LUNA ROSSA CARBON EDT MASC — 150 ml",
    marca: "PRADA",
    preco: 909
  }),
  "PRADA|PARADIGME EDP MASC — 50 ml": Object.freeze({
    nome: "PARADIGME EDP MASC — 50 ml",
    marca: "PRADA",
    preco: 649
  }),
  "PRADA|PARADOXE EDP FEM — 30 ml": Object.freeze({
    nome: "PARADOXE EDP FEM — 30 ml",
    marca: "PRADA",
    preco: 525
  }),
  "PRADA|PARADOXE EDP FEM — 50 ml": Object.freeze({
    nome: "PARADOXE EDP FEM — 50 ml",
    marca: "PRADA",
    preco: 675
  }),
  "PRADA|PARADOXE INTENSE EDP FEM — 50 ml": Object.freeze({
    nome: "PARADOXE INTENSE EDP FEM — 50 ml",
    marca: "PRADA",
    preco: 715
  }),
  "RABANNE|1 MILLION ELIXIR EDP MASC — 100 ml": Object.freeze({
    nome: "1 MILLION ELIXIR EDP MASC — 100 ml",
    marca: "RABANNE",
    preco: 635
  }),
  "RABANNE|1 MILLION ELIXIR EDP MASC — 200 ml": Object.freeze({
    nome: "1 MILLION ELIXIR EDP MASC — 200 ml",
    marca: "RABANNE",
    preco: 829
  }),
  "RABANNE|1 MILLION PARFUM MASC — 100 ml": Object.freeze({
    nome: "1 MILLION PARFUM MASC — 100 ml",
    marca: "RABANNE",
    preco: 619
  }),
  "RABANNE|1 MILLION PARFUM MASC — 200 ml": Object.freeze({
    nome: "1 MILLION PARFUM MASC — 200 ml",
    marca: "RABANNE",
    preco: 759
  }),
  "RABANNE|COFFRET 1 MILLION EDT MASC 50ML + SHOWER GEL — 50 ml": Object.freeze({
    nome: "COFFRET 1 MILLION EDT MASC 50ML + SHOWER GEL — 50 ml",
    marca: "RABANNE",
    preco: 465
  }),
  "RABANNE|FAME EDP FEM — 30 ml": Object.freeze({
    nome: "FAME EDP FEM — 30 ml",
    marca: "RABANNE",
    preco: 425
  }),
  "RABANNE|FAME EDP FEM — 50 ml": Object.freeze({
    nome: "FAME EDP FEM — 50 ml",
    marca: "RABANNE",
    preco: 565
  }),
  "RABANNE|INVICTUS EDT MASC — 100 ml": Object.freeze({
    nome: "INVICTUS EDT MASC — 100 ml",
    marca: "RABANNE",
    preco: 500
  }),
  "RABANNE|INVICTUS EDT MASC — 200 ml": Object.freeze({
    nome: "INVICTUS EDT MASC — 200 ml",
    marca: "RABANNE",
    preco: 715
  }),
  "RABANNE|INVICTUS ELIXIR PARFUM MASC — 100 ml": Object.freeze({
    nome: "INVICTUS ELIXIR PARFUM MASC — 100 ml",
    marca: "RABANNE",
    preco: 645
  }),
  "RABANNE|INVICTUS ELIXIR PARFUM MASC — 200 ml": Object.freeze({
    nome: "INVICTUS ELIXIR PARFUM MASC — 200 ml",
    marca: "RABANNE",
    preco: 799
  }),
  "RABANNE|INVICTUS ELIXIR PARFUM MASC — 50 ml": Object.freeze({
    nome: "INVICTUS ELIXIR PARFUM MASC — 50 ml",
    marca: "RABANNE",
    preco: 543
  }),
  "RABANNE|INVICTUS VICTORY ABSOLU EDP MASC — 100 ml": Object.freeze({
    nome: "INVICTUS VICTORY ABSOLU EDP MASC — 100 ml",
    marca: "RABANNE",
    preco: 669
  }),
  "RABANNE|INVICTUS VICTORY EDP MASC — 100 ml": Object.freeze({
    nome: "INVICTUS VICTORY EDP MASC — 100 ml",
    marca: "RABANNE",
    preco: 610
  }),
  "RABANNE|INVICTUS VICTORY EDP MASC — 200 ml": Object.freeze({
    nome: "INVICTUS VICTORY EDP MASC — 200 ml",
    marca: "RABANNE",
    preco: 749
  }),
  "RABANNE|INVICTUS VICTORY ELIXIR PARFUM MASC — 100 ml": Object.freeze({
    nome: "INVICTUS VICTORY ELIXIR PARFUM MASC — 100 ml",
    marca: "RABANNE",
    preco: 635
  }),
  "RABANNE|INVICTUS VICTORY ELIXIR PARFUM MASC — 200 ml": Object.freeze({
    nome: "INVICTUS VICTORY ELIXIR PARFUM MASC — 200 ml",
    marca: "RABANNE",
    preco: 789
  }),
  "RABANNE|MILLION GOLD EDP INTENSE MASC — 100 ml": Object.freeze({
    nome: "MILLION GOLD EDP INTENSE MASC — 100 ml",
    marca: "RABANNE",
    preco: 599
  }),
  "RABANNE|MILLION GOLD ELIXIR EDP MASC — 100 ml": Object.freeze({
    nome: "MILLION GOLD ELIXIR EDP MASC — 100 ml",
    marca: "RABANNE",
    preco: 650
  }),
  "RABANNE|MILLION GOLD ELIXIR EDP MASC — 200 ml": Object.freeze({
    nome: "MILLION GOLD ELIXIR EDP MASC — 200 ml",
    marca: "RABANNE",
    preco: 839
  }),
  "RABANNE|MILLION GOLD PARFUM FEM — 30 ml": Object.freeze({
    nome: "MILLION GOLD PARFUM FEM — 30 ml",
    marca: "RABANNE",
    preco: 460
  }),
  "RABANNE|MILLION GOLD PARFUM FEM — 50 ml": Object.freeze({
    nome: "MILLION GOLD PARFUM FEM — 50 ml",
    marca: "RABANNE",
    preco: 615
  }),
  "RABANNE|OLYMPEA ELIXIR EDP FEM — 30 ml": Object.freeze({
    nome: "OLYMPEA ELIXIR EDP FEM — 30 ml",
    marca: "RABANNE",
    preco: 475
  }),
  "RABANNE|OLYMPEA ELIXIR EDP FEM — 50 ml": Object.freeze({
    nome: "OLYMPEA ELIXIR EDP FEM — 50 ml",
    marca: "RABANNE",
    preco: 588
  }),
  "RABANNE|OLYMPEA ELIXIR EDP FEM — 80 ml": Object.freeze({
    nome: "OLYMPEA ELIXIR EDP FEM — 80 ml",
    marca: "RABANNE",
    preco: 699
  }),
  "RABANNE|OLYMPEA FLORA EDP FEM — 50 ml": Object.freeze({
    nome: "OLYMPEA FLORA EDP FEM — 50 ml",
    marca: "RABANNE",
    preco: 515
  }),
  "RABANNE|PACO RABANNE EDT MASC (CAIXA VERDE) — 100 ml": Object.freeze({
    nome: "PACO RABANNE EDT MASC (CAIXA VERDE) — 100 ml",
    marca: "RABANNE",
    preco: 428
  }),
  "RABANNE|PHANTOM EDT MASC — 100 ml": Object.freeze({
    nome: "PHANTOM EDT MASC — 100 ml",
    marca: "RABANNE",
    preco: 549
  }),
  "RABANNE|PHANTOM ELIXIR EDP MASC — 100 ml": Object.freeze({
    nome: "PHANTOM ELIXIR EDP MASC — 100 ml",
    marca: "RABANNE",
    preco: 619
  }),
  "RABANNE|PHANTOM ELIXIR EDP MASC — 150 ml": Object.freeze({
    nome: "PHANTOM ELIXIR EDP MASC — 150 ml",
    marca: "RABANNE",
    preco: 729
  }),
  "RABANNE|PHANTOM IN RED PARFUM ELIXIR MASC — 50 ml": Object.freeze({
    nome: "PHANTOM IN RED PARFUM ELIXIR MASC — 50 ml",
    marca: "RABANNE",
    preco: 469
  }),
  "RABANNE|PHANTOM PARFUM MASC — 150 ml": Object.freeze({
    nome: "PHANTOM PARFUM MASC — 150 ml",
    marca: "RABANNE",
    preco: 755
  }),
  "RABANNE|PURE XS EDP FEM — 50 ml": Object.freeze({
    nome: "PURE XS EDP FEM — 50 ml",
    marca: "RABANNE",
    preco: 459
  }),
  "RALPH LAUREN|POLO BLACK EDT MASC — 125 ml": Object.freeze({
    nome: "POLO BLACK EDT MASC — 125 ml",
    marca: "RALPH LAUREN",
    preco: 575
  }),
  "RALPH LAUREN|POLO BLUE EDP MASC — 125 ml": Object.freeze({
    nome: "POLO BLUE EDP MASC — 125 ml",
    marca: "RALPH LAUREN",
    preco: 610
  }),
  "RALPH LAUREN|POLO BLUE EDT MASC — 125 ml": Object.freeze({
    nome: "POLO BLUE EDT MASC — 125 ml",
    marca: "RALPH LAUREN",
    preco: 569
  }),
  "RALPH LAUREN|POLO BLUE EDT MASC — 200 ml": Object.freeze({
    nome: "POLO BLUE EDT MASC — 200 ml",
    marca: "RALPH LAUREN",
    preco: 705
  }),
  "RALPH LAUREN|POLO EDT MASC — 125 ml": Object.freeze({
    nome: "POLO EDT MASC — 125 ml",
    marca: "RALPH LAUREN",
    preco: 575
  }),
  "RALPH LAUREN|POLO SPORT EDT MASC (NOVA EMBALAGEM E VOLUMETRIA) — 100 ml": Object.freeze({
    nome: "POLO SPORT EDT MASC (NOVA EMBALAGEM E VOLUMETRIA) — 100 ml",
    marca: "RALPH LAUREN",
    preco: 355
  }),
  "RALPH LAUREN|RALPH'S CLUB EDP MASC — 100 ml": Object.freeze({
    nome: "RALPH'S CLUB EDP MASC — 100 ml",
    marca: "RALPH LAUREN",
    preco: 599
  }),
  "TOMMY HILFIGER|TOMMY EDT MASC — 100 ml": Object.freeze({
    nome: "TOMMY EDT MASC — 100 ml",
    marca: "TOMMY HILFIGER",
    preco: 419
  }),
  "TOMMY HILFIGER|TOMMY GIRL EDT FEM — 30 ml": Object.freeze({
    nome: "TOMMY GIRL EDT FEM — 30 ml",
    marca: "TOMMY HILFIGER",
    preco: 238
  }),
  "TOMMY HILFIGER|TOMMY GIRL EDT FEM — 50 ml": Object.freeze({
    nome: "TOMMY GIRL EDT FEM — 50 ml",
    marca: "TOMMY HILFIGER",
    preco: 342
  }),
  "TOMMY HILFIGER|TOMMY GIRL EDT FEM — 200 ml": Object.freeze({
    nome: "TOMMY GIRL EDT FEM — 200 ml",
    marca: "TOMMY HILFIGER",
    preco: 458
  }),
  "TOMMY HILFIGER|TOMMY GIRL NEW YORK EDT FEM — 100 ml": Object.freeze({
    nome: "TOMMY GIRL NEW YORK EDT FEM — 100 ml",
    marca: "TOMMY HILFIGER",
    preco: 419
  }),
  "TOMMY HILFIGER|TOMMY NEW YORK EDT MASC — 100 ml": Object.freeze({
    nome: "TOMMY NEW YORK EDT MASC — 100 ml",
    marca: "TOMMY HILFIGER",
    preco: 419
  }),
  "YVES SAINT LAURENT|KOUROS EDT MASC — 100 ml": Object.freeze({
    nome: "KOUROS EDT MASC — 100 ml",
    marca: "YVES SAINT LAURENT",
    preco: 485
  }),
  "YVES SAINT LAURENT|LIBRE BERRY CRUSH EDP FEM — 30 ml": Object.freeze({
    nome: "LIBRE BERRY CRUSH EDP FEM — 30 ml",
    marca: "YVES SAINT LAURENT",
    preco: 548
  }),
  "YVES SAINT LAURENT|LIBRE BERRY CRUSH EDP FEM — 50 ml": Object.freeze({
    nome: "LIBRE BERRY CRUSH EDP FEM — 50 ml",
    marca: "YVES SAINT LAURENT",
    preco: 715
  }),
  "YVES SAINT LAURENT|LIBRE EDT FEM — 50 ml": Object.freeze({
    nome: "LIBRE EDT FEM — 50 ml",
    marca: "YVES SAINT LAURENT",
    preco: 639
  }),
  "YVES SAINT LAURENT|LIBRE INTENSE EDP FEM — 30 ml": Object.freeze({
    nome: "LIBRE INTENSE EDP FEM — 30 ml",
    marca: "YVES SAINT LAURENT",
    preco: 540
  }),
  "YVES SAINT LAURENT|LIBRE INTENSE EDP FEM — 50 ml": Object.freeze({
    nome: "LIBRE INTENSE EDP FEM — 50 ml",
    marca: "YVES SAINT LAURENT",
    preco: 715
  }),
  "YVES SAINT LAURENT|MON PARIS EDP FEM — 30 ml": Object.freeze({
    nome: "MON PARIS EDP FEM — 30 ml",
    marca: "YVES SAINT LAURENT",
    preco: 489
  }),
  "YVES SAINT LAURENT|MON PARIS EDP FEM — 50 ml": Object.freeze({
    nome: "MON PARIS EDP FEM — 50 ml",
    marca: "YVES SAINT LAURENT",
    preco: 655
  }),
  "YVES SAINT LAURENT|MYSLF EDP MASC — 60 ml": Object.freeze({
    nome: "MYSLF EDP MASC — 60 ml",
    marca: "YVES SAINT LAURENT",
    preco: 629
  }),
  "YVES SAINT LAURENT|MYSLF LE PARFUM MASC — 100 ml": Object.freeze({
    nome: "MYSLF LE PARFUM MASC — 100 ml",
    marca: "YVES SAINT LAURENT",
    preco: 889
  }),
  "YVES SAINT LAURENT|Y EDT MASC — 100 ml": Object.freeze({
    nome: "Y EDT MASC — 100 ml",
    marca: "YVES SAINT LAURENT",
    preco: 640
  }),
  "YVES SAINT LAURENT|Y INTENSE MASC — 100 ml": Object.freeze({
    nome: "Y INTENSE MASC — 100 ml",
    marca: "YVES SAINT LAURENT",
    preco: 755
  }),
  "YVES SAINT LAURENT|Y LE PARFUM MASC — 100 ml": Object.freeze({
    nome: "Y LE PARFUM MASC — 100 ml",
    marca: "YVES SAINT LAURENT",
    preco: 820
  }),
  "Lattafa|Fakhar Lattafa Black": Object.freeze({
    nome: "Fakhar Lattafa Black",
    marca: "Lattafa",
    preco: 229,
    categoria: "Árabes",
    origem: "catálogo anterior preservado"
  }),
  "Lattafa|Asad (Tradicional)": Object.freeze({
    nome: "Asad (Tradicional)",
    marca: "Lattafa",
    preco: 229,
    categoria: "Árabes",
    origem: "catálogo anterior preservado"
  }),
  "Afnan|9 PM": Object.freeze({
    nome: "9 PM",
    marca: "Afnan",
    preco: 229,
    categoria: "Árabes",
    origem: "catálogo anterior preservado"
  }),
  "Lattafa|Asad Elixir": Object.freeze({
    nome: "Asad Elixir",
    marca: "Lattafa",
    preco: 229,
    categoria: "Árabes",
    origem: "catálogo anterior preservado"
  }),
  "French Avenue|Vulcan Feu": Object.freeze({
    nome: "Vulcan Feu",
    marca: "French Avenue",
    preco: 229,
    categoria: "Árabes",
    origem: "catálogo anterior preservado"
  }),
  "French Avenue|Liquid Brun": Object.freeze({
    nome: "Liquid Brun",
    marca: "French Avenue",
    preco: 229,
    categoria: "Árabes",
    origem: "catálogo anterior preservado"
  }),
  "Armaf|Club de Nuit Intense Man": Object.freeze({
    nome: "Club de Nuit Intense Man",
    marca: "Armaf",
    preco: 229,
    categoria: "Árabes",
    origem: "catálogo anterior preservado"
  }),
  "Armaf|Club de Nuit Iconic": Object.freeze({
    nome: "Club de Nuit Iconic",
    marca: "Armaf",
    preco: 229,
    categoria: "Árabes",
    origem: "catálogo anterior preservado"
  }),
  "Armaf|Club de Nuit Urban Man Elixir": Object.freeze({
    nome: "Club de Nuit Urban Man Elixir",
    marca: "Armaf",
    preco: 229,
    categoria: "Árabes",
    origem: "catálogo anterior preservado"
  }),
  "AFNAN|SUPREMACY COLLECTORS AFNAN — 100 ml": Object.freeze({
    nome: "SUPREMACY COLLECTORS AFNAN — 100 ml",
    marca: "AFNAN",
    preco: 489,
    linhaPlanilha: 2,
    categoria: "Árabes"
  }),
  "AFNAN|KIT 9PM REBEL 3PCS AFNAN": Object.freeze({
    nome: "KIT 9PM REBEL 3PCS AFNAN",
    marca: "AFNAN",
    preco: 450,
    linhaPlanilha: 3,
    categoria: "Árabes"
  }),
  "AFNAN|NIGHT OUT 9PM AFNAN — 100 ml": Object.freeze({
    nome: "NIGHT OUT 9PM AFNAN — 100 ml",
    marca: "AFNAN",
    preco: 419,
    linhaPlanilha: 4,
    categoria: "Árabes"
  }),
  "AFNAN|REBEL 9PM AFNAN — 100 ml": Object.freeze({
    nome: "REBEL 9PM AFNAN — 100 ml",
    marca: "AFNAN",
    preco: 379,
    linhaPlanilha: 5,
    categoria: "Árabes"
  }),
  "AFNAN|9AM DIVE AFNAN — 150 ml": Object.freeze({
    nome: "9AM DIVE AFNAN — 150 ml",
    marca: "AFNAN",
    preco: 360,
    linhaPlanilha: 6,
    categoria: "Árabes"
  }),
  "AFNAN|9PM ELIXIR MASCULINO AFNAN — 100 ml": Object.freeze({
    nome: "9PM ELIXIR MASCULINO AFNAN — 100 ml",
    marca: "AFNAN",
    preco: 350,
    linhaPlanilha: 7,
    categoria: "Árabes"
  }),
  "AFNAN|9AM POUR FEMME AFNAN — 100 ml": Object.freeze({
    nome: "9AM POUR FEMME AFNAN — 100 ml",
    marca: "AFNAN",
    preco: 320,
    linhaPlanilha: 8,
    categoria: "Árabes"
  }),
  "AFNAN|9AM DIVE AFNAN UNISSEX — 100 ml": Object.freeze({
    nome: "9AM DIVE AFNAN UNISSEX — 100 ml",
    marca: "AFNAN",
    preco: 310,
    linhaPlanilha: 9,
    categoria: "Árabes"
  }),
  "AFNAN|9PM POUR FEMME AFNAN — 100 ml": Object.freeze({
    nome: "9PM POUR FEMME AFNAN — 100 ml",
    marca: "AFNAN",
    preco: 310,
    linhaPlanilha: 10,
    categoria: "Árabes"
  }),
  "AL WATANIAH|AL WATANIAH ELIXIR ATTAR AL WESAL — 100 ml": Object.freeze({
    nome: "AL WATANIAH ELIXIR ATTAR AL WESAL — 100 ml",
    marca: "AL WATANIAH",
    preco: 329,
    linhaPlanilha: 11,
    categoria: "Árabes"
  }),
  "AL WATANIAH|AL WATANIAH GARDENIA SHAGAF AL WARD — 100 ml": Object.freeze({
    nome: "AL WATANIAH GARDENIA SHAGAF AL WARD — 100 ml",
    marca: "AL WATANIAH",
    preco: 329,
    linhaPlanilha: 12,
    categoria: "Árabes"
  }),
  "AL WATANIAH|AL DAIEM AL WATANIAH — 75 ml": Object.freeze({
    nome: "AL DAIEM AL WATANIAH — 75 ml",
    marca: "AL WATANIAH",
    preco: 310,
    linhaPlanilha: 13,
    categoria: "Árabes"
  }),
  "AL WATANIAH|SABAH AL WARD VALENTINE AL WATANIAH — 100 ml": Object.freeze({
    nome: "SABAH AL WARD VALENTINE AL WATANIAH — 100 ml",
    marca: "AL WATANIAH",
    preco: 279,
    linhaPlanilha: 14,
    categoria: "Árabes"
  }),
  "AL WATANIAH|ATTAR AL WESAL AL WATANIAH — 100 ml": Object.freeze({
    nome: "ATTAR AL WESAL AL WATANIAH — 100 ml",
    marca: "AL WATANIAH",
    preco: 269,
    linhaPlanilha: 15,
    categoria: "Árabes"
  }),
  "AL WATANIAH|SABAH DELILAH AL WARD AL WATANIAH — 100 ml": Object.freeze({
    nome: "SABAH DELILAH AL WARD AL WATANIAH — 100 ml",
    marca: "AL WATANIAH",
    preco: 269,
    linhaPlanilha: 16,
    categoria: "Árabes"
  }),
  "AL WATANIAH|WATANI PINK AL WATANIAH — 100 ml": Object.freeze({
    nome: "WATANI PINK AL WATANIAH — 100 ml",
    marca: "AL WATANIAH",
    preco: 269,
    linhaPlanilha: 17,
    categoria: "Árabes"
  }),
  "AL WATANIAH|SABAH AL WARD FEMININO AL WATANIAH — 100 ml": Object.freeze({
    nome: "SABAH AL WARD FEMININO AL WATANIAH — 100 ml",
    marca: "AL WATANIAH",
    preco: 259,
    linhaPlanilha: 18,
    categoria: "Árabes"
  }),
  "AL WATANIAH|AL WATANIAH EQAAB — 100 ml": Object.freeze({
    nome: "AL WATANIAH EQAAB — 100 ml",
    marca: "AL WATANIAH",
    preco: 250,
    linhaPlanilha: 19,
    categoria: "Árabes"
  }),
  "AL WATANIAH|OUD MISTERY INTENSE AL WATANIAH — 100 ml": Object.freeze({
    nome: "OUD MISTERY INTENSE AL WATANIAH — 100 ml",
    marca: "AL WATANIAH",
    preco: 249,
    linhaPlanilha: 20,
    categoria: "Árabes"
  }),
  "AL WATANIAH|SHAGAF AL WARD FEMININO AL WATANIAH — 100 ml": Object.freeze({
    nome: "SHAGAF AL WARD FEMININO AL WATANIAH — 100 ml",
    marca: "AL WATANIAH",
    preco: 249,
    linhaPlanilha: 21,
    categoria: "Árabes"
  }),
  "AL WATANIAH|WATANI AL WATANIAH FEMININO — 100 ml": Object.freeze({
    nome: "WATANI AL WATANIAH FEMININO — 100 ml",
    marca: "AL WATANIAH",
    preco: 249,
    linhaPlanilha: 22,
    categoria: "Árabes"
  }),
  "AL WATANIAH|TAHAANI AL WATANIAH — 100 ml": Object.freeze({
    nome: "TAHAANI AL WATANIAH — 100 ml",
    marca: "AL WATANIAH",
    preco: 240,
    linhaPlanilha: 23,
    categoria: "Árabes"
  }),
  "AL WATANIAH|AMEERATI UNISSEX AL WATANIAH — 100 ml": Object.freeze({
    nome: "AMEERATI UNISSEX AL WATANIAH — 100 ml",
    marca: "AL WATANIAH",
    preco: 239,
    linhaPlanilha: 24,
    categoria: "Árabes"
  }),
  "AL WATANIAH|DURRAT AL AROOS FEMININO AL WATANIAH — 85 ml": Object.freeze({
    nome: "DURRAT AL AROOS FEMININO AL WATANIAH — 85 ml",
    marca: "AL WATANIAH",
    preco: 229,
    linhaPlanilha: 25,
    categoria: "Árabes"
  }),
  "AL WATANIAH|OLEO AMEERATI AL WATANIAH — 12 ml": Object.freeze({
    nome: "OLEO AMEERATI AL WATANIAH — 12 ml",
    marca: "AL WATANIAH",
    preco: 229,
    linhaPlanilha: 26,
    categoria: "Árabes"
  }),
  "AL WATANIAH|OLEO AMNIA AL WATANIAH — 12 ml": Object.freeze({
    nome: "OLEO AMNIA AL WATANIAH — 12 ml",
    marca: "AL WATANIAH",
    preco: 229,
    linhaPlanilha: 27,
    categoria: "Árabes"
  }),
  "AL WATANIAH|OLEO ATTAR AL WESAL AL WATANIAH — 12 ml": Object.freeze({
    nome: "OLEO ATTAR AL WESAL AL WATANIAH — 12 ml",
    marca: "AL WATANIAH",
    preco: 229,
    linhaPlanilha: 28,
    categoria: "Árabes"
  }),
  "AL WATANIAH|OLEO SHAGAF AL WARD AL WATANIAH — 12 ml": Object.freeze({
    nome: "OLEO SHAGAF AL WARD AL WATANIAH — 12 ml",
    marca: "AL WATANIAH",
    preco: 229,
    linhaPlanilha: 29,
    categoria: "Árabes"
  }),
  "AL WATANIAH|TESTER ATTAR AL WESAL — 100 ml": Object.freeze({
    nome: "TESTER ATTAR AL WESAL — 100 ml",
    marca: "AL WATANIAH",
    preco: 229,
    linhaPlanilha: 30,
    categoria: "Árabes"
  }),
  "AL WATANIAH|TESTER SABAH AL WARD — 100 ml": Object.freeze({
    nome: "TESTER SABAH AL WARD — 100 ml",
    marca: "AL WATANIAH",
    preco: 229,
    linhaPlanilha: 31,
    categoria: "Árabes"
  }),
  "AL WATANIAH|TESTER WATANI PINK ALWATANIAH — 100 ml": Object.freeze({
    nome: "TESTER WATANI PINK ALWATANIAH — 100 ml",
    marca: "AL WATANIAH",
    preco: 229,
    linhaPlanilha: 32,
    categoria: "Árabes"
  }),
  "AL WATANIAH|WATANI NOIR AL WATANIAH — 100 ml": Object.freeze({
    nome: "WATANI NOIR AL WATANIAH — 100 ml",
    marca: "AL WATANIAH",
    preco: 220,
    linhaPlanilha: 33,
    categoria: "Árabes"
  }),
  "AL WATANIAH|GRAPHITE AL WATANIAH — 100 ml": Object.freeze({
    nome: "GRAPHITE AL WATANIAH — 100 ml",
    marca: "AL WATANIAH",
    preco: 219,
    linhaPlanilha: 34,
    categoria: "Árabes"
  }),
  "AL WATANIAH|AL WATANIAH BODY MIST SABAH AL WARD — 250 ml": Object.freeze({
    nome: "AL WATANIAH BODY MIST SABAH AL WARD — 250 ml",
    marca: "AL WATANIAH",
    preco: 175,
    linhaPlanilha: 35,
    categoria: "Árabes"
  }),
  "AL WATANIAH|BODY MIST SHAGAF AL WARD ALWATANIAH — 250 ml": Object.freeze({
    nome: "BODY MIST SHAGAF AL WARD ALWATANIAH — 250 ml",
    marca: "AL WATANIAH",
    preco: 175,
    linhaPlanilha: 36,
    categoria: "Árabes"
  }),
  "AL WATANIAH|BODY MIST WATANI AL WATANIAH — 250 ml": Object.freeze({
    nome: "BODY MIST WATANI AL WATANIAH — 250 ml",
    marca: "AL WATANIAH",
    preco: 175,
    linhaPlanilha: 37,
    categoria: "Árabes"
  }),
  "RAYHAAN|RAYHAAN ITALIA — 100 ml": Object.freeze({
    nome: "RAYHAAN ITALIA — 100 ml",
    marca: "RAYHAAN",
    preco: 409,
    linhaPlanilha: 38,
    categoria: "Árabes"
  }),
  "RAYHAAN|RAYHAAN AMAZONICA & COLLAB JB — 100 ml": Object.freeze({
    nome: "RAYHAAN AMAZONICA & COLLAB JB — 100 ml",
    marca: "RAYHAAN",
    preco: 349,
    linhaPlanilha: 39,
    categoria: "Árabes"
  }),
  "RAYHAAN|RAYHAAN VANTAGE — 100 ml": Object.freeze({
    nome: "RAYHAAN VANTAGE — 100 ml",
    marca: "RAYHAAN",
    preco: 339,
    linhaPlanilha: 40,
    categoria: "Árabes"
  }),
  "RAYHAAN|RAYHAAN AQUATICA — 100 ml": Object.freeze({
    nome: "RAYHAAN AQUATICA — 100 ml",
    marca: "RAYHAAN",
    preco: 329,
    linhaPlanilha: 41,
    categoria: "Árabes"
  }),
  "RAYHAAN|RAYHAAN CORIUM — 100 ml": Object.freeze({
    nome: "RAYHAAN CORIUM — 100 ml",
    marca: "RAYHAAN",
    preco: 329,
    linhaPlanilha: 42,
    categoria: "Árabes"
  }),
  "RAYHAAN|RAYHAAN EQUINOX — 100 ml": Object.freeze({
    nome: "RAYHAAN EQUINOX — 100 ml",
    marca: "RAYHAAN",
    preco: 329,
    linhaPlanilha: 43,
    categoria: "Árabes"
  }),
  "RAYHAAN|RAYHAAN NOCTURNO ELIXIR — 100 ml": Object.freeze({
    nome: "RAYHAAN NOCTURNO ELIXIR — 100 ml",
    marca: "RAYHAAN",
    preco: 329,
    linhaPlanilha: 44,
    categoria: "Árabes"
  }),
  "RAYHAAN|RAYHAAN TROPICAL VIBE — 100 ml": Object.freeze({
    nome: "RAYHAAN TROPICAL VIBE — 100 ml",
    marca: "RAYHAAN",
    preco: 329,
    linhaPlanilha: 45,
    categoria: "Árabes"
  }),
  "RAYHAAN|RAYHAAN VANILLA VIBE — 100 ml": Object.freeze({
    nome: "RAYHAAN VANILLA VIBE — 100 ml",
    marca: "RAYHAAN",
    preco: 329,
    linhaPlanilha: 46,
    categoria: "Árabes"
  }),
  "RAYHAAN|RAYHAAN TERRA — 100 ml": Object.freeze({
    nome: "RAYHAAN TERRA — 100 ml",
    marca: "RAYHAAN",
    preco: 319,
    linhaPlanilha: 47,
    categoria: "Árabes"
  }),
  "RAYHAAN|RAYHAAN ALOHA PACIFIC — 100 ml": Object.freeze({
    nome: "RAYHAAN ALOHA PACIFIC — 100 ml",
    marca: "RAYHAAN",
    preco: 309,
    linhaPlanilha: 48,
    categoria: "Árabes"
  }),
  "RAYHAAN|RAYHAAN CRIMSON — 100 ml": Object.freeze({
    nome: "RAYHAAN CRIMSON — 100 ml",
    marca: "RAYHAAN",
    preco: 309,
    linhaPlanilha: 49,
    categoria: "Árabes"
  }),
  "RAYHAAN|RAYHAAN JUNGLE VIBE — 100 ml": Object.freeze({
    nome: "RAYHAAN JUNGLE VIBE — 100 ml",
    marca: "RAYHAAN",
    preco: 309,
    linhaPlanilha: 50,
    categoria: "Árabes"
  }),
  "RAYHAAN|RAYHAAN PHARAOH — 100 ml": Object.freeze({
    nome: "RAYHAAN PHARAOH — 100 ml",
    marca: "RAYHAAN",
    preco: 309,
    linhaPlanilha: 51,
    categoria: "Árabes"
  }),
  "RAYHAAN|RAYHAAN TONQUIN GIZA — 100 ml": Object.freeze({
    nome: "RAYHAAN TONQUIN GIZA — 100 ml",
    marca: "RAYHAAN",
    preco: 309,
    linhaPlanilha: 52,
    categoria: "Árabes"
  }),
  "RAYHAAN|RAYHAAN AZUL — 100 ml": Object.freeze({
    nome: "RAYHAAN AZUL — 100 ml",
    marca: "RAYHAAN",
    preco: 299,
    linhaPlanilha: 53,
    categoria: "Árabes"
  }),
  "RAYHAAN|RAYHAAN KISS — 100 ml": Object.freeze({
    nome: "RAYHAAN KISS — 100 ml",
    marca: "RAYHAAN",
    preco: 299,
    linhaPlanilha: 54,
    categoria: "Árabes"
  }),
  "RAYHAAN|RAYHAAN LION — 100 ml": Object.freeze({
    nome: "RAYHAAN LION — 100 ml",
    marca: "RAYHAAN",
    preco: 299,
    linhaPlanilha: 55,
    categoria: "Árabes"
  }),
  "RAYHAAN|RAYHAAN VALHALLA — 100 ml": Object.freeze({
    nome: "RAYHAAN VALHALLA — 100 ml",
    marca: "RAYHAAN",
    preco: 299,
    linhaPlanilha: 56,
    categoria: "Árabes"
  }),
  "RAYHAAN|RAYHAAN OBSIDIAN — 100 ml": Object.freeze({
    nome: "RAYHAAN OBSIDIAN — 100 ml",
    marca: "RAYHAAN",
    preco: 289,
    linhaPlanilha: 57,
    categoria: "Árabes"
  }),
  "RAYHAAN|RAYHAAN ELIXIR — 100 ml": Object.freeze({
    nome: "RAYHAAN ELIXIR — 100 ml",
    marca: "RAYHAAN",
    preco: 279,
    linhaPlanilha: 58,
    categoria: "Árabes"
  }),
  "RAYHAAN|RAYHAAN TIGER — 100 ml": Object.freeze({
    nome: "RAYHAAN TIGER — 100 ml",
    marca: "RAYHAAN",
    preco: 269,
    linhaPlanilha: 59,
    categoria: "Árabes"
  }),
  "RASASI|HAWAS EXOTIC RASASI — 100 ml": Object.freeze({
    nome: "HAWAS EXOTIC RASASI — 100 ml",
    marca: "RASASI",
    preco: 429,
    linhaPlanilha: 60,
    categoria: "Árabes"
  }),
  "RASASI|HAWAS MAJESTIC RASASI — 100 ml": Object.freeze({
    nome: "HAWAS MAJESTIC RASASI — 100 ml",
    marca: "RASASI",
    preco: 409,
    linhaPlanilha: 61,
    categoria: "Árabes"
  }),
  "RASASI|HAWAS NAUTILUS RASASI — 100 ml": Object.freeze({
    nome: "HAWAS NAUTILUS RASASI — 100 ml",
    marca: "RASASI",
    preco: 409,
    linhaPlanilha: 62,
    categoria: "Árabes"
  }),
  "RASASI|HAWAS CHROME RASASI — 100 ml": Object.freeze({
    nome: "HAWAS CHROME RASASI — 100 ml",
    marca: "RASASI",
    preco: 379,
    linhaPlanilha: 63,
    categoria: "Árabes"
  }),
  "RASASI|HAWAS REINA RASASI — 100 ml": Object.freeze({
    nome: "HAWAS REINA RASASI — 100 ml",
    marca: "RASASI",
    preco: 379,
    linhaPlanilha: 64,
    categoria: "Árabes"
  }),
  "RASASI|HAWAS VERDE RASASI — 100 ml": Object.freeze({
    nome: "HAWAS VERDE RASASI — 100 ml",
    marca: "RASASI",
    preco: 379,
    linhaPlanilha: 65,
    categoria: "Árabes"
  }),
  "RASASI|HAWAS BLACK RASASI — 100 ml": Object.freeze({
    nome: "HAWAS BLACK RASASI — 100 ml",
    marca: "RASASI",
    preco: 370,
    linhaPlanilha: 66,
    categoria: "Árabes"
  }),
  "RASASI|HAWAS ROUGE RASASI — 100 ml": Object.freeze({
    nome: "HAWAS ROUGE RASASI — 100 ml",
    marca: "RASASI",
    preco: 369,
    linhaPlanilha: 67,
    categoria: "Árabes"
  }),
  "RASASI|HAWAS DIVA RASASI — 100 ml": Object.freeze({
    nome: "HAWAS DIVA RASASI — 100 ml",
    marca: "RASASI",
    preco: 350,
    linhaPlanilha: 68,
    categoria: "Árabes"
  }),
  "RASASI|HAWAS ICE RASASI — 100 ml": Object.freeze({
    nome: "HAWAS ICE RASASI — 100 ml",
    marca: "RASASI",
    preco: 350,
    linhaPlanilha: 69,
    categoria: "Árabes"
  }),
  "RASASI|HAWAS KOBRA RASASI — 100 ml": Object.freeze({
    nome: "HAWAS KOBRA RASASI — 100 ml",
    marca: "RASASI",
    preco: 350,
    linhaPlanilha: 70,
    categoria: "Árabes"
  }),
  "RASASI|HAWAS TROPICAL RASASI — 100 ml": Object.freeze({
    nome: "HAWAS TROPICAL RASASI — 100 ml",
    marca: "RASASI",
    preco: 350,
    linhaPlanilha: 71,
    categoria: "Árabes"
  }),
  "RASASI|HAWAS ECLAT RASASI — 100 ml": Object.freeze({
    nome: "HAWAS ECLAT RASASI — 100 ml",
    marca: "RASASI",
    preco: 330,
    linhaPlanilha: 72,
    categoria: "Árabes"
  }),
  "RASASI|HAWAS FOR HIM MASCULINO RASASI — 100 ml": Object.freeze({
    nome: "HAWAS FOR HIM MASCULINO RASASI — 100 ml",
    marca: "RASASI",
    preco: 290,
    linhaPlanilha: 73,
    categoria: "Árabes"
  }),
  "RASASI|HAWAS ELIXIR RASASI — 100 ml": Object.freeze({
    nome: "HAWAS ELIXIR RASASI — 100 ml",
    marca: "RASASI",
    preco: 289,
    linhaPlanilha: 74,
    categoria: "Árabes"
  }),
  "LATTAFA|AFEEF UNISSEX LATTAFA — 100 ml": Object.freeze({
    nome: "AFEEF UNISSEX LATTAFA — 100 ml",
    marca: "LATTAFA",
    preco: 499,
    linhaPlanilha: 75,
    categoria: "Árabes"
  }),
  "LATTAFA|LATTAFA KIT ASAD BOURBON 3PCS": Object.freeze({
    nome: "LATTAFA KIT ASAD BOURBON 3PCS",
    marca: "LATTAFA",
    preco: 469,
    linhaPlanilha: 76,
    categoria: "Árabes"
  }),
  "LATTAFA|ATHEERI LATTAFA FEMININO — 100 ml": Object.freeze({
    nome: "ATHEERI LATTAFA FEMININO — 100 ml",
    marca: "LATTAFA",
    preco: 459,
    linhaPlanilha: 77,
    categoria: "Árabes"
  }),
  "LATTAFA|LATTAFA KIT MUSAMAM WHITE 3PCS": Object.freeze({
    nome: "LATTAFA KIT MUSAMAM WHITE 3PCS",
    marca: "LATTAFA",
    preco: 459,
    linhaPlanilha: 78,
    categoria: "Árabes"
  }),
  "LATTAFA|LATTAFA THARWAH GOLD LATTAFA FEMININO — 100 ml": Object.freeze({
    nome: "LATTAFA THARWAH GOLD LATTAFA FEMININO — 100 ml",
    marca: "LATTAFA",
    preco: 459,
    linhaPlanilha: 79,
    categoria: "Árabes"
  }),
  "LATTAFA|LATTAFA OPULENT MILANO PRE-VENDA — 100 ml": Object.freeze({
    nome: "LATTAFA OPULENT MILANO PRE-VENDA — 100 ml",
    marca: "LATTAFA",
    preco: 429,
    linhaPlanilha: 80,
    categoria: "Árabes"
  }),
  "LATTAFA|LATTAFA PETRA VIOLA — 100 ml": Object.freeze({
    nome: "LATTAFA PETRA VIOLA — 100 ml",
    marca: "LATTAFA",
    preco: 429,
    linhaPlanilha: 81,
    categoria: "Árabes"
  }),
  "LATTAFA|KIT ASAD SET LATTAFA — 4x25 ml": Object.freeze({
    nome: "KIT ASAD SET LATTAFA — 4x25 ml",
    marca: "LATTAFA",
    preco: 419,
    linhaPlanilha: 82,
    categoria: "Árabes"
  }),
  "LATTAFA|LATTAFA KIT ASAD PRETO 3PCS": Object.freeze({
    nome: "LATTAFA KIT ASAD PRETO 3PCS",
    marca: "LATTAFA",
    preco: 419,
    linhaPlanilha: 83,
    categoria: "Árabes"
  }),
  "LATTAFA|LATTAFA KIT HER CONFESSION 3PCS": Object.freeze({
    nome: "LATTAFA KIT HER CONFESSION 3PCS",
    marca: "LATTAFA",
    preco: 419,
    linhaPlanilha: 84,
    categoria: "Árabes"
  }),
  "LATTAFA|LATTAFA KIT HIS CONFESSION 3PCS": Object.freeze({
    nome: "LATTAFA KIT HIS CONFESSION 3PCS",
    marca: "LATTAFA",
    preco: 419,
    linhaPlanilha: 85,
    categoria: "Árabes"
  }),
  "LATTAFA|LATTAFA KIT HAYA 3PCS": Object.freeze({
    nome: "LATTAFA KIT HAYA 3PCS",
    marca: "LATTAFA",
    preco: 410,
    linhaPlanilha: 86,
    categoria: "Árabes"
  }),
  "LATTAFA|LATTAFA QUEEN OF ROSES — 100 ml": Object.freeze({
    nome: "LATTAFA QUEEN OF ROSES — 100 ml",
    marca: "LATTAFA",
    preco: 409,
    linhaPlanilha: 87,
    categoria: "Árabes"
  }),
  "LATTAFA|PISA MASCULINO LATTAFA — 100 ml": Object.freeze({
    nome: "PISA MASCULINO LATTAFA — 100 ml",
    marca: "LATTAFA",
    preco: 399,
    linhaPlanilha: 88,
    categoria: "Árabes"
  }),
  "LATTAFA|KHANJAR LATTAFA — 85 ml": Object.freeze({
    nome: "KHANJAR LATTAFA — 85 ml",
    marca: "LATTAFA",
    preco: 390,
    linhaPlanilha: 89,
    categoria: "Árabes"
  }),
  "LATTAFA|KIT GIFTSET KING OF ARABIA LATTATAFA": Object.freeze({
    nome: "KIT GIFTSET KING OF ARABIA LATTATAFA",
    marca: "LATTAFA",
    preco: 380,
    linhaPlanilha: 90,
    categoria: "Árabes"
  }),
  "LATTAFA|LATTAFA KIT BADEE NOBLE BLUSH 3PCS": Object.freeze({
    nome: "LATTAFA KIT BADEE NOBLE BLUSH 3PCS",
    marca: "LATTAFA",
    preco: 379,
    linhaPlanilha: 91,
    categoria: "Árabes"
  }),
  "LATTAFA|LATTAFA KIT YARA TOUS 3PCS": Object.freeze({
    nome: "LATTAFA KIT YARA TOUS 3PCS",
    marca: "LATTAFA",
    preco: 379,
    linhaPlanilha: 92,
    categoria: "Árabes"
  }),
  "LATTAFA|MUSAMAM WHITE INTENSE FEMININO — 100 ml": Object.freeze({
    nome: "MUSAMAM WHITE INTENSE FEMININO — 100 ml",
    marca: "LATTAFA",
    preco: 379,
    linhaPlanilha: 93,
    categoria: "Árabes"
  }),
  "LATTAFA|LATTAFA KIT ECLAIRE 2PCS 100ML + 200 DEO — 100 ml": Object.freeze({
    nome: "LATTAFA KIT ECLAIRE 2PCS 100ML + 200 DEO — 100 ml",
    marca: "LATTAFA",
    preco: 369,
    linhaPlanilha: 94,
    categoria: "Árabes"
  }),
  "LATTAFA|LATTAFA KIT MAYAR CHERRY 3PCS": Object.freeze({
    nome: "LATTAFA KIT MAYAR CHERRY 3PCS",
    marca: "LATTAFA",
    preco: 360,
    linhaPlanilha: 95,
    categoria: "Árabes"
  }),
  "LATTAFA|MUSAMAM BLACK INTENSE LATTAFA — 100 ml": Object.freeze({
    nome: "MUSAMAM BLACK INTENSE LATTAFA — 100 ml",
    marca: "LATTAFA",
    preco: 359,
    linhaPlanilha: 96,
    categoria: "Árabes"
  }),
  "LATTAFA|LATTAFA RAGHAD NEW — 100 ml": Object.freeze({
    nome: "LATTAFA RAGHAD NEW — 100 ml",
    marca: "LATTAFA",
    preco: 350,
    linhaPlanilha: 97,
    categoria: "Árabes"
  }),
  "LATTAFA|BADEE AL OUD FUSION AMETHYST LATTAFA — 100 ml": Object.freeze({
    nome: "BADEE AL OUD FUSION AMETHYST LATTAFA — 100 ml",
    marca: "LATTAFA",
    preco: 349,
    linhaPlanilha: 98,
    categoria: "Árabes"
  }),
  "LATTAFA|ECLAIRE LATTAFA FEMININO — 100 ml": Object.freeze({
    nome: "ECLAIRE LATTAFA FEMININO — 100 ml",
    marca: "LATTAFA",
    preco: 349,
    linhaPlanilha: 99,
    categoria: "Árabes"
  }),
  "LATTAFA|LATTAFA AJWAA — 90 ml": Object.freeze({
    nome: "LATTAFA AJWAA — 90 ml",
    marca: "LATTAFA",
    preco: 349,
    linhaPlanilha: 100,
    categoria: "Árabes"
  }),
  "LATTAFA|LATTAFA FAHAD — 80 ml": Object.freeze({
    nome: "LATTAFA FAHAD — 80 ml",
    marca: "LATTAFA",
    preco: 349,
    linhaPlanilha: 101,
    categoria: "Árabes"
  }),
  "LATTAFA|KIT YARA CANDY 3PCS LATTAFA": Object.freeze({
    nome: "KIT YARA CANDY 3PCS LATTAFA",
    marca: "LATTAFA",
    preco: 340,
    linhaPlanilha: 102,
    categoria: "Árabes"
  }),
  "LATTAFA|LATTAFA KIT KHAMRAH 3PCS": Object.freeze({
    nome: "LATTAFA KIT KHAMRAH 3PCS",
    marca: "LATTAFA",
    preco: 340,
    linhaPlanilha: 103,
    categoria: "Árabes"
  }),
  "LATTAFA|LATTAFA BADEE AL OUD BLACK EXPOSED — 100 ml": Object.freeze({
    nome: "LATTAFA BADEE AL OUD BLACK EXPOSED — 100 ml",
    marca: "LATTAFA",
    preco: 339,
    linhaPlanilha: 104,
    categoria: "Árabes"
  }),
  "LATTAFA|LATTAFA KIT TERIAQ ROSE 3PCS": Object.freeze({
    nome: "LATTAFA KIT TERIAQ ROSE 3PCS",
    marca: "LATTAFA",
    preco: 339,
    linhaPlanilha: 105,
    categoria: "Árabes"
  }),
  "LATTAFA|KHAMRAH WAHA AZUL LATTAFA — 100 ml": Object.freeze({
    nome: "KHAMRAH WAHA AZUL LATTAFA — 100 ml",
    marca: "LATTAFA",
    preco: 329,
    linhaPlanilha: 106,
    categoria: "Árabes"
  }),
  "LATTAFA|ASAD BOURBON LATTAFA MASCULINO — 100 ml": Object.freeze({
    nome: "ASAD BOURBON LATTAFA MASCULINO — 100 ml",
    marca: "LATTAFA",
    preco: 329,
    linhaPlanilha: 107,
    categoria: "Árabes"
  }),
  "LATTAFA|BERRY ON TOP GIVE ME GOURMAND LATTAFA — 75 ml": Object.freeze({
    nome: "BERRY ON TOP GIVE ME GOURMAND LATTAFA — 75 ml",
    marca: "LATTAFA",
    preco: 329,
    linhaPlanilha: 108,
    categoria: "Árabes"
  }),
  "LATTAFA|CHOCO OVERDOSE GIVE ME GOURMAND LATTAFA — 75 ml": Object.freeze({
    nome: "CHOCO OVERDOSE GIVE ME GOURMAND LATTAFA — 75 ml",
    marca: "LATTAFA",
    preco: 329,
    linhaPlanilha: 109,
    categoria: "Árabes"
  }),
  "LATTAFA|COOKIE CRAVE GIVE ME GOURMAND LATTAFA — 75 ml": Object.freeze({
    nome: "COOKIE CRAVE GIVE ME GOURMAND LATTAFA — 75 ml",
    marca: "LATTAFA",
    preco: 329,
    linhaPlanilha: 110,
    categoria: "Árabes"
  }),
  "LATTAFA|LATTAFA DURRAH — 100 ml": Object.freeze({
    nome: "LATTAFA DURRAH — 100 ml",
    marca: "LATTAFA",
    preco: 329,
    linhaPlanilha: 111,
    categoria: "Árabes"
  }),
  "LATTAFA|LATTAFA KIT BADEE AL OUD SUBLIME 3PCS": Object.freeze({
    nome: "LATTAFA KIT BADEE AL OUD SUBLIME 3PCS",
    marca: "LATTAFA",
    preco: 329,
    linhaPlanilha: 112,
    categoria: "Árabes"
  }),
  "LATTAFA|LATTAFA PEACE AND LOVE — 100 ml": Object.freeze({
    nome: "LATTAFA PEACE AND LOVE — 100 ml",
    marca: "LATTAFA",
    preco: 329,
    linhaPlanilha: 113,
    categoria: "Árabes"
  }),
  "LATTAFA|PURE CRYSTAL LATTAFA — 100 ml": Object.freeze({
    nome: "PURE CRYSTAL LATTAFA — 100 ml",
    marca: "LATTAFA",
    preco: 329,
    linhaPlanilha: 114,
    categoria: "Árabes"
  }),
  "LATTAFA|TARAF FEMININO LATTAFA — 100 ml": Object.freeze({
    nome: "TARAF FEMININO LATTAFA — 100 ml",
    marca: "LATTAFA",
    preco: 329,
    linhaPlanilha: 115,
    categoria: "Árabes"
  }),
  "LATTAFA|TAUREAU DE COMBAT LATTAFA — 100 ml": Object.freeze({
    nome: "TAUREAU DE COMBAT LATTAFA — 100 ml",
    marca: "LATTAFA",
    preco: 329,
    linhaPlanilha: 116,
    categoria: "Árabes"
  }),
  "LATTAFA|VANILLA FREAK GIVE ME GOURMAND LATTAFA — 75 ml": Object.freeze({
    nome: "VANILLA FREAK GIVE ME GOURMAND LATTAFA — 75 ml",
    marca: "LATTAFA",
    preco: 329,
    linhaPlanilha: 117,
    categoria: "Árabes"
  }),
  "LATTAFA|WHIPPED PLEASURE GIVE ME GOURMAND LATTAFA — 75 ml": Object.freeze({
    nome: "WHIPPED PLEASURE GIVE ME GOURMAND LATTAFA — 75 ml",
    marca: "LATTAFA",
    preco: 329,
    linhaPlanilha: 118,
    categoria: "Árabes"
  }),
  "LATTAFA|ART OF ARABIA (1) MASCULINO — 100 ml": Object.freeze({
    nome: "ART OF ARABIA (1) MASCULINO — 100 ml",
    marca: "LATTAFA",
    preco: 325,
    linhaPlanilha: 119,
    categoria: "Árabes"
  }),
  "LATTAFA|MASA UNISSEX LATTAFA — 100 ml": Object.freeze({
    nome: "MASA UNISSEX LATTAFA — 100 ml",
    marca: "LATTAFA",
    preco: 325,
    linhaPlanilha: 120,
    categoria: "Árabes"
  }),
  "LATTAFA|SEHR UNISSEX LATTAFA — 100 ml": Object.freeze({
    nome: "SEHR UNISSEX LATTAFA — 100 ml",
    marca: "LATTAFA",
    preco: 325,
    linhaPlanilha: 121,
    categoria: "Árabes"
  }),
  "LATTAFA|LATTAFA KIT THE KINGDOM MAN 3PCS": Object.freeze({
    nome: "LATTAFA KIT THE KINGDOM MAN 3PCS",
    marca: "LATTAFA",
    preco: 320,
    linhaPlanilha: 122,
    categoria: "Árabes"
  }),
  "LATTAFA|ASAD ELIXIR LATTAFA — 100 ml": Object.freeze({
    nome: "ASAD ELIXIR LATTAFA — 100 ml",
    marca: "LATTAFA",
    preco: 319,
    linhaPlanilha: 123,
    categoria: "Árabes"
  }),
  "LATTAFA|CLASSIC STONE UNISSEX LATTAFA — 100 ml": Object.freeze({
    nome: "CLASSIC STONE UNISSEX LATTAFA — 100 ml",
    marca: "LATTAFA",
    preco: 319,
    linhaPlanilha: 124,
    categoria: "Árabes"
  }),
  "LATTAFA|JOURI LATTAFA — 100 ml": Object.freeze({
    nome: "JOURI LATTAFA — 100 ml",
    marca: "LATTAFA",
    preco: 319,
    linhaPlanilha: 125,
    categoria: "Árabes"
  }),
  "LATTAFA|KIT SET BADEE AL OUD LATTAFA — 4x25 ml": Object.freeze({
    nome: "KIT SET BADEE AL OUD LATTAFA — 4x25 ml",
    marca: "LATTAFA",
    preco: 319,
    linhaPlanilha: 126,
    categoria: "Árabes"
  }),
  "LATTAFA|RANEEN LATTAFA — 100 ml": Object.freeze({
    nome: "RANEEN LATTAFA — 100 ml",
    marca: "LATTAFA",
    preco: 319,
    linhaPlanilha: 127,
    categoria: "Árabes"
  }),
  "LATTAFA|ETERNAL VANILLE LATTAFA — 100 ml": Object.freeze({
    nome: "ETERNAL VANILLE LATTAFA — 100 ml",
    marca: "LATTAFA",
    preco: 310,
    linhaPlanilha: 128,
    categoria: "Árabes"
  }),
  "LATTAFA|KING OF ARABIA MASCULINO LATTAFA — 100 ml": Object.freeze({
    nome: "KING OF ARABIA MASCULINO LATTAFA — 100 ml",
    marca: "LATTAFA",
    preco: 310,
    linhaPlanilha: 129,
    categoria: "Árabes"
  }),
  "LATTAFA|BADEE AL OUD SUBLIME LATTAFA — 100 ml": Object.freeze({
    nome: "BADEE AL OUD SUBLIME LATTAFA — 100 ml",
    marca: "LATTAFA",
    preco: 309,
    linhaPlanilha: 130,
    categoria: "Árabes"
  }),
  "LATTAFA|DYNASTY LATTAFA — 100 ml": Object.freeze({
    nome: "DYNASTY LATTAFA — 100 ml",
    marca: "LATTAFA",
    preco: 309,
    linhaPlanilha: 131,
    categoria: "Árabes"
  }),
  "LATTAFA|FAKHAR GOLD LATTAFA UNISSEX — 100 ml": Object.freeze({
    nome: "FAKHAR GOLD LATTAFA UNISSEX — 100 ml",
    marca: "LATTAFA",
    preco: 309,
    linhaPlanilha: 132,
    categoria: "Árabes"
  }),
  "LATTAFA|LATTAFA TERIAQ ROSE — 100 ml": Object.freeze({
    nome: "LATTAFA TERIAQ ROSE — 100 ml",
    marca: "LATTAFA",
    preco: 309,
    linhaPlanilha: 133,
    categoria: "Árabes"
  }),
  "LATTAFA|LATTAFA WOMAN THE KINGDOM — 100 ml": Object.freeze({
    nome: "LATTAFA WOMAN THE KINGDOM — 100 ml",
    marca: "LATTAFA",
    preco: 309,
    linhaPlanilha: 134,
    categoria: "Árabes"
  }),
  "LATTAFA|TERIAQ INTENSE LATTAFA — 100 ml": Object.freeze({
    nome: "TERIAQ INTENSE LATTAFA — 100 ml",
    marca: "LATTAFA",
    preco: 309,
    linhaPlanilha: 135,
    categoria: "Árabes"
  }),
  "LATTAFA|VICTORIA FEMININO LATTAFA — 100 ml": Object.freeze({
    nome: "VICTORIA FEMININO LATTAFA — 100 ml",
    marca: "LATTAFA",
    preco: 309,
    linhaPlanilha: 136,
    categoria: "Árabes"
  }),
  "LATTAFA|YARA ELIXIR LATTAFA — 100 ml": Object.freeze({
    nome: "YARA ELIXIR LATTAFA — 100 ml",
    marca: "LATTAFA",
    preco: 309,
    linhaPlanilha: 137,
    categoria: "Árabes"
  }),
  "LATTAFA|AL AREEQ GOLD FEMININO LATTAFA — 100 ml": Object.freeze({
    nome: "AL AREEQ GOLD FEMININO LATTAFA — 100 ml",
    marca: "LATTAFA",
    preco: 300,
    linhaPlanilha: 138,
    categoria: "Árabes"
  }),
  "LATTAFA|ATLAS LATTAFA — 55 ml": Object.freeze({
    nome: "ATLAS LATTAFA — 55 ml",
    marca: "LATTAFA",
    preco: 300,
    linhaPlanilha: 139,
    categoria: "Árabes"
  }),
  "LATTAFA|ASAD PRETO LATTAFA MASCULINO": Object.freeze({
    nome: "ASAD PRETO LATTAFA MASCULINO",
    marca: "LATTAFA",
    preco: 299,
    linhaPlanilha: 140,
    categoria: "Árabes"
  }),
  "LATTAFA|FAKHAR ROSE FEMININO LATTAFA — 100 ml": Object.freeze({
    nome: "FAKHAR ROSE FEMININO LATTAFA — 100 ml",
    marca: "LATTAFA",
    preco: 299,
    linhaPlanilha: 141,
    categoria: "Árabes"
  }),
  "LATTAFA|HABIK FEMININO LATTAFA — 100 ml": Object.freeze({
    nome: "HABIK FEMININO LATTAFA — 100 ml",
    marca: "LATTAFA",
    preco: 299,
    linhaPlanilha: 142,
    categoria: "Árabes"
  }),
  "LATTAFA|LATTAFA ATLAS CANYON — 55 ml": Object.freeze({
    nome: "LATTAFA ATLAS CANYON — 55 ml",
    marca: "LATTAFA",
    preco: 299,
    linhaPlanilha: 143,
    categoria: "Árabes"
  }),
  "LATTAFA|LATTAFA ATLAS GLACIAL VALLEY — 55 ml": Object.freeze({
    nome: "LATTAFA ATLAS GLACIAL VALLEY — 55 ml",
    marca: "LATTAFA",
    preco: 299,
    linhaPlanilha: 144,
    categoria: "Árabes"
  }),
  "LATTAFA|ISHQ AL SHUYUKH SILVER LATTAFA — 100 ml": Object.freeze({
    nome: "ISHQ AL SHUYUKH SILVER LATTAFA — 100 ml",
    marca: "LATTAFA",
    preco: 290,
    linhaPlanilha: 145,
    categoria: "Árabes"
  }),
  "LATTAFA|NEBRAS UNISSEX LATTAFA — 100 ml": Object.freeze({
    nome: "NEBRAS UNISSEX LATTAFA — 100 ml",
    marca: "LATTAFA",
    preco: 290,
    linhaPlanilha: 146,
    categoria: "Árabes"
  }),
  "LATTAFA|HABIK MASCULINO LATTAFA — 100 ml": Object.freeze({
    nome: "HABIK MASCULINO LATTAFA — 100 ml",
    marca: "LATTAFA",
    preco: 289,
    linhaPlanilha: 147,
    categoria: "Árabes"
  }),
  "LATTAFA|MAAHIR HONOR BRANCO LATTAFA — 100 ml": Object.freeze({
    nome: "MAAHIR HONOR BRANCO LATTAFA — 100 ml",
    marca: "LATTAFA",
    preco: 289,
    linhaPlanilha: 148,
    categoria: "Árabes"
  }),
  "LATTAFA|THE KINGDOM MAN LATTAFA — 100 ml": Object.freeze({
    nome: "THE KINGDOM MAN LATTAFA — 100 ml",
    marca: "LATTAFA",
    preco: 289,
    linhaPlanilha: 149,
    categoria: "Árabes"
  }),
  "LATTAFA|YARA ROSA LATTAFA FEMININO — 100 ml": Object.freeze({
    nome: "YARA ROSA LATTAFA FEMININO — 100 ml",
    marca: "LATTAFA",
    preco: 289,
    linhaPlanilha: 150,
    categoria: "Árabes"
  }),
  "LATTAFA|JASOOR LATTAFA — 100 ml": Object.freeze({
    nome: "JASOOR LATTAFA — 100 ml",
    marca: "LATTAFA",
    preco: 280,
    linhaPlanilha: 151,
    categoria: "Árabes"
  }),
  "LATTAFA|ANGHAM LATTAFA — 100 ml": Object.freeze({
    nome: "ANGHAM LATTAFA — 100 ml",
    marca: "LATTAFA",
    preco: 279,
    linhaPlanilha: 152,
    categoria: "Árabes"
  }),
  "LATTAFA|ECLAIRE BANNOFI LATTAFA — 100 ml": Object.freeze({
    nome: "ECLAIRE BANNOFI LATTAFA — 100 ml",
    marca: "LATTAFA",
    preco: 279,
    linhaPlanilha: 153,
    categoria: "Árabes"
  }),
  "LATTAFA|ECLAIRE PISTACHE LATTAFA — 100 ml": Object.freeze({
    nome: "ECLAIRE PISTACHE LATTAFA — 100 ml",
    marca: "LATTAFA",
    preco: 279,
    linhaPlanilha: 154,
    categoria: "Árabes"
  }),
  "LATTAFA|FAKHAR BLACK MAN LATTAFA MASCULINO — 100 ml": Object.freeze({
    nome: "FAKHAR BLACK MAN LATTAFA MASCULINO — 100 ml",
    marca: "LATTAFA",
    preco: 279,
    linhaPlanilha: 155,
    categoria: "Árabes"
  }),
  "LATTAFA|KHAMRAH TRADICIONAL LATTAFA UNISSEX — 100 ml": Object.freeze({
    nome: "KHAMRAH TRADICIONAL LATTAFA UNISSEX — 100 ml",
    marca: "LATTAFA",
    preco: 279,
    linhaPlanilha: 156,
    categoria: "Árabes"
  }),
  "LATTAFA|KIT MINI ASAD LATTAFA — 4x5 ml": Object.freeze({
    nome: "KIT MINI ASAD LATTAFA — 4x5 ml",
    marca: "LATTAFA",
    preco: 279,
    linhaPlanilha: 157,
    categoria: "Árabes"
  }),
  "LATTAFA|LATTAFA ART OF WOOD — 100 ml": Object.freeze({
    nome: "LATTAFA ART OF WOOD — 100 ml",
    marca: "LATTAFA",
    preco: 279,
    linhaPlanilha: 158,
    categoria: "Árabes"
  }),
  "LATTAFA|LATTAFA BRULANT RAVE — 100 ml": Object.freeze({
    nome: "LATTAFA BRULANT RAVE — 100 ml",
    marca: "LATTAFA",
    preco: 279,
    linhaPlanilha: 159,
    categoria: "Árabes"
  }),
  "LATTAFA|NEBRAS ELIXIR LATTAFA — 100 ml": Object.freeze({
    nome: "NEBRAS ELIXIR LATTAFA — 100 ml",
    marca: "LATTAFA",
    preco: 279,
    linhaPlanilha: 160,
    categoria: "Árabes"
  }),
  "LATTAFA|SECOND SONG ANGHAM LATTAFA — 100 ml": Object.freeze({
    nome: "SECOND SONG ANGHAM LATTAFA — 100 ml",
    marca: "LATTAFA",
    preco: 279,
    linhaPlanilha: 161,
    categoria: "Árabes"
  }),
  "LATTAFA|YARA MOI FEMININO LATTAFA — 100 ml": Object.freeze({
    nome: "YARA MOI FEMININO LATTAFA — 100 ml",
    marca: "LATTAFA",
    preco: 279,
    linhaPlanilha: 162,
    categoria: "Árabes"
  }),
  "LATTAFA|AMEERAT AL ARAB PRIVE ROSE ASDAAFBADEE FEMININO — 100 ml": Object.freeze({
    nome: "AMEERAT AL ARAB PRIVE ROSE ASDAAFBADEE FEMININO — 100 ml",
    marca: "LATTAFA",
    preco: 270,
    linhaPlanilha: 163,
    categoria: "Árabes"
  }),
  "LATTAFA|AL OUD FOR GLORY PRETO LATTAFA LATTAFA UNISSEX — 100 ml": Object.freeze({
    nome: "AL OUD FOR GLORY PRETO LATTAFA LATTAFA UNISSEX — 100 ml",
    marca: "LATTAFA",
    preco: 270,
    linhaPlanilha: 164,
    categoria: "Árabes"
  }),
  "LATTAFA|SUGAR CROWN AMEERAT AL ARAB LATTAFA — 100 ml": Object.freeze({
    nome: "SUGAR CROWN AMEERAT AL ARAB LATTAFA — 100 ml",
    marca: "LATTAFA",
    preco: 270,
    linhaPlanilha: 165,
    categoria: "Árabes"
  }),
  "LATTAFA|BADEE AL OUD NOBLE BLUSH FEMININO — 100 ml": Object.freeze({
    nome: "BADEE AL OUD NOBLE BLUSH FEMININO — 100 ml",
    marca: "LATTAFA",
    preco: 269,
    linhaPlanilha: 166,
    categoria: "Árabes"
  }),
  "LATTAFA|EMAAN FEMININO LATTAFA — 100 ml": Object.freeze({
    nome: "EMAAN FEMININO LATTAFA — 100 ml",
    marca: "LATTAFA",
    preco: 269,
    linhaPlanilha: 167,
    categoria: "Árabes"
  }),
  "LATTAFA|FAKHAR PLATIN MASCULINO — 100 ml": Object.freeze({
    nome: "FAKHAR PLATIN MASCULINO — 100 ml",
    marca: "LATTAFA",
    preco: 269,
    linhaPlanilha: 168,
    categoria: "Árabes"
  }),
  "LATTAFA|FIRE ON ICE UNISSEX LATTAFA — 100 ml": Object.freeze({
    nome: "FIRE ON ICE UNISSEX LATTAFA — 100 ml",
    marca: "LATTAFA",
    preco: 269,
    linhaPlanilha: 169,
    categoria: "Árabes"
  }),
  "LATTAFA|KHAMRAH DUKHAN LATTAFA MASCULINO — 100 ml": Object.freeze({
    nome: "KHAMRAH DUKHAN LATTAFA MASCULINO — 100 ml",
    marca: "LATTAFA",
    preco: 269,
    linhaPlanilha: 170,
    categoria: "Árabes"
  }),
  "LATTAFA|KHAMRAH QAHWA LATTAFA UNISSEX — 100 ml": Object.freeze({
    nome: "KHAMRAH QAHWA LATTAFA UNISSEX — 100 ml",
    marca: "LATTAFA",
    preco: 269,
    linhaPlanilha: 171,
    categoria: "Árabes"
  }),
  "LATTAFA|MAAHIR BLACK LATTAFA — 100 ml": Object.freeze({
    nome: "MAAHIR BLACK LATTAFA — 100 ml",
    marca: "LATTAFA",
    preco: 269,
    linhaPlanilha: 172,
    categoria: "Árabes"
  }),
  "LATTAFA|PETRA LATTAFA — 100 ml": Object.freeze({
    nome: "PETRA LATTAFA — 100 ml",
    marca: "LATTAFA",
    preco: 269,
    linhaPlanilha: 173,
    categoria: "Árabes"
  }),
  "LATTAFA|SHAHEEN SILVER LATTAFA MASCULINO — 100 ml": Object.freeze({
    nome: "SHAHEEN SILVER LATTAFA MASCULINO — 100 ml",
    marca: "LATTAFA",
    preco: 269,
    linhaPlanilha: 174,
    categoria: "Árabes"
  }),
  "LATTAFA|AL NOBLE AMEER (PRETO) LATTAFA — 100 ml": Object.freeze({
    nome: "AL NOBLE AMEER (PRETO) LATTAFA — 100 ml",
    marca: "LATTAFA",
    preco: 260,
    linhaPlanilha: 175,
    categoria: "Árabes"
  }),
  "LATTAFA|AL NOBLE WAZEER (MARROM) MASCULINO — 100 ml": Object.freeze({
    nome: "AL NOBLE WAZEER (MARROM) MASCULINO — 100 ml",
    marca: "LATTAFA",
    preco: 260,
    linhaPlanilha: 176,
    categoria: "Árabes"
  }),
  "LATTAFA|LATTAFA KIT ANA ABIYEDH ROUGE 2PCS": Object.freeze({
    nome: "LATTAFA KIT ANA ABIYEDH ROUGE 2PCS",
    marca: "LATTAFA",
    preco: 260,
    linhaPlanilha: 177,
    categoria: "Árabes"
  }),
  "LATTAFA|MISHLAH LATTAFA — 100 ml": Object.freeze({
    nome: "MISHLAH LATTAFA — 100 ml",
    marca: "LATTAFA",
    preco: 260,
    linhaPlanilha: 178,
    categoria: "Árabes"
  }),
  "LATTAFA|NORA RAVE RAVE — 100 ml": Object.freeze({
    nome: "NORA RAVE RAVE — 100 ml",
    marca: "LATTAFA",
    preco: 260,
    linhaPlanilha: 179,
    categoria: "Árabes"
  }),
  "LATTAFA|AL NOBLE SAFEER (VERDE) LATTAFA — 100 ml": Object.freeze({
    nome: "AL NOBLE SAFEER (VERDE) LATTAFA — 100 ml",
    marca: "LATTAFA",
    preco: 259,
    linhaPlanilha: 180,
    categoria: "Árabes"
  }),
  "LATTAFA|BADEE AL OUD AMETHYST LATTAFA — 100 ml": Object.freeze({
    nome: "BADEE AL OUD AMETHYST LATTAFA — 100 ml",
    marca: "LATTAFA",
    preco: 259,
    linhaPlanilha: 181,
    categoria: "Árabes"
  }),
  "LATTAFA|BADEE AL OUD HONOR LATTAFA UNISSEX — 100 ml": Object.freeze({
    nome: "BADEE AL OUD HONOR LATTAFA UNISSEX — 100 ml",
    marca: "LATTAFA",
    preco: 259,
    linhaPlanilha: 182,
    categoria: "Árabes"
  }),
  "LATTAFA|LATTAFA AJWAD PINK CREAMY ELIXIR — 60 ml": Object.freeze({
    nome: "LATTAFA AJWAD PINK CREAMY ELIXIR — 60 ml",
    marca: "LATTAFA",
    preco: 259,
    linhaPlanilha: 183,
    categoria: "Árabes"
  }),
  "LATTAFA|LATTAFA AL NASHAMA CAPRICE — 100 ml": Object.freeze({
    nome: "LATTAFA AL NASHAMA CAPRICE — 100 ml",
    marca: "LATTAFA",
    preco: 259,
    linhaPlanilha: 184,
    categoria: "Árabes"
  }),
  "LATTAFA|LATTAFA PASSION ANA ABIYEDH — 60 ml": Object.freeze({
    nome: "LATTAFA PASSION ANA ABIYEDH — 60 ml",
    marca: "LATTAFA",
    preco: 259,
    linhaPlanilha: 185,
    categoria: "Árabes"
  }),
  "LATTAFA|SHAHEEN GOLD UNISSEX LATTAFA — 100 ml": Object.freeze({
    nome: "SHAHEEN GOLD UNISSEX LATTAFA — 100 ml",
    marca: "LATTAFA",
    preco: 259,
    linhaPlanilha: 186,
    categoria: "Árabes"
  }),
  "LATTAFA|YARA TOUS LATTAFA FEMININO — 100 ml": Object.freeze({
    nome: "YARA TOUS LATTAFA FEMININO — 100 ml",
    marca: "LATTAFA",
    preco: 259,
    linhaPlanilha: 187,
    categoria: "Árabes"
  }),
  "LATTAFA|NASMAAT LATTAFA — 100 ml": Object.freeze({
    nome: "NASMAAT LATTAFA — 100 ml",
    marca: "LATTAFA",
    preco: 250,
    linhaPlanilha: 188,
    categoria: "Árabes"
  }),
  "LATTAFA|SHERIF MASCULINO LATTAFA — 100 ml": Object.freeze({
    nome: "SHERIF MASCULINO LATTAFA — 100 ml",
    marca: "LATTAFA",
    preco: 250,
    linhaPlanilha: 189,
    categoria: "Árabes"
  }),
  "LATTAFA|AMEERAT AL ARAB VERM. ASDAAF FEMININO — 100 ml": Object.freeze({
    nome: "AMEERAT AL ARAB VERM. ASDAAF FEMININO — 100 ml",
    marca: "LATTAFA",
    preco: 249,
    linhaPlanilha: 190,
    categoria: "Árabes"
  }),
  "LATTAFA|BAYAAN FEMININO LATTAFA — 100 ml": Object.freeze({
    nome: "BAYAAN FEMININO LATTAFA — 100 ml",
    marca: "LATTAFA",
    preco: 249,
    linhaPlanilha: 191,
    categoria: "Árabes"
  }),
  "LATTAFA|MASHRABYA LATTAFA — 100 ml": Object.freeze({
    nome: "MASHRABYA LATTAFA — 100 ml",
    marca: "LATTAFA",
    preco: 249,
    linhaPlanilha: 192,
    categoria: "Árabes"
  }),
  "LATTAFA|OPULENT DUBAI LATTAFA — 100 ml": Object.freeze({
    nome: "OPULENT DUBAI LATTAFA — 100 ml",
    marca: "LATTAFA",
    preco: 249,
    linhaPlanilha: 193,
    categoria: "Árabes"
  }),
  "LATTAFA|TRADICIONAL ANA ABIYEDH LATTAFA — 60 ml": Object.freeze({
    nome: "TRADICIONAL ANA ABIYEDH LATTAFA — 60 ml",
    marca: "LATTAFA",
    preco: 249,
    linhaPlanilha: 194,
    categoria: "Árabes"
  }),
  "LATTAFA|(PRETO) QAED AL FURSAN LATTAFA — 90 ml": Object.freeze({
    nome: "(PRETO) QAED AL FURSAN LATTAFA — 90 ml",
    marca: "LATTAFA",
    preco: 239,
    linhaPlanilha: 195,
    categoria: "Árabes"
  }),
  "LATTAFA|AMEER AL ARAB IMPERIUM ASDAAF MASCULINO — 100 ml": Object.freeze({
    nome: "AMEER AL ARAB IMPERIUM ASDAAF MASCULINO — 100 ml",
    marca: "LATTAFA",
    preco: 225,
    linhaPlanilha: 196,
    categoria: "Árabes"
  }),
  "LATTAFA|AMEER AL ARAB PRETO ASDAAF MASCULINO — 100 ml": Object.freeze({
    nome: "AMEER AL ARAB PRETO ASDAAF MASCULINO — 100 ml",
    marca: "LATTAFA",
    preco: 225,
    linhaPlanilha: 197,
    categoria: "Árabes"
  }),
  "LATTAFA|ANA ABIYEDH ROUGE LATTAFA — 100 ml": Object.freeze({
    nome: "ANA ABIYEDH ROUGE LATTAFA — 100 ml",
    marca: "LATTAFA",
    preco: 219,
    linhaPlanilha: 198,
    categoria: "Árabes"
  }),
  "LATTAFA|AJAYEB DUBAI PORTRAIT LATTAFA — 100 ml": Object.freeze({
    nome: "AJAYEB DUBAI PORTRAIT LATTAFA — 100 ml",
    marca: "LATTAFA",
    preco: 209,
    linhaPlanilha: 199,
    categoria: "Árabes"
  }),
  "LATTAFA|LATTAFA AMEER AL OUDH — 100 ml": Object.freeze({
    nome: "LATTAFA AMEER AL OUDH — 100 ml",
    marca: "LATTAFA",
    preco: 209,
    linhaPlanilha: 200,
    categoria: "Árabes"
  }),
  "LATTAFA|BODY MIST BADEE AL OUD BLUSH LATTAFA — 250 ml": Object.freeze({
    nome: "BODY MIST BADEE AL OUD BLUSH LATTAFA — 250 ml",
    marca: "LATTAFA",
    preco: 195,
    linhaPlanilha: 201,
    categoria: "Árabes"
  }),
  "LATTAFA|BODY MIST FAKHAR ROSE LATTAFA — 250 ml": Object.freeze({
    nome: "BODY MIST FAKHAR ROSE LATTAFA — 250 ml",
    marca: "LATTAFA",
    preco: 195,
    linhaPlanilha: 202,
    categoria: "Árabes"
  }),
  "LATTAFA|BODY MIST HAYA LATTAFA — 250 ml": Object.freeze({
    nome: "BODY MIST HAYA LATTAFA — 250 ml",
    marca: "LATTAFA",
    preco: 195,
    linhaPlanilha: 203,
    categoria: "Árabes"
  }),
  "LATTAFA|BODY MIST LAYAAN LATTAFA — 250 ml": Object.freeze({
    nome: "BODY MIST LAYAAN LATTAFA — 250 ml",
    marca: "LATTAFA",
    preco: 195,
    linhaPlanilha: 204,
    categoria: "Árabes"
  }),
  "LATTAFA|BODY MIST MAYAR CHERRY LATTAFA — 250 ml": Object.freeze({
    nome: "BODY MIST MAYAR CHERRY LATTAFA — 250 ml",
    marca: "LATTAFA",
    preco: 195,
    linhaPlanilha: 205,
    categoria: "Árabes"
  }),
  "LATTAFA|BODY MIST MAYAR NATURAL LATTAFA — 250 ml": Object.freeze({
    nome: "BODY MIST MAYAR NATURAL LATTAFA — 250 ml",
    marca: "LATTAFA",
    preco: 195,
    linhaPlanilha: 206,
    categoria: "Árabes"
  }),
  "LATTAFA|BODY MIST TERIAQ LATTAFA — 250 ml": Object.freeze({
    nome: "BODY MIST TERIAQ LATTAFA — 250 ml",
    marca: "LATTAFA",
    preco: 195,
    linhaPlanilha: 207,
    categoria: "Árabes"
  }),
  "LATTAFA|BODY MIST YARA ROSA LATTAFA — 250 ml": Object.freeze({
    nome: "BODY MIST YARA ROSA LATTAFA — 250 ml",
    marca: "LATTAFA",
    preco: 195,
    linhaPlanilha: 208,
    categoria: "Árabes"
  }),
  "LATTAFA|BODY MIST YARA TOUS LATTAFA — 250 ml": Object.freeze({
    nome: "BODY MIST YARA TOUS LATTAFA — 250 ml",
    marca: "LATTAFA",
    preco: 195,
    linhaPlanilha: 209,
    categoria: "Árabes"
  }),
  "MAISON AL HAMBRA|LÉONIE MAISON ALHAMBRA — 100 ml": Object.freeze({
    nome: "LÉONIE MAISON ALHAMBRA — 100 ml",
    marca: "MAISON AL HAMBRA",
    preco: 325,
    linhaPlanilha: 210,
    categoria: "Árabes"
  }),
  "MAISON AL HAMBRA|SO CANDID MASCULINO MAISON ALHAMBRA — 100 ml": Object.freeze({
    nome: "SO CANDID MASCULINO MAISON ALHAMBRA — 100 ml",
    marca: "MAISON AL HAMBRA",
    preco: 325,
    linhaPlanilha: 211,
    categoria: "Árabes"
  }),
  "MAISON AL HAMBRA|DELILAH FEMME MAISON FEMININO — 100 ml": Object.freeze({
    nome: "DELILAH FEMME MAISON FEMININO — 100 ml",
    marca: "MAISON AL HAMBRA",
    preco: 319,
    linhaPlanilha: 212,
    categoria: "Árabes"
  }),
  "MAISON AL HAMBRA|DETONATE FOR WOMEN MAISON ALHAMBRA — 100 ml": Object.freeze({
    nome: "DETONATE FOR WOMEN MAISON ALHAMBRA — 100 ml",
    marca: "MAISON AL HAMBRA",
    preco: 319,
    linhaPlanilha: 213,
    categoria: "Árabes"
  }),
  "MAISON AL HAMBRA|MINDSET ALHAMBRA — 100 ml": Object.freeze({
    nome: "MINDSET ALHAMBRA — 100 ml",
    marca: "MAISON AL HAMBRA",
    preco: 310,
    linhaPlanilha: 214,
    categoria: "Árabes"
  }),
  "MAISON AL HAMBRA|ROSE SEDUCTION VIP POUR FEMME ALHAMBRA — 100 ml": Object.freeze({
    nome: "ROSE SEDUCTION VIP POUR FEMME ALHAMBRA — 100 ml",
    marca: "MAISON AL HAMBRA",
    preco: 309,
    linhaPlanilha: 215,
    categoria: "Árabes"
  }),
  "MAISON AL HAMBRA|AZURA GLACE MAISON ALHAMBRA — 100 ml": Object.freeze({
    nome: "AZURA GLACE MAISON ALHAMBRA — 100 ml",
    marca: "MAISON AL HAMBRA",
    preco: 299,
    linhaPlanilha: 216,
    categoria: "Árabes"
  }),
  "MAISON AL HAMBRA|BLANC DELILAH ALHAMBRA — 100 ml": Object.freeze({
    nome: "BLANC DELILAH ALHAMBRA — 100 ml",
    marca: "MAISON AL HAMBRA",
    preco: 299,
    linhaPlanilha: 217,
    categoria: "Árabes"
  }),
  "MAISON AL HAMBRA|IT MAISON ALHAMBRA — 100 ml": Object.freeze({
    nome: "IT MAISON ALHAMBRA — 100 ml",
    marca: "MAISON AL HAMBRA",
    preco: 289,
    linhaPlanilha: 218,
    categoria: "Árabes"
  }),
  "MAISON AL HAMBRA|ATHENA MAISON ALHAMBRA — 100 ml": Object.freeze({
    nome: "ATHENA MAISON ALHAMBRA — 100 ml",
    marca: "MAISON AL HAMBRA",
    preco: 280,
    linhaPlanilha: 219,
    categoria: "Árabes"
  }),
  "MAISON AL HAMBRA|FANTASME JEAN LOWE ALHAMBRA — 100 ml": Object.freeze({
    nome: "FANTASME JEAN LOWE ALHAMBRA — 100 ml",
    marca: "MAISON AL HAMBRA",
    preco: 280,
    linhaPlanilha: 220,
    categoria: "Árabes"
  }),
  "MAISON AL HAMBRA|JARDIN DE REVÊ MAISON ALHAMBRA — 100 ml": Object.freeze({
    nome: "JARDIN DE REVÊ MAISON ALHAMBRA — 100 ml",
    marca: "MAISON AL HAMBRA",
    preco: 280,
    linhaPlanilha: 221,
    categoria: "Árabes"
  }),
  "MAISON AL HAMBRA|AZURE JEAN LOWE ALHAMBRA — 100 ml": Object.freeze({
    nome: "AZURE JEAN LOWE ALHAMBRA — 100 ml",
    marca: "MAISON AL HAMBRA",
    preco: 279,
    linhaPlanilha: 222,
    categoria: "Árabes"
  }),
  "MAISON AL HAMBRA|SUMMER JEAN LOWE ALHAMBRA — 100 ml": Object.freeze({
    nome: "SUMMER JEAN LOWE ALHAMBRA — 100 ml",
    marca: "MAISON AL HAMBRA",
    preco: 279,
    linhaPlanilha: 223,
    categoria: "Árabes"
  }),
  "MAISON AL HAMBRA|VERDE AURA JEAN LOWE ALHAMBRA — 100 ml": Object.freeze({
    nome: "VERDE AURA JEAN LOWE ALHAMBRA — 100 ml",
    marca: "MAISON AL HAMBRA",
    preco: 279,
    linhaPlanilha: 224,
    categoria: "Árabes"
  }),
  "MAISON AL HAMBRA|VIBE JEAN LOWE ALHAMBRA — 100 ml": Object.freeze({
    nome: "VIBE JEAN LOWE ALHAMBRA — 100 ml",
    marca: "MAISON AL HAMBRA",
    preco: 279,
    linhaPlanilha: 225,
    categoria: "Árabes"
  }),
  "MAISON AL HAMBRA|BLOSSOM OLIVIA ALHAMBRA — 100 ml": Object.freeze({
    nome: "BLOSSOM OLIVIA ALHAMBRA — 100 ml",
    marca: "MAISON AL HAMBRA",
    preco: 270,
    linhaPlanilha: 226,
    categoria: "Árabes"
  }),
  "MAISON AL HAMBRA|JEAN LOWE IMMORTEL MASCULINO ALHAMBRA — 100 ml": Object.freeze({
    nome: "JEAN LOWE IMMORTEL MASCULINO ALHAMBRA — 100 ml",
    marca: "MAISON AL HAMBRA",
    preco: 270,
    linhaPlanilha: 227,
    categoria: "Árabes"
  }),
  "MAISON AL HAMBRA|INFINI MUSK MAISON ALHAMBRW — 100 ml": Object.freeze({
    nome: "INFINI MUSK MAISON ALHAMBRW — 100 ml",
    marca: "MAISON AL HAMBRA",
    preco: 269,
    linhaPlanilha: 228,
    categoria: "Árabes"
  }),
  "MAISON AL HAMBRA|LA VOIE FEMININO MAISON — 100 ml": Object.freeze({
    nome: "LA VOIE FEMININO MAISON — 100 ml",
    marca: "MAISON AL HAMBRA",
    preco: 269,
    linhaPlanilha: 229,
    categoria: "Árabes"
  }),
  "MAISON AL HAMBRA|LAST NIGHT IN MIAMI ALHAMBRA — 100 ml": Object.freeze({
    nome: "LAST NIGHT IN MIAMI ALHAMBRA — 100 ml",
    marca: "MAISON AL HAMBRA",
    preco: 269,
    linhaPlanilha: 230,
    categoria: "Árabes"
  }),
  "MAISON AL HAMBRA|NO.2 MEN ALHAMBRA — 100 ml": Object.freeze({
    nome: "NO.2 MEN ALHAMBRA — 100 ml",
    marca: "MAISON AL HAMBRA",
    preco: 260,
    linhaPlanilha: 231,
    categoria: "Árabes"
  }),
  "MAISON AL HAMBRA|AQUA JORGE DI PROFUMO ALHAMBRA — 100 ml": Object.freeze({
    nome: "AQUA JORGE DI PROFUMO ALHAMBRA — 100 ml",
    marca: "MAISON AL HAMBRA",
    preco: 259,
    linhaPlanilha: 232,
    categoria: "Árabes"
  }),
  "MAISON AL HAMBRA|COEUR BLOSSOM MAISON ALHAMBRA — 100 ml": Object.freeze({
    nome: "COEUR BLOSSOM MAISON ALHAMBRA — 100 ml",
    marca: "MAISON AL HAMBRA",
    preco: 259,
    linhaPlanilha: 233,
    categoria: "Árabes"
  }),
  "MAISON AL HAMBRA|UNK. NO IDENTITY MAISON ALHAMBRA — 100 ml": Object.freeze({
    nome: "UNK. NO IDENTITY MAISON ALHAMBRA — 100 ml",
    marca: "MAISON AL HAMBRA",
    preco: 259,
    linhaPlanilha: 234,
    categoria: "Árabes"
  }),
  "MAISON AL HAMBRA|VICTORIOSO TRADICIONAL ALHAMBRA — 100 ml": Object.freeze({
    nome: "VICTORIOSO TRADICIONAL ALHAMBRA — 100 ml",
    marca: "MAISON AL HAMBRA",
    preco: 259,
    linhaPlanilha: 235,
    categoria: "Árabes"
  }),
  "MAISON AL HAMBRA|BRONZE FOR MAN ALHAMBRA — 100 ml": Object.freeze({
    nome: "BRONZE FOR MAN ALHAMBRA — 100 ml",
    marca: "MAISON AL HAMBRA",
    preco: 250,
    linhaPlanilha: 236,
    categoria: "Árabes"
  }),
  "MAISON AL HAMBRA|JORGE DEEP BLUE DI PROFUMO ALHAMBRA — 100 ml": Object.freeze({
    nome: "JORGE DEEP BLUE DI PROFUMO ALHAMBRA — 100 ml",
    marca: "MAISON AL HAMBRA",
    preco: 250,
    linhaPlanilha: 237,
    categoria: "Árabes"
  }),
  "MAISON AL HAMBRA|JORGE DI PROFUMO MASCULINO MAISON — 100 ml": Object.freeze({
    nome: "JORGE DI PROFUMO MASCULINO MAISON — 100 ml",
    marca: "MAISON AL HAMBRA",
    preco: 250,
    linhaPlanilha: 238,
    categoria: "Árabes"
  }),
  "MAISON AL HAMBRA|MYTH VICTORIOSO ALHAMBRA — 100 ml": Object.freeze({
    nome: "MYTH VICTORIOSO ALHAMBRA — 100 ml",
    marca: "MAISON AL HAMBRA",
    preco: 250,
    linhaPlanilha: 239,
    categoria: "Árabes"
  }),
  "MAISON AL HAMBRA|SUMMIT ELIXIR ALHAMBRA — 100 ml": Object.freeze({
    nome: "SUMMIT ELIXIR ALHAMBRA — 100 ml",
    marca: "MAISON AL HAMBRA",
    preco: 250,
    linhaPlanilha: 240,
    categoria: "Árabes"
  }),
  "MAISON AL HAMBRA|TRADICIONAL LA VIVACITE MAISON — 100 ml": Object.freeze({
    nome: "TRADICIONAL LA VIVACITE MAISON — 100 ml",
    marca: "MAISON AL HAMBRA",
    preco: 250,
    linhaPlanilha: 241,
    categoria: "Árabes"
  }),
  "MAISON AL HAMBRA|GLACIER FLORA MAISON ALHAMBRA — 100 ml": Object.freeze({
    nome: "GLACIER FLORA MAISON ALHAMBRA — 100 ml",
    marca: "MAISON AL HAMBRA",
    preco: 249,
    linhaPlanilha: 242,
    categoria: "Árabes"
  }),
  "MAISON AL HAMBRA|SO GLAM ROUGE INTENSE ALHAMBRA — 100 ml": Object.freeze({
    nome: "SO GLAM ROUGE INTENSE ALHAMBRA — 100 ml",
    marca: "MAISON AL HAMBRA",
    preco: 249,
    linhaPlanilha: 243,
    categoria: "Árabes"
  }),
  "MAISON AL HAMBRA|INTRUDE ALHAMBRA — 100 ml": Object.freeze({
    nome: "INTRUDE ALHAMBRA — 100 ml",
    marca: "MAISON AL HAMBRA",
    preco: 240,
    linhaPlanilha: 244,
    categoria: "Árabes"
  }),
  "MAISON AL HAMBRA|SCEPTRE AMAZONITE UNISSEX MAISON — 100 ml": Object.freeze({
    nome: "SCEPTRE AMAZONITE UNISSEX MAISON — 100 ml",
    marca: "MAISON AL HAMBRA",
    preco: 240,
    linhaPlanilha: 245,
    categoria: "Árabes"
  }),
  "MAISON AL HAMBRA|ALIVE NOW MAISON ALHAMBRA — 100 ml": Object.freeze({
    nome: "ALIVE NOW MAISON ALHAMBRA — 100 ml",
    marca: "MAISON AL HAMBRA",
    preco: 239,
    linhaPlanilha: 246,
    categoria: "Árabes"
  }),
  "MAISON AL HAMBRA|IN PERFECT HARMONY MAISON ALHAMBRA — 60 ml": Object.freeze({
    nome: "IN PERFECT HARMONY MAISON ALHAMBRA — 60 ml",
    marca: "MAISON AL HAMBRA",
    preco: 239,
    linhaPlanilha: 247,
    categoria: "Árabes"
  }),
  "MAISON AL HAMBRA|MAISON ALHAMBRA CORAL BLUSH — 80 ml": Object.freeze({
    nome: "MAISON ALHAMBRA CORAL BLUSH — 80 ml",
    marca: "MAISON AL HAMBRA",
    preco: 239,
    linhaPlanilha: 248,
    categoria: "Árabes"
  }),
  "MAISON AL HAMBRA|OASIS MAISON ALHAMBRA — 100 ml": Object.freeze({
    nome: "OASIS MAISON ALHAMBRA — 100 ml",
    marca: "MAISON AL HAMBRA",
    preco: 239,
    linhaPlanilha: 249,
    categoria: "Árabes"
  }),
  "FRENCH AVENUE|FRENCH AVENUE LIQUID BRUN LIMITED EDITION — 150 ml": Object.freeze({
    nome: "FRENCH AVENUE LIQUID BRUN LIMITED EDITION — 150 ml",
    marca: "FRENCH AVENUE",
    preco: 479,
    linhaPlanilha: 250,
    categoria: "Árabes"
  }),
  "FRENCH AVENUE|FRENCH AVENUE KIT AROMATIX SUMMER VIBES BLUE — 5x30 ml": Object.freeze({
    nome: "FRENCH AVENUE KIT AROMATIX SUMMER VIBES BLUE — 5x30 ml",
    marca: "FRENCH AVENUE",
    preco: 469,
    linhaPlanilha: 251,
    categoria: "Árabes"
  }),
  "FRENCH AVENUE|FRENCH AVENUE SPECTRE GHOST — 100 ml": Object.freeze({
    nome: "FRENCH AVENUE SPECTRE GHOST — 100 ml",
    marca: "FRENCH AVENUE",
    preco: 399,
    linhaPlanilha: 252,
    categoria: "Árabes"
  }),
  "FRENCH AVENUE|FRENCH AVENUE LIQUID BRUN — 100 ml": Object.freeze({
    nome: "FRENCH AVENUE LIQUID BRUN — 100 ml",
    marca: "FRENCH AVENUE",
    preco: 369,
    linhaPlanilha: 253,
    categoria: "Árabes"
  }),
  "FRENCH AVENUE|FRENCH AVENUE MARMARA — 100 ml": Object.freeze({
    nome: "FRENCH AVENUE MARMARA — 100 ml",
    marca: "FRENCH AVENUE",
    preco: 369,
    linhaPlanilha: 254,
    categoria: "Árabes"
  }),
  "FRENCH AVENUE|FRENCH AVENUE NABATIEH — 100 ml": Object.freeze({
    nome: "FRENCH AVENUE NABATIEH — 100 ml",
    marca: "FRENCH AVENUE",
    preco: 369,
    linhaPlanilha: 255,
    categoria: "Árabes"
  }),
  "FRENCH AVENUE|FRENCH AVENUE SAFARI BREEZE — 100 ml": Object.freeze({
    nome: "FRENCH AVENUE SAFARI BREEZE — 100 ml",
    marca: "FRENCH AVENUE",
    preco: 369,
    linhaPlanilha: 256,
    categoria: "Árabes"
  }),
  "FRENCH AVENUE|FRENCH AVENUE ATLANTIS EXTRAIT — 100 ml": Object.freeze({
    nome: "FRENCH AVENUE ATLANTIS EXTRAIT — 100 ml",
    marca: "FRENCH AVENUE",
    preco: 349,
    linhaPlanilha: 257,
    categoria: "Árabes"
  }),
  "FRENCH AVENUE|FRENCH AVENUE GRECIA — 100 ml": Object.freeze({
    nome: "FRENCH AVENUE GRECIA — 100 ml",
    marca: "FRENCH AVENUE",
    preco: 349,
    linhaPlanilha: 258,
    categoria: "Árabes"
  }),
  "FRENCH AVENUE|FRENCH AVENUE IRIDA — 100 ml": Object.freeze({
    nome: "FRENCH AVENUE IRIDA — 100 ml",
    marca: "FRENCH AVENUE",
    preco: 349,
    linhaPlanilha: 259,
    categoria: "Árabes"
  }),
  "FRENCH AVENUE|FRENCH AVENUE VULCAN FEU — 100 ml": Object.freeze({
    nome: "FRENCH AVENUE VULCAN FEU — 100 ml",
    marca: "FRENCH AVENUE",
    preco: 349,
    linhaPlanilha: 260,
    categoria: "Árabes"
  }),
  "FRENCH AVENUE|FRENCH AVENUE VENENO BIANCO — 100 ml": Object.freeze({
    nome: "FRENCH AVENUE VENENO BIANCO — 100 ml",
    marca: "FRENCH AVENUE",
    preco: 339,
    linhaPlanilha: 261,
    categoria: "Árabes"
  }),
  "FRENCH AVENUE|FRENCH AVENUE CHAOS — 100 ml": Object.freeze({
    nome: "FRENCH AVENUE CHAOS — 100 ml",
    marca: "FRENCH AVENUE",
    preco: 329,
    linhaPlanilha: 262,
    categoria: "Árabes"
  }),
  "FRENCH AVENUE|FRENCH AVENUE DELLA — 100 ml": Object.freeze({
    nome: "FRENCH AVENUE DELLA — 100 ml",
    marca: "FRENCH AVENUE",
    preco: 329,
    linhaPlanilha: 263,
    categoria: "Árabes"
  }),
  "FRENCH AVENUE|FRENCH AVENUE HAYDAN — 100 ml": Object.freeze({
    nome: "FRENCH AVENUE HAYDAN — 100 ml",
    marca: "FRENCH AVENUE",
    preco: 329,
    linhaPlanilha: 264,
    categoria: "Árabes"
  }),
  "FRENCH AVENUE|FRENCH AVENUE LE FALCON — 100 ml": Object.freeze({
    nome: "FRENCH AVENUE LE FALCON — 100 ml",
    marca: "FRENCH AVENUE",
    preco: 329,
    linhaPlanilha: 265,
    categoria: "Árabes"
  }),
  "FRENCH AVENUE|FRENCH AVENUE OLENA — 100 ml": Object.freeze({
    nome: "FRENCH AVENUE OLENA — 100 ml",
    marca: "FRENCH AVENUE",
    preco: 329,
    linhaPlanilha: 266,
    categoria: "Árabes"
  }),
  "FRENCH AVENUE|FRENCH AVENUE VENENO SCARLET — 100 ml": Object.freeze({
    nome: "FRENCH AVENUE VENENO SCARLET — 100 ml",
    marca: "FRENCH AVENUE",
    preco: 329,
    linhaPlanilha: 267,
    categoria: "Árabes"
  }),
  "FRENCH AVENUE|FRENCH AVENUE AZZURE AOUD — 100 ml": Object.freeze({
    nome: "FRENCH AVENUE AZZURE AOUD — 100 ml",
    marca: "FRENCH AVENUE",
    preco: 319,
    linhaPlanilha: 268,
    categoria: "Árabes"
  }),
  "FRENCH AVENUE|GENESIS GEMINI FRENCH — 100 ml": Object.freeze({
    nome: "GENESIS GEMINI FRENCH — 100 ml",
    marca: "FRENCH AVENUE",
    preco: 319,
    linhaPlanilha: 269,
    categoria: "Árabes"
  }),
  "FRENCH AVENUE|GENESIS LEO FRENCH — 100 ml": Object.freeze({
    nome: "GENESIS LEO FRENCH — 100 ml",
    marca: "FRENCH AVENUE",
    preco: 319,
    linhaPlanilha: 270,
    categoria: "Árabes"
  }),
  "FRENCH AVENUE|GENESIS PISCES FRENCG — 100 ml": Object.freeze({
    nome: "GENESIS PISCES FRENCG — 100 ml",
    marca: "FRENCH AVENUE",
    preco: 319,
    linhaPlanilha: 271,
    categoria: "Árabes"
  }),
  "FRENCH AVENUE|GENESIS TAURUS FRENCH — 100 ml": Object.freeze({
    nome: "GENESIS TAURUS FRENCH — 100 ml",
    marca: "FRENCH AVENUE",
    preco: 319,
    linhaPlanilha: 272,
    categoria: "Árabes"
  }),
  "FRENCH AVENUE|FRENCH AVENUE VULCAN BAIE (ROSA) — 100 ml": Object.freeze({
    nome: "FRENCH AVENUE VULCAN BAIE (ROSA) — 100 ml",
    marca: "FRENCH AVENUE",
    preco: 309,
    linhaPlanilha: 273,
    categoria: "Árabes"
  }),
  "FRENCH AVENUE|FRENCH AVENUE VULCAN SABLE (MARROM) — 100 ml": Object.freeze({
    nome: "FRENCH AVENUE VULCAN SABLE (MARROM) — 100 ml",
    marca: "FRENCH AVENUE",
    preco: 299,
    linhaPlanilha: 274,
    categoria: "Árabes"
  }),
  "FRENCH AVENUE|FRENCH AVENUE COCOA MORADO — 100 ml": Object.freeze({
    nome: "FRENCH AVENUE COCOA MORADO — 100 ml",
    marca: "FRENCH AVENUE",
    preco: 280,
    linhaPlanilha: 275,
    categoria: "Árabes"
  }),
  "FRENCH AVENUE|FRENCH AVENUE SWEET PARADISE — 100 ml": Object.freeze({
    nome: "FRENCH AVENUE SWEET PARADISE — 100 ml",
    marca: "FRENCH AVENUE",
    preco: 269,
    linhaPlanilha: 276,
    categoria: "Árabes"
  }),
  "FRENCH AVENUE|FRENCH AVENUE TROPICAL KISS — 100 ml": Object.freeze({
    nome: "FRENCH AVENUE TROPICAL KISS — 100 ml",
    marca: "FRENCH AVENUE",
    preco: 269,
    linhaPlanilha: 277,
    categoria: "Árabes"
  }),
  "AURORA SCENTS|AURORA SCENTS SUMMER — 100 ml": Object.freeze({
    nome: "AURORA SCENTS SUMMER — 100 ml",
    marca: "AURORA SCENTS",
    preco: 409,
    linhaPlanilha: 278,
    categoria: "Árabes"
  }),
  "AURORA SCENTS|CHERRY IN THE WOODS AURORA — 100 ml": Object.freeze({
    nome: "CHERRY IN THE WOODS AURORA — 100 ml",
    marca: "AURORA SCENTS",
    preco: 409,
    linhaPlanilha: 279,
    categoria: "Árabes"
  }),
  "AURORA SCENTS|LA BETE DU GEVAUDAN AURORA SCENTS — 100 ml": Object.freeze({
    nome: "LA BETE DU GEVAUDAN AURORA SCENTS — 100 ml",
    marca: "AURORA SCENTS",
    preco: 409,
    linhaPlanilha: 280,
    categoria: "Árabes"
  }),
  "AURORA SCENTS|GEMINI & GEMINI BLOOM AURORA — 2x50 ml": Object.freeze({
    nome: "GEMINI & GEMINI BLOOM AURORA — 2x50 ml",
    marca: "AURORA SCENTS",
    preco: 400,
    linhaPlanilha: 281,
    categoria: "Árabes"
  }),
  "AURORA SCENTS|DECIDUOUS WINTER AURORA — 100 ml": Object.freeze({
    nome: "DECIDUOUS WINTER AURORA — 100 ml",
    marca: "AURORA SCENTS",
    preco: 390,
    linhaPlanilha: 282,
    categoria: "Árabes"
  }),
  "AURORA SCENTS|MOON DUST AURORA — 100 ml": Object.freeze({
    nome: "MOON DUST AURORA — 100 ml",
    marca: "AURORA SCENTS",
    preco: 379,
    linhaPlanilha: 283,
    categoria: "Árabes"
  }),
  "AURORA SCENTS|RAGE OF THE OCEAN AURORA — 100 ml": Object.freeze({
    nome: "RAGE OF THE OCEAN AURORA — 100 ml",
    marca: "AURORA SCENTS",
    preco: 379,
    linhaPlanilha: 284,
    categoria: "Árabes"
  }),
  "AURORA SCENTS|ROYAL GREEN AURORA — 100 ml": Object.freeze({
    nome: "ROYAL GREEN AURORA — 100 ml",
    marca: "AURORA SCENTS",
    preco: 379,
    linhaPlanilha: 285,
    categoria: "Árabes"
  }),
  "AURORA SCENTS|SAFFRON EXTRAIT AURORA — 100 ml": Object.freeze({
    nome: "SAFFRON EXTRAIT AURORA — 100 ml",
    marca: "AURORA SCENTS",
    preco: 379,
    linhaPlanilha: 286,
    categoria: "Árabes"
  }),
  "AURORA SCENTS|AURA GOLD AURORA — 100 ml": Object.freeze({
    nome: "AURA GOLD AURORA — 100 ml",
    marca: "AURORA SCENTS",
    preco: 370,
    linhaPlanilha: 287,
    categoria: "Árabes"
  }),
  "AURORA SCENTS|NOIR GEMINI & GEMINI AURORA — 2x50 ml": Object.freeze({
    nome: "NOIR GEMINI & GEMINI AURORA — 2x50 ml",
    marca: "AURORA SCENTS",
    preco: 370,
    linhaPlanilha: 288,
    categoria: "Árabes"
  }),
  "AURORA SCENTS|ELITE VIP AURORA — 100 ml": Object.freeze({
    nome: "ELITE VIP AURORA — 100 ml",
    marca: "AURORA SCENTS",
    preco: 360,
    linhaPlanilha: 289,
    categoria: "Árabes"
  }),
  "AURORA SCENTS|HABANERA BLACK AURORA — 80 ml": Object.freeze({
    nome: "HABANERA BLACK AURORA — 80 ml",
    marca: "AURORA SCENTS",
    preco: 359,
    linhaPlanilha: 290,
    categoria: "Árabes"
  }),
  "AURORA SCENTS|HABANERA RED AURORA — 80 ml": Object.freeze({
    nome: "HABANERA RED AURORA — 80 ml",
    marca: "AURORA SCENTS",
    preco: 359,
    linhaPlanilha: 291,
    categoria: "Árabes"
  }),
  "AURORA SCENTS|HABANERA WHITE AURORA — 80 ml": Object.freeze({
    nome: "HABANERA WHITE AURORA — 80 ml",
    marca: "AURORA SCENTS",
    preco: 359,
    linhaPlanilha: 292,
    categoria: "Árabes"
  }),
  "AURORA SCENTS|CLEOPATRA AURORA SCENTS — 100 ml": Object.freeze({
    nome: "CLEOPATRA AURORA SCENTS — 100 ml",
    marca: "AURORA SCENTS",
    preco: 350,
    linhaPlanilha: 293,
    categoria: "Árabes"
  }),
  "AURORA SCENTS|PHARAOH AURORA — 100 ml": Object.freeze({
    nome: "PHARAOH AURORA — 100 ml",
    marca: "AURORA SCENTS",
    preco: 350,
    linhaPlanilha: 294,
    categoria: "Árabes"
  }),
  "AURORA SCENTS|TRADICIONAL ELITE AURORA — 100 ml": Object.freeze({
    nome: "TRADICIONAL ELITE AURORA — 100 ml",
    marca: "AURORA SCENTS",
    preco: 349,
    linhaPlanilha: 295,
    categoria: "Árabes"
  }),
  "AURORA SCENTS|AURORA SCENTS OLIBANUM — 100 ml": Object.freeze({
    nome: "AURORA SCENTS OLIBANUM — 100 ml",
    marca: "AURORA SCENTS",
    preco: 329,
    linhaPlanilha: 296,
    categoria: "Árabes"
  }),
  "AURORA SCENTS|ILLICIT AURORA — 100 ml": Object.freeze({
    nome: "ILLICIT AURORA — 100 ml",
    marca: "AURORA SCENTS",
    preco: 329,
    linhaPlanilha: 297,
    categoria: "Árabes"
  }),
  "MAISON ASRAR|MUHARIB ASRAR — 100 ml": Object.freeze({
    nome: "MUHARIB ASRAR — 100 ml",
    marca: "MAISON ASRAR",
    preco: 529,
    linhaPlanilha: 298,
    categoria: "Árabes"
  }),
  "MAISON ASRAR|VANGUARD ASRAR — 100 ml": Object.freeze({
    nome: "VANGUARD ASRAR — 100 ml",
    marca: "MAISON ASRAR",
    preco: 529,
    linhaPlanilha: 299,
    categoria: "Árabes"
  }),
  "MAISON ASRAR|REGENT ASRAR — 100 ml": Object.freeze({
    nome: "REGENT ASRAR — 100 ml",
    marca: "MAISON ASRAR",
    preco: 489,
    linhaPlanilha: 300,
    categoria: "Árabes"
  }),
  "MAISON ASRAR|THRILLER MAISON ASRAR — 100 ml": Object.freeze({
    nome: "THRILLER MAISON ASRAR — 100 ml",
    marca: "MAISON ASRAR",
    preco: 489,
    linhaPlanilha: 301,
    categoria: "Árabes"
  }),
  "MAISON ASRAR|FARIS AL ARAB ASRAR — 100 ml": Object.freeze({
    nome: "FARIS AL ARAB ASRAR — 100 ml",
    marca: "MAISON ASRAR",
    preco: 470,
    linhaPlanilha: 302,
    categoria: "Árabes"
  }),
  "MAISON ASRAR|TREASURE MAISON ASRAR — 100 ml": Object.freeze({
    nome: "TREASURE MAISON ASRAR — 100 ml",
    marca: "MAISON ASRAR",
    preco: 470,
    linhaPlanilha: 303,
    categoria: "Árabes"
  }),
  "MAISON ASRAR|VANILLA VOYAGE FEMININO ASRAR — 100 ml": Object.freeze({
    nome: "VANILLA VOYAGE FEMININO ASRAR — 100 ml",
    marca: "MAISON ASRAR",
    preco: 419,
    linhaPlanilha: 304,
    categoria: "Árabes"
  }),
  "MAISON ASRAR|LEGACY ASRAR — 100 ml": Object.freeze({
    nome: "LEGACY ASRAR — 100 ml",
    marca: "MAISON ASRAR",
    preco: 409,
    linhaPlanilha: 305,
    categoria: "Árabes"
  }),
  "MAISON ASRAR|ROSÉ ASRAR — 100 ml": Object.freeze({
    nome: "ROSÉ ASRAR — 100 ml",
    marca: "MAISON ASRAR",
    preco: 390,
    linhaPlanilha: 306,
    categoria: "Árabes"
  }),
  "MAISON ASRAR|SILVER ELIXIR UNISSEX ASRAR — 100 ml": Object.freeze({
    nome: "SILVER ELIXIR UNISSEX ASRAR — 100 ml",
    marca: "MAISON ASRAR",
    preco: 370,
    linhaPlanilha: 307,
    categoria: "Árabes"
  }),
  "MAISON ASRAR|MAISON ASRAR INFINA — 100 ml": Object.freeze({
    nome: "MAISON ASRAR INFINA — 100 ml",
    marca: "MAISON ASRAR",
    preco: 359,
    linhaPlanilha: 308,
    categoria: "Árabes"
  }),
  "MAISON ASRAR|MAISON ASRAR LIBRAE — 100 ml": Object.freeze({
    nome: "MAISON ASRAR LIBRAE — 100 ml",
    marca: "MAISON ASRAR",
    preco: 359,
    linhaPlanilha: 309,
    categoria: "Árabes"
  }),
  "MAISON ASRAR|AURA VANILLA ASRAR — 100 ml": Object.freeze({
    nome: "AURA VANILLA ASRAR — 100 ml",
    marca: "MAISON ASRAR",
    preco: 349,
    linhaPlanilha: 310,
    categoria: "Árabes"
  }),
  "MAISON ASRAR|MAISON ASRAR LEO — 100 ml": Object.freeze({
    nome: "MAISON ASRAR LEO — 100 ml",
    marca: "MAISON ASRAR",
    preco: 329,
    linhaPlanilha: 311,
    categoria: "Árabes"
  }),
  "MAISON ASRAR|REY UNISSEX ASRAR — 100 ml": Object.freeze({
    nome: "REY UNISSEX ASRAR — 100 ml",
    marca: "MAISON ASRAR",
    preco: 329,
    linhaPlanilha: 312,
    categoria: "Árabes"
  }),
  "MAISON ASRAR|THRONE ECLIPSE ASRAR — 100 ml": Object.freeze({
    nome: "THRONE ECLIPSE ASRAR — 100 ml",
    marca: "MAISON ASRAR",
    preco: 329,
    linhaPlanilha: 313,
    categoria: "Árabes"
  }),
  "MAISON ASRAR|GOLD NOIR ASRAR — 100 ml": Object.freeze({
    nome: "GOLD NOIR ASRAR — 100 ml",
    marca: "MAISON ASRAR",
    preco: 320,
    linhaPlanilha: 314,
    categoria: "Árabes"
  }),
  "MAISON ASRAR|OH HONEY ASRAR — 100 ml": Object.freeze({
    nome: "OH HONEY ASRAR — 100 ml",
    marca: "MAISON ASRAR",
    preco: 319,
    linhaPlanilha: 315,
    categoria: "Árabes"
  }),
  "MAISON ASRAR|ASRAR MOHRA — 100 ml": Object.freeze({
    nome: "ASRAR MOHRA — 100 ml",
    marca: "MAISON ASRAR",
    preco: 279,
    linhaPlanilha: 316,
    categoria: "Árabes"
  }),
  "MAISON ASRAR|MAISON ASRAR ASEEL — 100 ml": Object.freeze({
    nome: "MAISON ASRAR ASEEL — 100 ml",
    marca: "MAISON ASRAR",
    preco: 279,
    linhaPlanilha: 317,
    categoria: "Árabes"
  }),
  "MAISON ASRAR|FLAIR MAISON ASRAR — 100 ml": Object.freeze({
    nome: "FLAIR MAISON ASRAR — 100 ml",
    marca: "MAISON ASRAR",
    preco: 269,
    linhaPlanilha: 318,
    categoria: "Árabes"
  }),
  "MAISON ASRAR|SUNSET IN CAPRI ASRAR — 90 ml": Object.freeze({
    nome: "SUNSET IN CAPRI ASRAR — 90 ml",
    marca: "MAISON ASRAR",
    preco: 259,
    linhaPlanilha: 319,
    categoria: "Árabes"
  }),
  "ORIENTICA|NARDO OUD UNISSEX LUXURY ORIENTICA — 80 ml": Object.freeze({
    nome: "NARDO OUD UNISSEX LUXURY ORIENTICA — 80 ml",
    marca: "ORIENTICA",
    preco: 629,
    linhaPlanilha: 320,
    categoria: "Árabes"
  }),
  "ORIENTICA|GIFTSET ROYAL AMBER 80ML+7,5ML+2X10ML — 80 ml": Object.freeze({
    nome: "GIFTSET ROYAL AMBER 80ML+7,5ML+2X10ML — 80 ml",
    marca: "ORIENTICA",
    preco: 599,
    linhaPlanilha: 321,
    categoria: "Árabes"
  }),
  "ORIENTICA|ORIENTICA AZURE FANTASY - UNISSEX — 80 ml": Object.freeze({
    nome: "ORIENTICA AZURE FANTASY - UNISSEX — 80 ml",
    marca: "ORIENTICA",
    preco: 589,
    linhaPlanilha: 322,
    categoria: "Árabes"
  }),
  "ORIENTICA|ORIENTICA IMPERIAL JADE — 80 ml": Object.freeze({
    nome: "ORIENTICA IMPERIAL JADE — 80 ml",
    marca: "ORIENTICA",
    preco: 589,
    linhaPlanilha: 323,
    categoria: "Árabes"
  }),
  "ORIENTICA|ROYAL CROWN ORIENTICA — 80 ml": Object.freeze({
    nome: "ROYAL CROWN ORIENTICA — 80 ml",
    marca: "ORIENTICA",
    preco: 589,
    linhaPlanilha: 324,
    categoria: "Árabes"
  }),
  "ORIENTICA|ROYAL DYNASTY LUXURY UNISSEX ORIENTICA — 80 ml": Object.freeze({
    nome: "ROYAL DYNASTY LUXURY UNISSEX ORIENTICA — 80 ml",
    marca: "ORIENTICA",
    preco: 589,
    linhaPlanilha: 325,
    categoria: "Árabes"
  }),
  "ORIENTICA|ROYAL MONARCH ORIENTICA — 80 ml": Object.freeze({
    nome: "ROYAL MONARCH ORIENTICA — 80 ml",
    marca: "ORIENTICA",
    preco: 589,
    linhaPlanilha: 326,
    categoria: "Árabes"
  }),
  "ORIENTICA|DANIA LUXURY FEMININO ORIENTICA — 80 ml": Object.freeze({
    nome: "DANIA LUXURY FEMININO ORIENTICA — 80 ml",
    marca: "ORIENTICA",
    preco: 579,
    linhaPlanilha: 327,
    categoria: "Árabes"
  }),
  "ORIENTICA|ROSE ECLAT ORIENTICA — 80 ml": Object.freeze({
    nome: "ROSE ECLAT ORIENTICA — 80 ml",
    marca: "ORIENTICA",
    preco: 559,
    linhaPlanilha: 328,
    categoria: "Árabes"
  }),
  "ORIENTICA|ROYAL NOBLE LUXURY UNISSEX ORIENTICA — 80 ml": Object.freeze({
    nome: "ROYAL NOBLE LUXURY UNISSEX ORIENTICA — 80 ml",
    marca: "ORIENTICA",
    preco: 549,
    linhaPlanilha: 329,
    categoria: "Árabes"
  }),
  "ORIENTICA|ROYAL VICTORY ORIENTICA — 80 ml": Object.freeze({
    nome: "ROYAL VICTORY ORIENTICA — 80 ml",
    marca: "ORIENTICA",
    preco: 549,
    linhaPlanilha: 330,
    categoria: "Árabes"
  }),
  "ORIENTICA|CAFE ARABICA ORIENTICA — 80 ml": Object.freeze({
    nome: "CAFE ARABICA ORIENTICA — 80 ml",
    marca: "ORIENTICA",
    preco: 519,
    linhaPlanilha: 331,
    categoria: "Árabes"
  }),
  "ORIENTICA|GIFTSET BAG AMBER NOIR 80ML+7,5ML+ATOMIZER ORIENTICA — 80 ml": Object.freeze({
    nome: "GIFTSET BAG AMBER NOIR 80ML+7,5ML+ATOMIZER ORIENTICA — 80 ml",
    marca: "ORIENTICA",
    preco: 519,
    linhaPlanilha: 332,
    categoria: "Árabes"
  }),
  "ORIENTICA|GIFTSET BAG AMBER ROUGE 80ML+7,5ML+ATOMIZER — 80 ml": Object.freeze({
    nome: "GIFTSET BAG AMBER ROUGE 80ML+7,5ML+ATOMIZER — 80 ml",
    marca: "ORIENTICA",
    preco: 519,
    linhaPlanilha: 333,
    categoria: "Árabes"
  }),
  "ORIENTICA|PISTACHE ABSOLU ORIENTICA — 80 ml": Object.freeze({
    nome: "PISTACHE ABSOLU ORIENTICA — 80 ml",
    marca: "ORIENTICA",
    preco: 519,
    linhaPlanilha: 334,
    categoria: "Árabes"
  }),
  "ORIENTICA|GIFT BLEU+ROYAL AMB+AMBER 3X30ML ORIENTICA — 3x30 ml": Object.freeze({
    nome: "GIFT BLEU+ROYAL AMB+AMBER 3X30ML ORIENTICA — 3x30 ml",
    marca: "ORIENTICA",
    preco: 509,
    linhaPlanilha: 335,
    categoria: "Árabes"
  }),
  "ORIENTICA|GIFT OUD SAFFRON+ROYAL AMB+AMBER ROUGE 3X30ML ORIENTICA — 3x30 ml": Object.freeze({
    nome: "GIFT OUD SAFFRON+ROYAL AMB+AMBER ROUGE 3X30ML ORIENTICA — 3x30 ml",
    marca: "ORIENTICA",
    preco: 509,
    linhaPlanilha: 336,
    categoria: "Árabes"
  }),
  "ORIENTICA|SOLEIL ORIENTICA — 80 ml": Object.freeze({
    nome: "SOLEIL ORIENTICA — 80 ml",
    marca: "ORIENTICA",
    preco: 509,
    linhaPlanilha: 337,
    categoria: "Árabes"
  }),
  "ORIENTICA|AMBER NOIR UNISSEX ORIENTICA — 80 ml": Object.freeze({
    nome: "AMBER NOIR UNISSEX ORIENTICA — 80 ml",
    marca: "ORIENTICA",
    preco: 490,
    linhaPlanilha: 338,
    categoria: "Árabes"
  }),
  "ORIENTICA|ROYAL AMBER ORIENTICA — 80 ml": Object.freeze({
    nome: "ROYAL AMBER ORIENTICA — 80 ml",
    marca: "ORIENTICA",
    preco: 490,
    linhaPlanilha: 339,
    categoria: "Árabes"
  }),
  "ORIENTICA|VELVET GOLD UNISSEX ORIENTICA — 80 ml": Object.freeze({
    nome: "VELVET GOLD UNISSEX ORIENTICA — 80 ml",
    marca: "ORIENTICA",
    preco: 490,
    linhaPlanilha: 340,
    categoria: "Árabes"
  }),
  "ORIENTICA|AMBER ROUGE ORIENTICA — 80 ml": Object.freeze({
    nome: "AMBER ROUGE ORIENTICA — 80 ml",
    marca: "ORIENTICA",
    preco: 429,
    linhaPlanilha: 341,
    categoria: "Árabes"
  }),
  "ORIENTICA|AMBER ROUGE ORIENTICA — 30 ml": Object.freeze({
    nome: "AMBER ROUGE ORIENTICA — 30 ml",
    marca: "ORIENTICA",
    preco: 379,
    linhaPlanilha: 342,
    categoria: "Árabes"
  }),
  "ORIENTICA|ROYAL AMBER ORIENTICA — 30 ml": Object.freeze({
    nome: "ROYAL AMBER ORIENTICA — 30 ml",
    marca: "ORIENTICA",
    preco: 379,
    linhaPlanilha: 343,
    categoria: "Árabes"
  }),
  "ARMAF|CLUB DE NUIT INTENSE EDP MAN ARMAF — 200 ml": Object.freeze({
    nome: "CLUB DE NUIT INTENSE EDP MAN ARMAF — 200 ml",
    marca: "ARMAF",
    preco: 469,
    linhaPlanilha: 344,
    categoria: "Árabes"
  }),
  "ARMAF|ARMAF CLUB DE NUIT INTENSO FUEGO — 105 ml": Object.freeze({
    nome: "ARMAF CLUB DE NUIT INTENSO FUEGO — 105 ml",
    marca: "ARMAF",
    preco: 469,
    linhaPlanilha: 345,
    categoria: "Árabes"
  }),
  "ARMAF|KIT CLUB DE NUIT MALEKA 4PCS": Object.freeze({
    nome: "KIT CLUB DE NUIT MALEKA 4PCS",
    marca: "ARMAF",
    preco: 450,
    linhaPlanilha: 346,
    categoria: "Árabes"
  }),
  "ARMAF|ARMAF OVERDOSE CLUB DE NUIT INTENSE — 100 ml": Object.freeze({
    nome: "ARMAF OVERDOSE CLUB DE NUIT INTENSE — 100 ml",
    marca: "ARMAF",
    preco: 429,
    linhaPlanilha: 347,
    categoria: "Árabes"
  }),
  "ARMAF|KIT CLUB DE NUIT INTENSE MAN 4PCS ARMAF": Object.freeze({
    nome: "KIT CLUB DE NUIT INTENSE MAN 4PCS ARMAF",
    marca: "ARMAF",
    preco: 429,
    linhaPlanilha: 348,
    categoria: "Árabes"
  }),
  "ARMAF|KIT CLUB DE NUIT WOMAN 4PCS ARMAF": Object.freeze({
    nome: "KIT CLUB DE NUIT WOMAN 4PCS ARMAF",
    marca: "ARMAF",
    preco: 420,
    linhaPlanilha: 349,
    categoria: "Árabes"
  }),
  "ARMAF|ARMAF INFINITY SILVER — 100 ml": Object.freeze({
    nome: "ARMAF INFINITY SILVER — 100 ml",
    marca: "ARMAF",
    preco: 410,
    linhaPlanilha: 350,
    categoria: "Árabes"
  }),
  "ARMAF|ARMAF CLUB DE NUIT ELITE — 105 ml": Object.freeze({
    nome: "ARMAF CLUB DE NUIT ELITE — 105 ml",
    marca: "ARMAF",
    preco: 399,
    linhaPlanilha: 351,
    categoria: "Árabes"
  }),
  "ARMAF|ARMAF DUNESCAPE DUBAI — 105 ml": Object.freeze({
    nome: "ARMAF DUNESCAPE DUBAI — 105 ml",
    marca: "ARMAF",
    preco: 380,
    linhaPlanilha: 352,
    categoria: "Árabes"
  }),
  "ARMAF|KIT ODYSSEY CANDEE GIFTSET ARMAF": Object.freeze({
    nome: "KIT ODYSSEY CANDEE GIFTSET ARMAF",
    marca: "ARMAF",
    preco: 379,
    linhaPlanilha: 353,
    categoria: "Árabes"
  }),
  "ARMAF|KIT ODYSSEY LIMONI 4PCS GIFTSET ARMAF": Object.freeze({
    nome: "KIT ODYSSEY LIMONI 4PCS GIFTSET ARMAF",
    marca: "ARMAF",
    preco: 379,
    linhaPlanilha: 354,
    categoria: "Árabes"
  }),
  "ARMAF|KIT ODYSSEY SPECTRA 4PCS GIFTSET ARMAF": Object.freeze({
    nome: "KIT ODYSSEY SPECTRA 4PCS GIFTSET ARMAF",
    marca: "ARMAF",
    preco: 379,
    linhaPlanilha: 355,
    categoria: "Árabes"
  }),
  "ARMAF|KIT ODYSSEY WHITE HOMME 4PCS GIFTSET ARMAF": Object.freeze({
    nome: "KIT ODYSSEY WHITE HOMME 4PCS GIFTSET ARMAF",
    marca: "ARMAF",
    preco: 379,
    linhaPlanilha: 356,
    categoria: "Árabes"
  }),
  "ARMAF|KIT ODYSSEY TYRANT 4PCS GIFTSET ARMAF": Object.freeze({
    nome: "KIT ODYSSEY TYRANT 4PCS GIFTSET ARMAF",
    marca: "ARMAF",
    preco: 359,
    linhaPlanilha: 357,
    categoria: "Árabes"
  }),
  "ARMAF|LIONHEART MAN CLUB DE NUIT ARMAF": Object.freeze({
    nome: "LIONHEART MAN CLUB DE NUIT ARMAF",
    marca: "ARMAF",
    preco: 350,
    linhaPlanilha: 358,
    categoria: "Árabes"
  }),
  "ARMAF|ARMAF ELIXIR ODYSSEY MANDARIN SKY — 100 ml": Object.freeze({
    nome: "ARMAF ELIXIR ODYSSEY MANDARIN SKY — 100 ml",
    marca: "ARMAF",
    preco: 349,
    linhaPlanilha: 359,
    categoria: "Árabes"
  }),
  "ARMAF|CLUB DE NUIT URBAN ARMAF MASCULINO — 100 ml": Object.freeze({
    nome: "CLUB DE NUIT URBAN ARMAF MASCULINO — 100 ml",
    marca: "ARMAF",
    preco: 349,
    linhaPlanilha: 360,
    categoria: "Árabes"
  }),
  "ARMAF|CLUB DE NUIT ICONIC ARMAF MASCULINO — 100 ml": Object.freeze({
    nome: "CLUB DE NUIT ICONIC ARMAF MASCULINO — 100 ml",
    marca: "ARMAF",
    preco: 339,
    linhaPlanilha: 361,
    categoria: "Árabes"
  }),
  "ARMAF|CLUB DE NUIT UNTOLD ARMAF FEMININO — 100 ml": Object.freeze({
    nome: "CLUB DE NUIT UNTOLD ARMAF FEMININO — 100 ml",
    marca: "ARMAF",
    preco: 339,
    linhaPlanilha: 362,
    categoria: "Árabes"
  }),
  "ARMAF|CLUB DE NUIT INTENSE MAN EDT ARMAF MASCULINO — 105 ml": Object.freeze({
    nome: "CLUB DE NUIT INTENSE MAN EDT ARMAF MASCULINO — 105 ml",
    marca: "ARMAF",
    preco: 329,
    linhaPlanilha: 363,
    categoria: "Árabes"
  }),
  "ARMAF|CLUB DE NUIT MALEKA ARMAF — 105 ml": Object.freeze({
    nome: "CLUB DE NUIT MALEKA ARMAF — 105 ml",
    marca: "ARMAF",
    preco: 329,
    linhaPlanilha: 364,
    categoria: "Árabes"
  }),
  "ARMAF|ISLAND BLISS ARMAF — 100 ml": Object.freeze({
    nome: "ISLAND BLISS ARMAF — 100 ml",
    marca: "ARMAF",
    preco: 329,
    linhaPlanilha: 365,
    categoria: "Árabes"
  }),
  "ARMAF|ODYSSEY VINTAGE ARMAF — 100 ml": Object.freeze({
    nome: "ODYSSEY VINTAGE ARMAF — 100 ml",
    marca: "ARMAF",
    preco: 329,
    linhaPlanilha: 366,
    categoria: "Árabes"
  }),
  "ARMAF|CLUB DE NUIT SILLAGE ARMAF MASCULINO — 100 ml": Object.freeze({
    nome: "CLUB DE NUIT SILLAGE ARMAF MASCULINO — 100 ml",
    marca: "ARMAF",
    preco: 319,
    linhaPlanilha: 367,
    categoria: "Árabes"
  }),
  "ARMAF|MISS ARMAF DAZZLING — 100 ml": Object.freeze({
    nome: "MISS ARMAF DAZZLING — 100 ml",
    marca: "ARMAF",
    preco: 310,
    linhaPlanilha: 368,
    categoria: "Árabes"
  }),
  "ARMAF|MISS ARMAF GRANDEUR — 100 ml": Object.freeze({
    nome: "MISS ARMAF GRANDEUR — 100 ml",
    marca: "ARMAF",
    preco: 310,
    linhaPlanilha: 369,
    categoria: "Árabes"
  }),
  "ARMAF|CLUB DE NUIT MILESTONE ARMAF FEMININO — 100 ml": Object.freeze({
    nome: "CLUB DE NUIT MILESTONE ARMAF FEMININO — 100 ml",
    marca: "ARMAF",
    preco: 309,
    linhaPlanilha: 370,
    categoria: "Árabes"
  }),
  "ARMAF|ODYSSEY GO MANGO ARMAF — 100 ml": Object.freeze({
    nome: "ODYSSEY GO MANGO ARMAF — 100 ml",
    marca: "ARMAF",
    preco: 299,
    linhaPlanilha: 371,
    categoria: "Árabes"
  }),
  "ARMAF|ODYSSEY MANDARIN SKY MASCULINO ARMAF — 100 ml": Object.freeze({
    nome: "ODYSSEY MANDARIN SKY MASCULINO ARMAF — 100 ml",
    marca: "ARMAF",
    preco: 299,
    linhaPlanilha: 372,
    categoria: "Árabes"
  }),
  "ARMAF|ODYSSEY CANDEE FEMININO ARMAF — 100 ml": Object.freeze({
    nome: "ODYSSEY CANDEE FEMININO ARMAF — 100 ml",
    marca: "ARMAF",
    preco: 270,
    linhaPlanilha: 373,
    categoria: "Árabes"
  }),
  "ARMAF|ODYSSEY LIMONI UNISSEX ARMAF — 100 ml": Object.freeze({
    nome: "ODYSSEY LIMONI UNISSEX ARMAF — 100 ml",
    marca: "ARMAF",
    preco: 269,
    linhaPlanilha: 374,
    categoria: "Árabes"
  }),
  "ARMAF|ODYSSEY DUBAI CHOCOLATE UNISSEX ARMAF — 100 ml": Object.freeze({
    nome: "ODYSSEY DUBAI CHOCOLATE UNISSEX ARMAF — 100 ml",
    marca: "ARMAF",
    preco: 229,
    linhaPlanilha: 375,
    categoria: "Árabes"
  }),
  "ARMAF|ARMAF SPLASH CELESTIAL — 250 ml": Object.freeze({
    nome: "ARMAF SPLASH CELESTIAL — 250 ml",
    marca: "ARMAF",
    preco: 195,
    linhaPlanilha: 376,
    categoria: "Árabes"
  }),
  "ARMAF|ARMAF SPLASH EBA — 250 ml": Object.freeze({
    nome: "ARMAF SPLASH EBA — 250 ml",
    marca: "ARMAF",
    preco: 195,
    linhaPlanilha: 377,
    categoria: "Árabes"
  }),
  "ARMAF|ARMAF SPLASH ELIXIR OF THE WILD — 250 ml": Object.freeze({
    nome: "ARMAF SPLASH ELIXIR OF THE WILD — 250 ml",
    marca: "ARMAF",
    preco: 195,
    linhaPlanilha: 378,
    categoria: "Árabes"
  }),
  "ARMAF|ARMAF SPLASH ENIGMA — 250 ml": Object.freeze({
    nome: "ARMAF SPLASH ENIGMA — 250 ml",
    marca: "ARMAF",
    preco: 195,
    linhaPlanilha: 379,
    categoria: "Árabes"
  }),
  "ARMAF|ARMAF SPLASH FROZEN — 250 ml": Object.freeze({
    nome: "ARMAF SPLASH FROZEN — 250 ml",
    marca: "ARMAF",
    preco: 195,
    linhaPlanilha: 380,
    categoria: "Árabes"
  }),
  "ARMAF|ARMAF SPLASH KAYA — 250 ml": Object.freeze({
    nome: "ARMAF SPLASH KAYA — 250 ml",
    marca: "ARMAF",
    preco: 195,
    linhaPlanilha: 381,
    categoria: "Árabes"
  }),
  "ARMAF|ARMAF SPLASH LEGACY — 250 ml": Object.freeze({
    nome: "ARMAF SPLASH LEGACY — 250 ml",
    marca: "ARMAF",
    preco: 195,
    linhaPlanilha: 382,
    categoria: "Árabes"
  }),
  "ARMAF|ARMAF SPLASH LYNA — 250 ml": Object.freeze({
    nome: "ARMAF SPLASH LYNA — 250 ml",
    marca: "ARMAF",
    preco: 195,
    linhaPlanilha: 383,
    categoria: "Árabes"
  }),
  "BIDAYA|BIDAYA COMBO GRIS+HABIBI PRINCE 2X100ML — 2x100 ml": Object.freeze({
    nome: "BIDAYA COMBO GRIS+HABIBI PRINCE 2X100ML — 2x100 ml",
    marca: "BIDAYA",
    preco: 529,
    linhaPlanilha: 384,
    categoria: "Árabes"
  }),
  "BIDAYA|BIDAYA BLIND ECSTASY — 100 ml": Object.freeze({
    nome: "BIDAYA BLIND ECSTASY — 100 ml",
    marca: "BIDAYA",
    preco: 329,
    linhaPlanilha: 385,
    categoria: "Árabes"
  }),
  "BIDAYA|ELLIUR BIDAYA — 100 ml": Object.freeze({
    nome: "ELLIUR BIDAYA — 100 ml",
    marca: "BIDAYA",
    preco: 329,
    linhaPlanilha: 386,
    categoria: "Árabes"
  }),
  "BIDAYA|GOLD MAKTUB BIDAYA — 100 ml": Object.freeze({
    nome: "GOLD MAKTUB BIDAYA — 100 ml",
    marca: "BIDAYA",
    preco: 329,
    linhaPlanilha: 387,
    categoria: "Árabes"
  }),
  "BIDAYA|S*X ON THE ROCKS BIDAYA — 100 ml": Object.freeze({
    nome: "S*X ON THE ROCKS BIDAYA — 100 ml",
    marca: "BIDAYA",
    preco: 329,
    linhaPlanilha: 388,
    categoria: "Árabes"
  }),
  "BIDAYA|AYAT BIDAYA — 100 ml": Object.freeze({
    nome: "AYAT BIDAYA — 100 ml",
    marca: "BIDAYA",
    preco: 309,
    linhaPlanilha: 389,
    categoria: "Árabes"
  }),
  "BIDAYA|BIDAYA AISHA PRINCESS — 100 ml": Object.freeze({
    nome: "BIDAYA AISHA PRINCESS — 100 ml",
    marca: "BIDAYA",
    preco: 309,
    linhaPlanilha: 390,
    categoria: "Árabes"
  }),
  "BIDAYA|HABIBI PRINCE BIDAYA — 100 ml": Object.freeze({
    nome: "HABIBI PRINCE BIDAYA — 100 ml",
    marca: "BIDAYA",
    preco: 309,
    linhaPlanilha: 391,
    categoria: "Árabes"
  }),
  "BIDAYA|AISHA QUEEN FEMININO - BIDAYA — 100 ml": Object.freeze({
    nome: "AISHA QUEEN FEMININO - BIDAYA — 100 ml",
    marca: "BIDAYA",
    preco: 299,
    linhaPlanilha: 392,
    categoria: "Árabes"
  }),
  "BIDAYA|HABIBI KING MASCULINO - BIDAYA — 100 ml": Object.freeze({
    nome: "HABIBI KING MASCULINO - BIDAYA — 100 ml",
    marca: "BIDAYA",
    preco: 299,
    linhaPlanilha: 393,
    categoria: "Árabes"
  }),
  "BIDAYA|MAKTUB LA VIE UNISSEX - BIDAYA — 100 ml": Object.freeze({
    nome: "MAKTUB LA VIE UNISSEX - BIDAYA — 100 ml",
    marca: "BIDAYA",
    preco: 299,
    linhaPlanilha: 394,
    categoria: "Árabes"
  })
});
/* =========================================================
   CONFIGURAÇÃO DO EXPRESS
========================================================= */
app.disable("x-powered-by");
/*
 * A Hostinger encaminha as requisições ao Express por proxy.
 * Isto permite que o Express reconheça corretamente HTTPS,
 * domínio e protocolo original.
 */
app.set("trust proxy", 1);
app.use(
  express.json({
    limit: "30kb",
    type: "application/json"
  })
);
app.use((request, response, next) => {
  response.setHeader(
    "X-Content-Type-Options",
    "nosniff"
  );
  response.setHeader(
    "Referrer-Policy",
    "strict-origin-when-cross-origin"
  );
  if (request.path.startsWith("/api/")) {
    response.setHeader(
      "Cache-Control",
      "no-store"
    );
  }
  next();
});
/* =========================================================
   FUNÇÕES AUXILIARES
========================================================= */
function textoSeguro(valor, limite = 120) {
  if (typeof valor !== "string") {
    return "";
  }
  return valor
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, limite);
}
function valorEmReais(valor) {
  return Number(valor).toFixed(2);
}
function precosParaFrontend() {
  return Object.fromEntries(
    Object.entries(CATALOGO).map(
      ([id, produto]) => [
        id,
        produto.preco
      ]
    )
  );
}
function obterAccessToken() {
  return textoSeguro(
    process.env.MP_ACCESS_TOKEN,
    1000
  );
}
function obterSiteUrl(request) {
  const siteConfigurado = textoSeguro(
    process.env.SITE_URL,
    500
  );
  if (siteConfigurado) {
    const url = new URL(siteConfigurado);
    if (
      url.protocol !== "https:" &&
      url.protocol !== "http:"
    ) {
      throw new Error(
        "SITE_URL precisa usar http ou https."
      );
    }
    return url.origin;
  }
  const protocoloEncaminhado = textoSeguro(
    request.headers["x-forwarded-proto"],
    20
  );
  const hostEncaminhado = textoSeguro(
    request.headers["x-forwarded-host"],
    300
  );
  const protocolo =
    protocoloEncaminhado.split(",")[0].trim() ||
    request.protocol ||
    "https";
  const host =
    hostEncaminhado.split(",")[0].trim() ||
    textoSeguro(request.get("host"), 300);
  if (!host) {
    throw new Error(
      "Não foi possível determinar o endereço do site."
    );
  }
  const url = new URL(
    `${protocolo}://${host}`
  );
  if (
    url.protocol !== "https:" &&
    url.protocol !== "http:"
  ) {
    throw new Error(
      "O endereço do site possui protocolo inválido."
    );
  }
  return url.origin;
}
function urlRetorno(siteUrl, status) {
  const url = new URL("/", siteUrl);
  url.searchParams.set(
    "pagamento",
    status
  );
  return url.toString();
}
function normalizarItens(itensRecebidos) {
  if (
    !Array.isArray(itensRecebidos) ||
    itensRecebidos.length === 0
  ) {
    throw new Error(
      "O carrinho está vazio."
    );
  }
  if (
    itensRecebidos.length >
    LIMITE_TIPOS_DE_PRODUTO
  ) {
    throw new Error(
      "O carrinho contém produtos demais."
    );
  }
  const quantidadesPorId = new Map();
  for (const item of itensRecebidos) {
    if (
      !item ||
      typeof item !== "object" ||
      Array.isArray(item)
    ) {
      throw new Error(
        "Há um item inválido no carrinho."
      );
    }
    const id = textoSeguro(item.k, 180);
    const quantidade = Number(item.q);
    if (!Object.hasOwn(CATALOGO, id)) {
      throw new Error(
        `Produto não encontrado no catálogo: ${
          id || "sem código"
        }.`
      );
    }
    if (
      !Number.isSafeInteger(quantidade) ||
      quantidade < 1 ||
      quantidade > LIMITE_POR_PRODUTO
    ) {
      throw new Error(
        `Quantidade inválida para ${CATALOGO[id].nome}. ` +
        `Use de 1 a ${LIMITE_POR_PRODUTO}.`
      );
    }
    const quantidadeAcumulada =
      (quantidadesPorId.get(id) || 0) +
      quantidade;
    if (
      quantidadeAcumulada >
      LIMITE_POR_PRODUTO
    ) {
      throw new Error(
        `A quantidade total de ${CATALOGO[id].nome} excede ` +
        `o limite de ${LIMITE_POR_PRODUTO}.`
      );
    }
    quantidadesPorId.set(
      id,
      quantidadeAcumulada
    );
  }
  const totalUnidades =
    [...quantidadesPorId.values()].reduce(
      (total, quantidade) =>
        total + quantidade,
      0
    );
  if (
    totalUnidades >
    LIMITE_TOTAL_DE_UNIDADES
  ) {
    throw new Error(
      `O carrinho excede o limite de ` +
      `${LIMITE_TOTAL_DE_UNIDADES} unidades.`
    );
  }
  return [...quantidadesPorId.entries()].map(
    ([id, quantidade]) => {
      const produto = CATALOGO[id];
      return {
        id,
        nome: produto.nome,
        marca: produto.marca,
        quantidade,
        preco: produto.preco
      };
    }
  );
}
function calcularTotal(itens) {
  const total = itens.reduce(
    (soma, item) =>
      soma +
      item.preco * item.quantidade,
    0
  );
  if (
    !Number.isFinite(total) ||
    total <= 0
  ) {
    throw new Error(
      "O valor total do pedido é inválido."
    );
  }
  return total;
}
function montarItensMercadoPago(itens) {
  return itens.map((item) => ({
    title:
      `${item.marca} ${item.nome}`.slice(
        0,
        256
      ),
    unit_price: valorEmReais(
      item.preco
    ),
    quantity: item.quantidade
  }));
}
function resumirErroMercadoPago(
  dados,
  status
) {
  const causas = Array.isArray(dados?.cause)
    ? dados.cause
        .slice(0, 3)
        .map((causa) =>
          textoSeguro(
            causa?.description ||
            causa?.message ||
            causa?.code,
            180
          )
        )
        .filter(Boolean)
    : [];
  const erros = Array.isArray(dados?.errors)
    ? dados.errors
        .slice(0, 3)
        .map((erro) =>
          textoSeguro(
            erro?.message ||
            erro?.description ||
            erro?.code,
            180
          )
        )
        .filter(Boolean)
    : [];
  const detalhes = [
    ...causas,
    ...erros
  ].slice(0, 3);
  return {
    status,
    codigo:
      textoSeguro(
        dados?.error || dados?.code,
        100
      ) || undefined,
    mensagem:
      textoSeguro(
        dados?.message ||
        dados?.status_detail,
        240
      ) ||
      "O Mercado Pago recusou a criação do pagamento.",
    causas:
      detalhes.length
        ? detalhes
        : undefined
  };
}
function erroFoiCausadoPeloCliente(
  mensagem
) {
  const inicios = [
    "O carrinho",
    "Carrinho",
    "Há um item",
    "Produto não encontrado",
    "Produto inválido",
    "Quantidade inválida",
    "A quantidade total",
    "O valor total"
  ];
  return inicios.some((inicio) =>
    mensagem.startsWith(inicio)
  );
}
async function enviarParaMercadoPago(
  corpo
) {
  const accessToken =
    obterAccessToken();
  if (!accessToken) {
    const erro = new Error(
      "A variável MP_ACCESS_TOKEN não foi configurada."
    );
    erro.codigoInterno =
      "MP_ACCESS_TOKEN_AUSENTE";
    throw erro;
  }
  const controller =
    new AbortController();
  const timeout = setTimeout(() => {
    controller.abort();
  }, TIMEOUT_MERCADO_PAGO_MS);
  try {
    const resposta = await fetch(
      MERCADO_PAGO_ORDERS_URL,
      {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type":
            "application/json",
          Authorization:
            `Bearer ${accessToken}`,
          "X-Idempotency-Key":
            randomUUID()
        },
        body: JSON.stringify(corpo),
        signal: controller.signal
      }
    );
    const textoResposta =
      await resposta.text();
    let dados = {};
    if (textoResposta) {
      try {
        dados =
          JSON.parse(textoResposta);
      } catch {
        dados = {
          message:
            textoResposta.slice(
              0,
              500
            )
        };
      }
    }
    if (!resposta.ok) {
      const erro = new Error(
        "O Mercado Pago recusou a criação do pagamento."
      );
      erro.mercadoPago =
        resumirErroMercadoPago(
          dados,
          resposta.status
        );
      throw erro;
    }
    return {
      dados,
      statusHTTP: resposta.status
    };
  } finally {
    clearTimeout(timeout);
  }
}
/* =========================================================
   HEALTH CHECK
========================================================= */
app.get(
  "/api/health",
  (request, response) => {
    response.status(200).json({
      sucesso: true,
      servico: "EBG Imports",
      ambiente:
        process.env.NODE_ENV ||
        "production",
      mercadoPagoConfigurado:
        Boolean(obterAccessToken()),
      produtosNoCatalogo: Object.keys(CATALOGO).length,
      produtosImportados: 463,
      produtosArabes: 402,
      produtosArabesPlanilha: 393,
      produtosArabesPreservados: 9,
      data: new Date().toISOString()
    });
  }
);
/* =========================================================
   PREÇOS
========================================================= */
app.get(
  "/api/precos",
  (request, response) => {
    response.status(200).json({
      precos: precosParaFrontend()
    });
  }
);
/*
 * Mantém compatibilidade com o script.js atual,
 * que também pode consultar os preços usando
 * GET /api/checkout.
 */
app.get(
  "/api/checkout",
  (request, response) => {
    response.status(200).json({
      precos: precosParaFrontend()
    });
  }
);
/* =========================================================
   CHECKOUT PRO
========================================================= */
app.post(
  "/api/checkout",
  async (request, response) => {
    if (!obterAccessToken()) {
      console.error(
        "MP_ACCESS_TOKEN não configurado no servidor."
      );
      return response.status(503).json({
        erro:
          "O checkout ainda não foi configurado no servidor."
      });
    }
    try {
      const corpo =
        request.body || {};
      const itens =
        normalizarItens(corpo.itens);
      const total =
        calcularTotal(itens);
      const siteUrl =
        obterSiteUrl(request);
      const referencia =
        `EBG-${Date.now()}-` +
        randomUUID().slice(0, 8);
      /*
       * O Checkout Pro será responsável por
       * apresentar as formas de pagamento:
       * Pix, cartão e demais meios disponíveis
       * na conta Mercado Pago.
       */
      const order = {
        type: "online",
        processing_mode: "manual",
        total_amount:
          valorEmReais(total),
        external_reference:
          referencia,
        description:
          `Pedido EBG Imports - ` +
          `${itens.length} produto(s)`,
        expiration_time: "P1D",
        items:
          montarItensMercadoPago(itens),
        config: {
          online: {
            success_url:
              urlRetorno(
                siteUrl,
                "sucesso"
              ),
            failure_url:
              urlRetorno(
                siteUrl,
                "falha"
              ),
            pending_url:
              urlRetorno(
                siteUrl,
                "pendente"
              ),
            auto_return: "all"
          }
        }
      };
      console.log(
        "Criando Checkout Pro:",
        {
          referencia,
          total:
            valorEmReais(total),
          tiposDeProduto:
            itens.length,
          totalDeUnidades:
            itens.reduce(
              (
                quantidadeTotal,
                item
              ) =>
                quantidadeTotal +
                item.quantidade,
              0
            )
        }
      );
      const resultado =
        await enviarParaMercadoPago(
          order
        );
      const dados =
        resultado.dados;
      if (
        typeof dados.checkout_url !==
          "string" ||
        !dados.checkout_url
      ) {
        const erro = new Error(
          "O Mercado Pago criou a order, mas não devolveu checkout_url."
        );
        erro.mercadoPago = {
          status:
            resultado.statusHTTP,
          orderId:
            textoSeguro(
              dados.id,
              100
            ) || undefined
        };
        throw erro;
      }
      const checkoutUrl =
        new URL(
          dados.checkout_url
        );
      if (
        checkoutUrl.protocol !==
        "https:"
      ) {
        throw new Error(
          "O Mercado Pago devolveu uma URL de checkout inválida."
        );
      }
      console.log(
        "Checkout Pro criado:",
        {
          referencia,
          orderId:
            textoSeguro(
              dados.id,
              100
            ) || null,
          total:
            valorEmReais(total)
        }
      );
      return response
        .status(201)
        .json({
          sucesso: true,
          url:
            checkoutUrl.toString(),
          orderId:
            textoSeguro(
              dados.id,
              100
            ) || null,
          referencia,
          total
        });
    } catch (erro) {
      if (
        erro?.name ===
        "AbortError"
      ) {
        console.error(
          "Timeout ao criar order no Mercado Pago."
        );
        return response
          .status(504)
          .json({
            erro:
              "O Mercado Pago demorou para responder. Tente novamente."
          });
      }
      if (erro?.mercadoPago) {
        console.error(
          "Erro da Orders API no checkout:",
          JSON.stringify(
            erro.mercadoPago
          )
        );
        return response
          .status(502)
          .json({
            erro:
              "Não foi possível criar o pagamento no Mercado Pago.",
            detalhes:
              erro.mercadoPago
          });
      }
      const mensagem =
        textoSeguro(
          erro?.message,
          300
        ) ||
        "Não foi possível iniciar o checkout.";
      console.error(
        "Erro no checkout:",
        mensagem
      );
      const status =
        erroFoiCausadoPeloCliente(
          mensagem
        )
          ? 400
          : 500;
      return response
        .status(status)
        .json({
          erro: mensagem
        });
    }
  }
);
/* =========================================================
   ROTA PIX REMOVIDA
   Não existe mais:
   POST /api/pix
   Pix e cartão serão apresentados dentro do
   Checkout Pro do Mercado Pago.
========================================================= */
/* =========================================================
   ARQUIVOS ESTÁTICOS
========================================================= */
app.use(
  express.static(PUBLIC_DIR, {
    index: "index.html",
    extensions: [
      "html"
    ],
    maxAge:
      process.env.NODE_ENV ===
      "production"
        ? "1h"
        : 0
  })
);
/*
 * Fallback para o site principal.
 * Não interfere nas rotas /api.
 */
app.get(
  /^(?!\/api\/).*/,
  (request, response) => {
    response.sendFile(
      path.join(
        PUBLIC_DIR,
        "index.html"
      )
    );
  }
);
/* =========================================================
   ROTA 404 DA API
========================================================= */
app.use(
  "/api",
  (request, response) => {
    response.status(404).json({
      erro:
        "Rota da API não encontrada."
    });
  }
);
/* =========================================================
   TRATAMENTO DE ERROS
========================================================= */
app.use(
  (
    erro,
    request,
    response,
    next
  ) => {
    if (
      erro?.type ===
      "entity.too.large"
    ) {
      return response
        .status(413)
        .json({
          erro:
            "O pedido enviado é grande demais."
        });
    }
    if (
      erro instanceof SyntaxError &&
      "body" in erro
    ) {
      return response
        .status(400)
        .json({
          erro:
            "O JSON enviado é inválido."
        });
    }
    console.error(
      "Erro não tratado no servidor:",
      erro
    );
    return response
      .status(500)
      .json({
        erro:
          "Erro interno do servidor."
      });
  }
);
/* =========================================================
   INICIALIZAÇÃO
========================================================= */
app.listen(
  PORT,
  "0.0.0.0",
  () => {
    console.log(
      `EBG Imports iniciada na porta ${PORT}.`
    );
    console.log(
      `Pasta pública: ${PUBLIC_DIR}`
    );
    console.log(
      "Checkout disponível em POST /api/checkout."
    );
    if (!obterAccessToken()) {
      console.warn(
        "ATENÇÃO: MP_ACCESS_TOKEN não foi configurado."
      );
    }
    if (!process.env.SITE_URL) {
      console.warn(
        "ATENÇÃO: SITE_URL não foi configurada. " +
        "O servidor tentará detectar o domínio automaticamente."
      );
    }
  }
);
