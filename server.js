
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
function criarCatalogo(dados) {
  const catalogo = Object.create(null);
  for (const [marca, nome, preco] of dados) {
    const id = `${marca}|${nome}`;
    if (Object.hasOwn(catalogo, id)) {
      throw new Error(`Produto duplicado no catálogo: ${id}.`);
    }
    if (!Number.isFinite(preco) || preco <= 0) {
      throw new Error(`Preço inválido no catálogo: ${id}.`);
    }
    catalogo[id] = Object.freeze({ marca, nome, preco });
  }
  return Object.freeze(catalogo);
}
const CATALOGO = criarCatalogo([
  ["ANIMALE", "ANIMALE ANIMALE EDT MASC — 200 ml", 395],
  ["ANIMALE", "ANIMALE SEDUCTION EDP FEM — 100 ml", 375],
  ["AZZARO", "AZZARO CHROME EDT MASC — 100 ml", 569],
  ["AZZARO", "AZZARO SPORT EDT MASC — 100 ml", 315],
  ["AZZARO", "AZZARO THE MOST WANTED EDP MASC — 100 ml", 569],
  ["AZZARO", "AZZARO THE MOST WANTED PARFUM MASC — 100 ml", 598],
  ["BANDERAS", "BLUE SEDUCTION EDT FEM — 50 ml", 224],
  ["BANDERAS", "BLUE SEDUCTION EDT FEM — 80 ml", 248],
  ["BANDERAS", "HER GOLDEN SECRET EDT FEM — 80 ml", 250],
  ["BANDERAS", "HER SECRET FLAME EDT FEM — 80 ml", 209],
  ["BANDERAS", "HER SECRET TEMPTATION EDT FEM — 80 ml", 250],
  ["BANDERAS", "ICON EDP MASC — 200 ml", 319],
  ["BANDERAS", "ICON SUPREME EDP FEM — 100 ml", 275],
  ["BANDERAS", "ICON SUPREME EDP MASC — 100 ml", 275],
  ["BANDERAS", "COFFRET ICON SPLENDIDA FEM 100ML + DEO 150ML — 100 ml", 275],
  ["BANDERAS", "KING OF SEDUCTION ABSOLUTE EDT MASC — 200 ml", 275],
  ["BANDERAS", "KING OF SEDUCTION SUMMERLAND EDT MASC — 100 ml", 215],
  ["BANDERAS", "QUEEN SUMMERLAND EDT FEM — 80 ml", 215],
  ["BANDERAS", "SEDUCTION X EDP MASC — 100 ml", 255],
  ["BANDERAS", "THE ICON ATTITUDE EDP MASC — 100 ml", 229],
  ["BANDERAS", "THE ICON EDP MASC — 50 ml", 225],
  ["BANDERAS", "THE ICON EDT MASC — 200 ml", 289],
  ["BANDERAS", "THE ICON SPLENDID EDP FEM — 50 ml", 225],
  ["BENETTON", "AIM HIGH EDT MASC — 100 ml", 238],
  ["BENETTON", "AIM HIGH EDT MASC — 200 ml", 269],
  ["BENETTON", "SISTERLAND BLUE NEROLI EDT FEM — 80 ml", 215],
  ["BVLGARI", "MAN IN BLACK EDP MASC — 100 ml", 608],
  ["BVLGARI", "MAN IN BLACK EDP MASC — 150 ml", 739],
  ["BVLGARI", "OMNIA CRYSTALLINE EDP FEM — 100 ml", 685],
  ["BVLGARI", "POUR HOMME EDT MASC — 100 ml", 539],
  ["CACHAREL", "AMOR AMOR EDT FEM — 50 ml", 320],
  ["CACHAREL", "AMOR AMOR EDT FEM — 100 ml", 479],
  ["CALVIN KLEIN", "CK EVERYONE EDT UNISSEX — 200 ml", 379],
  ["CALVIN KLEIN", "COFFRET ETERNITY EDP FEM 50ML + LOÇÃO 100ML + SHOWER GEL 100ML — 50 ml", 389],
  ["CAROLINA HERRERA", "212 NYC EDT MASC — 100 ml", 495],
  ["CAROLINA HERRERA", "212 NYC EDT MASC — 200 ml", 619],
  ["CAROLINA HERRERA", "212 NYC MASC BODY SPRAY — 250 ml", 252],
  ["CAROLINA HERRERA", "212 VIP BLACK CAB EDP MASC — 100 ml", 545],
  ["CAROLINA HERRERA", "212 VIP ROSE CAB EDP FEM — 80 ml", 600],
  ["CAROLINA HERRERA", "212 VIP ROSE EDP FEM — 80 ml", 590],
  ["CAROLINA HERRERA", "BAD BOY COBALT ABSOLUTE EDP MASC — 100 ml", 670],
  ["CAROLINA HERRERA", "BAD BOY COBALT ELIXIR EDP MASC — 50 ml", 490],
  ["CAROLINA HERRERA", "BAD BOY EDT MASC — 100 ml", 558],
  ["CAROLINA HERRERA", "CH EDT FEM — 100 ml", 629],
  ["CAROLINA HERRERA", "CH EDT MASC (VALIDADE 2027) — 50 ml", 435],
  ["CAROLINA HERRERA", "CH EDT MASC — 200 ml", 699],
  ["CAROLINA HERRERA", "CH WILD LOVE EDP — 100 ml", 517],
  ["CAROLINA HERRERA", "COFFRET GOOD GIRL EDP FEM 80ML + LOÇÃO — 80 ml", 714],
  ["CAROLINA HERRERA", "GOOD GIRL BLUSH EDP FEM — 80 ml", 658],
  ["CAROLINA HERRERA", "GOOD GIRL EDP FEM — 80 ml", 615],
  ["CAROLINA HERRERA", "GOOD GIRL JASMINE EDP FEM — 30 ml", 459],
  ["CAROLINA HERRERA", "GOOD GIRL JASMINE EDP FEM — 50 ml", 599],
  ["CAROLINA HERRERA", "GOOD GIRL JASMINE EDP FEM — 80 ml", 729],
  ["CAROLINA HERRERA", "GOOD GIRL VERY ELIXIR EDP FEM — 80 ml", 710],
  ["CHLOÉ", "CHLOÉ LUMINEUSE EDP FEM — 50 ml", 519],
  ["DOLCE & GABBANA", "DEVOTION INTENSE EDP FEM — 30 ml", 457],
  ["DOLCE & GABBANA", "DEVOTION INTENSE EDP FEM — 50 ml", 619],
  ["DOLCE & GABBANA", "LIGHT BLUE EDP FEM — 100 ml", 609],
  ["DOLCE & GABBANA", "MY DEVOTION EDP FEM — 50 ml", 515],
  ["DOLCE & GABBANA", "MY DEVOTION EDP FEM — 100 ml", 689],
  ["DOLCE & GABBANA", "THE ONE EDP FEM — 50 ml", 549],
  ["DOLCE & GABBANA", "THE ONE EDP MASC — 100 ml", 595],
  ["GABRIELA SABATINI", "GABRIELA SABATINI EDT FEM — 30 ml", 169],
  ["GABRIELA SABATINI", "GABRIELA SABATINI EDT FEM — 60 ml", 197],
  ["GABRIELA SABATINI", "GABRIELA SABATINI MISS EDT FEM — 30 ml", 179],
  ["GABRIELA SABATINI", "GABRIELA SABATINI MISS NIGHT EDT FEM — 30 ml", 179],
  ["GIORGIO ARMANI", "ACQUA DI GIO PROFONDO PARFUM MASC (VALIDADE ATÉ 03/2027) — 100 ml", 629],
  ["GIORGIO ARMANI", "ACQUA DI GIO PROFONDO PARFUM MASC (VALIDADE ATÉ 06/2027) — 200 ml", 857],
  ["GIORGIO ARMANI", "ACQUA DI GIOIA INTENSE EDP FEM — 100 ml", 680],
  ["GIORGIO ARMANI", "ACQUA DI GIOIA INTENSE EDP FEM — 50 ml", 527],
  ["GIORGIO ARMANI", "ARMANI CODE EDP FEM — 30 ml", 457],
  ["GIORGIO ARMANI", "ARMANI CODE EDP FEM — 50 ml", 607],
  ["GIORGIO ARMANI", "ARMANI CODE EDP MASC (VALIDADE ATÉ 02/2027) — 125 ml", 628],
  ["GIORGIO ARMANI", "ARMANI CODE EDP MASC (VALIDADE ATÉ 02/2027) — 50 ml", 405],
  ["GIORGIO ARMANI", "ARMANI CODE EDT MASC (VALIDADE ATÉ 02/2027) — 125 ml", 580],
  ["GIORGIO ARMANI", "ARMANI CODE PARFUM MASC — 125 ml", 705],
  ["GIORGIO ARMANI", "COFFRET ACQUA DI GIO EDT KIT MASC 100ML + GEL DOUCHE 75ML — 100 ml", 538],
  ["GIORGIO ARMANI", "COFFRET MY WAY EDP FEM 90ML + SHOWER GEL 50ML — 90 ml", 680],
  ["GIORGIO ARMANI", "MY WAY EDP FEM (VALIDADE ATÉ 11/2027) — 30 ml", 415],
  ["GIORGIO ARMANI", "POWER OF YOU EDP FEM — 90 ml", 629],
  ["GIORGIO ARMANI", "SI EDP FEM (VALIDADE ATÉ 04/2027) — 100 ml", 680],
  ["GIORGIO ARMANI", "SI EDP FEM (VALIDADE ATÉ 11/2027) — 50 ml", 568],
  ["GIORGIO ARMANI", "SI EDP FEM REFIL — 100 ml", 538],
  ["GIORGIO ARMANI", "SI INTENSE EDP FEM — 100 ml", 747],
  ["GIORGIO ARMANI", "SI INTENSE EDP FEM (VALIDADE ATÉ 11/2027) — 100 ml", 728],
  ["GIORGIO ARMANI", "SI PASSIONE INTENSE EDP FEM (VALIDADE ATÉ 11/2027) — 100 ml", 748],
  ["GIORGIO ARMANI", "SI PASSIONE INTENSE EDP FEM (VALIDADE ATÉ 06/2027) — 30 ml", 475],
  ["GIORGIO ARMANI", "SI PASSIONE INTENSE EDP FEM (VALIDADE ATÉ 06/2027) — 50 ml", 618],
  ["GIORGIO ARMANI", "STRONGER WITH YOU PARFUM MASC — 100 ml", 599],
  ["GIORGIO ARMANI", "STRONGER WITH YOU PARFUM MASC — 50 ml", 495],
  ["GIVENCHY", "ANGE OU DEMON LE SECRET EDP FEM (VALIDADE ATÉ 12/2027) — 100 ml", 607],
  ["GIVENCHY", "PI EDT MASC — 100 ml", 460],
  ["ISSEY MIYAKE", "L'EAU D'ISSEY EDP MASC — 125 ml", 599],
  ["ISSEY MIYAKE", "L'EAU D'ISSEY EDT MASC — 200 ml", 659],
  ["JEAN PAUL GAULTIER", "DIVINE COUTURE EDP FEM — 100 ml", 689],
  ["JEAN PAUL GAULTIER", "DIVINE COUTURE EDP FEM — 30 ml", 439],
  ["JEAN PAUL GAULTIER", "DIVINE COUTURE EDP FEM — 50 ml", 579],
  ["JEAN PAUL GAULTIER", "DIVINE ELIXIR EDP FEM — 100 ml", 727],
  ["JEAN PAUL GAULTIER", "DIVINE LE PARFUM FEM — 50 ml", 569],
  ["JEAN PAUL GAULTIER", "DIVINE LE PARFUM FEM — 100 ml", 725],
  ["JEAN PAUL GAULTIER", "JEAN PAUL EDT FEM (TRADICIONAL) — 50 ml", 489],
  ["JEAN PAUL GAULTIER", "LA BELLE EDP FEM — 100 ml", 675],
  ["JEAN PAUL GAULTIER", "LA BELLE FLOWER EDITION EDP FEM — 100 ml", 669],
  ["JEAN PAUL GAULTIER", "LE BEAU LE PARFUM MASC — 125 ml", 639],
  ["JEAN PAUL GAULTIER", "LE MALE EDT MASC — 125 ml", 565],
  ["JEAN PAUL GAULTIER", "LE MALE EDT MASC — 200 ml", 689],
  ["JEAN PAUL GAULTIER", "LE MALE ELIXIR ABSOLU MASC — 125 ml", 605],
  ["JEAN PAUL GAULTIER", "LE MALE IN BLUE EDP MASC — 125 ml", 609],
  ["JEAN PAUL GAULTIER", "LE MALE LE PARFUM MASC — 125 ml", 559],
  ["JEAN PAUL GAULTIER", "SCANDAL ABSOLU PARFUM MASC — 100 ml", 675],
  ["JEAN PAUL GAULTIER", "SCANDAL ABSOLU PARFUM MASC — 150 ml", 799],
  ["JEAN PAUL GAULTIER", "SCANDAL EDP FEM — 80 ml", 595],
  ["JEAN PAUL GAULTIER", "SCANDAL EDT MASC — 100 ml", 555],
  ["JEAN PAUL GAULTIER", "SCANDAL LE PARFUM FEM — 80 ml", 699],
  ["JOOP", "JOOP EDT MASC — 125 ml", 254],
  ["JOOP", "JOOP EDT MASC — 200 ml", 295],
  ["JOOP", "JOOP EDT MASC — 75 ml", 245],
  ["KENZO", "FLOWER LA RECOLTE PARISIENNE EDP FEM (VALIDADE ATÉ 04/2027) — 75 ml", 459],
  ["LANCÔME", "IDÔLE PEACH N ROSES EDP FEM — 100 ml", 719],
  ["LANCÔME", "LA VIE EST BELLE EDP FEM (VALIDADE ATÉ 09/2027) — 50 ml", 529],
  ["LANCÔME", "LA VIE EST BELLE ELIXIR EDP FEM — 100 ml", 727],
  ["LANCÔME", "LA VIE EST BELLE ELIXIR EDP FEM (VALIDADE ATÉ 11/2027) — 30 ml", 427],
  ["LANCÔME", "LA VIE EST BELLE ELIXIR EDP FEM (VALIDADE ATÉ 10/2027) — 50 ml", 600],
  ["LANCÔME", "LA VIE EST BELLE IRIS ABSOLU EDP FEM (VALIDADE ATÉ 11/2027) — 100 ml", 768],
  ["LANCÔME", "MIRACLE EDP FEM — 50 ml", 649],
  ["LANCÔME", "TRESOR LA NUIT EDP FEM (VALIDADE ATÉ 09/2027) — 50 ml", 627],
  ["MARINA DE BOURBON", "COFFRET MARINA DE BOURBON EDP FEM 100ML + LOÇÃO 100ML + NECESSAIRE — 100 ml", 389],
  ["MARINA DE BOURBON", "MARINA DE BOURBON EDP FEM — 100 ml", 365],
  ["MICHAEL KORS", "COFFRET MK POUR HOMME EDT MASC 50ML + AFTER SHAVE + SHOWER GEL 50ML — 50 ml", 455],
  ["MICHAEL KORS", "POUR HOMME ABSOLU EDP MASC — 100 ml", 498],
  ["MICHAEL KORS", "WONDERLUST EDP FEM — 100 ml", 345],
  ["MONT BLANC", "COFFRET EXPLORER EDP MASC 100ML + CANETA 7,5ML + SHOWER GEL — 100 ml", 539],
  ["MONT BLANC", "EXPLORER EDP MASC — 100 ml", 529],
  ["MONT BLANC", "SIGNATURE EDP FEM — 90 ml", 480],
  ["MONT BLANC", "SIGNATURE ELIXIR EDP FEM — 90 ml", 529],
  ["MOSCHINO", "CHEAP AND CHIC EDT FEM — 30 ml", 239],
  ["MOSCHINO", "CHEAP AND CHIC EDT FEM — 50 ml", 319],
  ["MOSCHINO", "FUNNY EDT FEM — 100 ml", 329],
  ["MOSCHINO", "LOVE LOVE EDT FEM — 50 ml", 319],
  ["MOSCHINO", "SO REAL EDT FEM — 30 ml", 199],
  ["MOSCHINO", "SO REAL EDT FEM — 50 ml", 229],
  ["MOSCHINO", "SO REAL EDT FEM — 100 ml", 259],
  ["MOSCHINO", "TOY 2 BUBBLE GUM EDT — 30 ml", 299],
  ["MOSCHINO", "TOY 2 BUBBLE GUM EDT — 100 ml", 425],
  ["MOSCHINO", "TOY 2 EDP FEM — 30 ml", 290],
  ["MOSCHINO", "TOY 2 EDP FEM — 50 ml", 339],
  ["MOSCHINO", "TOY 2 PEARL EDP — 30 ml", 299],
  ["MOSCHINO", "TOY 2 PEARL EDP — 50 ml", 349],
  ["MOSCHINO", "TOY BOY EDP MASC — 100 ml", 455],
  ["MUGLER", "ALIEN EDP FEM — 30 ml", 519],
  ["MUGLER", "ANGEL BODY CREAM — 200 ml", 729],
  ["MUGLER", "ANGEL BODY LOTION — 200 ml", 479],
  ["MUGLER", "ANGEL EDP FEM (VALIDADE ATÉ 07/2027) — 25 ml", 515],
  ["NINA RICCI", "NINA RICCI EDP FEM — 80 ml", 565],
  ["NINA RICCI", "NINA RICCI EDT FEM — 80 ml", 499],
  ["NINA RICCI", "NINA RICCI EDT FEM — 30 ml", 325],
  ["NINA RICCI", "NINA FLEUR EDT FEM — 50 ml", 334],
  ["NINA RICCI", "NINA VENUS EDP FEM — 30 ml", 409],
  ["NINA RICCI", "NINA VENUS EDP FEM — 50 ml", 558],
  ["PRADA", "CANDY EDP FEM (VALIDADE ATÉ 11/2027) — 50 ml", 647],
  ["PRADA", "LA FEMME EDP FEM — 100 ml", 815],
  ["PRADA", "LUNA ROSSA BLACK EDP MASC (VALIDADE ATÉ 12/2027) — 100 ml", 720],
  ["PRADA", "LUNA ROSSA EDT MASC (VALIDADE ATÉ 09/2027) — 100 ml", 725],
  ["PRADA", "LUNA ROSSA EDT MASC (VALIDADE ATÉ 06/2027) — 150 ml", 845],
  ["PRADA", "PARADIGME EDP MASC — 100 ml", 729],
  ["PRADA", "PARADOXE ESSENCE PARFUM FEM — 30 ml", 619],
  ["PRADA", "PARADOXE ESSENCE PARFUM FEM — 50 ml", 749],
  ["RABANNE", "1 MILLION EDT MASC — 200 ml", 588],
  ["RABANNE", "1 MILLION ELIXIR EDP MASC — 50 ml", 469],
  ["RABANNE", "BLACK XS EDP FEM — 80 ml", 525],
  ["RABANNE", "BLACK XS EDT MASC — 100 ml", 529],
  ["RABANNE", "CALANDRE EDT FEM — 100 ml", 389],
  ["RABANNE", "FAME EDP FEM — 80 ml", 655],
  ["RABANNE", "FAME INTENSE EDP FEM — 50 ml", 518],
  ["RABANNE", "FAME INTENSE EDP FEM — 80 ml", 655],
  ["RABANNE", "FAME PARFUM EDP FEM — 30 ml", 425],
  ["RABANNE", "FAME PARFUM EDP FEM — 50 ml", 558],
  ["RABANNE", "FAME PARFUM EDP FEM — 80 ml", 678],
  ["RABANNE", "LADY MILLION EDP FEM — 80 ml", 599],
  ["RABANNE", "MILLION GOLD ELIXIR EDP MASC — 50 ml", 505],
  ["RABANNE", "MILLION GOLD FOR HER EDP FEM — 90 ml", 639],
  ["RABANNE", "OLYMPEA EDP FEM — 80 ml", 595],
  ["RABANNE", "OLYMPEA PARFUM FEM — 80 ml", 585],
  ["RABANNE", "PHANTOM IN RED PARFUM ELIXIR MASC — 100 ml", 565],
  ["RABANNE", "PHANTOM INTENSE EDP MASC — 50 ml", 445],
  ["RABANNE", "PHANTOM PARFUM MASC — 100 ml", 579],
  ["RALPH LAUREN", "POLO 67 EDT MASC (VALIDADE 2027) — 125 ml", 545],
  ["RALPH LAUREN", "POLO BLACK EDT MASC (VALIDADE ATÉ 05/2027) — 125 ml", 547],
  ["RALPH LAUREN", "POLO BLUE EDT MASC (VALIDADE ATÉ 10/2027) — 40 ml", 397],
  ["REVLON", "KIT UNIQ ALL IN ONE HAIR — 2x150 ml", 229],
  ["REVLON", "UNIQ ALL IN ONE HAIR — 150 ml", 190],
  ["SHAKIRA", "AMARILLO EDP FEM — 80 ml", 218],
  ["SHAKIRA", "ROJO EDP FEM — 80 ml", 218],
  ["SHAKIRA", "SHAKIRA EDT FEM — 80 ml", 225],
  ["TOMMY HILFIGER", "TOMMY GIRL VIBRANT SUMMER EDT FEM — 100 ml", 329],
  ["VALENTINO", "DONNA CORAL EDP FEM (VALIDADE ATÉ 10/2027) — 30 ml", 475],
  ["VALENTINO", "DONNA INTENSE EDP FEM (VALIDADE ATÉ 09/2027) — 50 ml", 645],
  ["VALENTINO", "DONNA GREEN EDP FEM (VALIDADE ATÉ 07/2027) — 100 ml", 655],
  ["VALENTINO", "DONNA YELLOW EDP FEM (VALIDADE ATÉ 08/2027) — 30 ml", 448],
  ["VALENTINO", "UOMO GREEN EDT MASC (VALIDADE ATÉ 11/2027) — 100 ml", 610],
  ["VALENTINO", "UOMO EDT MASC — 100 ml", 589],
  ["VALENTINO", "UOMO YELLOW EDT MASC — 50 ml", 509],
  ["VALENTINO", "UOMO YELLOW EDT MASC — 100 ml", 629],
  ["VERSACE", "VERSACE CRYSTAL NOIR EDP FEM — 30 ml", 325],
  ["VERSACE", "VERSACE CRYSTAL NOIR EDP FEM — 90 ml", 565],
  ["VERSACE", "VERSACE CRYSTAL NOIR EDT FEM — 30 ml", 310],
  ["VERSACE", "VERSACE CRYSTAL NOIR EDT FEM — 50 ml", 439],
  ["VERSACE", "VERSACE DYLAN BLUE EDP FEM — 100 ml", 570],
  ["VERSACE", "VERSACE DYLAN BLUE EDP FEM — 30 ml", 320],
  ["VERSACE", "VERSACE DYLAN PURPLE EDP FEM — 30 ml", 320],
  ["VERSACE", "VERSACE DYLAN PURPLE EDP FEM — 50 ml", 370],
  ["VERSACE", "VERSACE EROS EDP FEM — 50 ml", 460],
  ["VERSACE", "VERSACE EROS EDP FEM — 100 ml", 585],
  ["VERSACE", "VERSACE EROS EDT MASC — 100 ml", 465],
  ["VERSACE", "VERSACE EROS EDT MASC — 200 ml", 529],
  ["VERSACE", "VERSACE EROS FLAME EDP MASC — 200 ml", 525],
  ["VERSACE", "VERSACE EROS PARFUM MASC — 200 ml", 689],
  ["VERSACE", "VERSACE VERSENSE EDT FEM — 30 ml", 349],
  ["YVES SAINT LAURENT", "LIBRE EDP FEM — 30 ml", 448],
  ["YVES SAINT LAURENT", "MYSLF EDP MASC — 100 ml", 729],
  ["YVES SAINT LAURENT", "Y EDP MASC — 100 ml", 719],
  ["AL HARAMAIN", "AMBER OUD AQUA DUBAI EXTRAIT DE PARFUM — 75 ml", 449],
  ["AL HARAMAIN", "AMBER OUD BLEU EDP — 100 ml", 519],
  ["AL HARAMAIN", "AMBER OUD CARBON EDP — 100 ml", 585],
  ["AL HARAMAIN", "AMBER OUD DUBAI NIGHT EXTRAIT DE PARFUM — 100 ml", 519],
  ["AL HARAMAIN", "AMBER OUD GOLD EDP — 100 ml", 585],
  ["AL HARAMAIN", "AMBER OUD RUBY EDP — 100 ml", 519],
  ["AL HARAMAIN", "AMBER OUD WHITE EDP — 100 ml", 585],
  ["AL HARAMAIN", "AZLAN OUD AMBER EXTRAIT DE PARFUM — 100 ml", 595],
  ["AL HARAMAIN", "AZLAN OUD BLEU EXTRAIT DE PARFUM — 100 ml", 595],
  ["AL HARAMAIN", "BON CHÉRIE EXTRAIT DE PARFUM — 100 ml", 459],
  ["AL HARAMAIN", "BON CHÉRIE VIOLETTE EXTRAIT DE PARFUM — 100 ml", 459],
  ["AL HARAMAIN", "COFFRET AMBER OUD AQUA DUBAI 75ML+30ML+BODY MIST 250ML — 75 ml", 665],
  ["AL HARAMAIN", "COFFRET AMBER OUD GOLD EDITION 75ML+30ML+DEO 200ML — 75 ml", 665],
  ["AL HARAMAIN", "L'AVENTURE BLANCHE EDP — 100 ml", 375],
  ["AL HARAMAIN", "L'AVENTURE FEMME — 100 ml", 419],
  ["AL HARAMAIN", "L'AVENTURE GRAPEFRUIT EDP — 100 ml", 419],
  ["AL HARAMAIN", "L'AVENTURE KNIGHT EDP — 100 ml", 375],
  ["AL HARAMAIN", "NATURAL AMBER EXTRAIT DE PARFUM — 100 ml", 519],
  ["AL HARAMAIN", "NATURAL IRIS EXTRAIT DE PARFUM — 100 ml", 519],
  ["AL HARAMAIN", "PALM DUBAI EXTRAIT DE PARFUM — 100 ml", 499],
  ["AZZARO", "AZZARO EDT MASC — 50 ml", 294],
  ["AZZARO", "AZZARO EDT MASC — 100 ml", 404],
  ["AZZARO", "AZZARO EDT MASC — 200 ml", 580],
  ["AZZARO", "AZZARO WANTED FOREVER ELIXIR EDP MASC — 100 ml", 649],
  ["AZZARO", "AZZARO WANTED EDT MASC — 100 ml", 570],
  ["BANDERAS", "BLUE SEDUCTION EDT MASC — 200 ml", 255],
  ["BANDERAS", "HER SECRET PINK ABSOLU EDP FEM — 50 ml", 229],
  ["BANDERAS", "HER SECRET PINK ABSOLU EDP FEM — 80 ml", 259],
  ["BANDERAS", "HER SECRET PRIVE EDP FEM — 80 ml", 255],
  ["BANDERAS", "KING OF SEDUCTION EDT MASC — 200 ml", 278],
  ["BANDERAS", "THE SECRET EDT MASC — 200 ml", 279],
  ["BANDERAS", "THE SECRET PRIVE EDT MASC — 100 ml", 255],
  ["BENETTON", "COLORS BLUE EDT MASC — 100 ml", 245],
  ["BENETTON", "COLORS BLUE EDT MASC — 200 ml", 268],
  ["BURBERRY", "BURBERRY HER EDP FEM — 100 ml", 629],
  ["BURBERRY", "GODDESS EDP FEM — 30 ml", 419],
  ["BURBERRY", "GODDESS EDP FEM — 50 ml", 539],
  ["BURBERRY", "MY BURBERRY EDP FEM — 90 ml", 609],
  ["BVLGARI", "AQVA EDT MASC — 100 ml", 585],
  ["BVLGARI", "BLOSSOM DELIGHT EDP FEM — 75 ml", 639],
  ["BVLGARI", "MAN WOOD ESSENCE EDP MASC — 100 ml", 569],
  ["BVLGARI", "OMNIA AMETHYSTE EDT FEM — 100 ml", 599],
  ["BVLGARI", "OMNIA CRYSTALLINE EDT FEM — 100 ml", 599],
  ["CALVIN KLEIN", "CK IN 2U EDT FEM — 50 ml", 249],
  ["CALVIN KLEIN", "CK ONE EDT UNISSEX — 100 ml", 329],
  ["CALVIN KLEIN", "CK ONE EDT UNISSEX — 200 ml", 389],
  ["CALVIN KLEIN", "ETERNITY EDP FEM — 30 ml", 329],
  ["CALVIN KLEIN", "ETERNITY EDP FEM — 50 ml", 405],
  ["CALVIN KLEIN", "ETERNITY EDT MASC — 100 ml", 409],
  ["CALVIN KLEIN", "EUPHORIA BOLD EDP FEM — 100 ml", 525],
  ["CALVIN KLEIN", "EUPHORIA EDT MASC — 100 ml", 418],
  ["CALVIN KLEIN", "EUPHORIA MAGNETIC EDP FEM — 100 ml", 525],
  ["CALVIN KLEIN", "EUPHORIA SOLAR EDP FEM — 100 ml", 525],
  ["CAROLINA HERRERA", "212 HEROES EDT MASC — 150 ml", 679],
  ["CAROLINA HERRERA", "212 NYC EDT FEM — 100 ml", 599],
  ["CAROLINA HERRERA", "212 NYC EDT MASC — 50 ml", 455],
  ["CAROLINA HERRERA", "212 NYC PARFUM MASC — 100 ml", 595],
  ["CAROLINA HERRERA", "212 NYC PARFUM MASC — 50 ml", 499],
  ["CAROLINA HERRERA", "212 SEXY EDP FEM — 100 ml", 569],
  ["CAROLINA HERRERA", "212 SEXY EDP FEM — 60 ml", 499],
  ["CAROLINA HERRERA", "212 VIP BLACK EDP MASC — 200 ml", 655],
  ["CAROLINA HERRERA", "212 VIP BLACK ELIXIR EDP MASC — 50 ml", 475],
  ["CAROLINA HERRERA", "212 VIP EDT MASC — 100 ml", 539],
  ["CAROLINA HERRERA", "212 VIP EDT MASC — 200 ml", 700],
  ["CAROLINA HERRERA", "212 VIP ROSE EDP FEM — 125 ml", 702],
  ["CAROLINA HERRERA", "212 VIP ROSE EDP FEM — 50 ml", 528],
  ["CAROLINA HERRERA", "BAD BOY EDT MASC — 150 ml", 719],
  ["CAROLINA HERRERA", "CH EDT FEM — 30 ml", 415],
  ["CAROLINA HERRERA", "COFFRET 212 NYC EDT MASC 100ML + DEO STICK 75GR — 100 ml", 539],
  ["CAROLINA HERRERA", "GOOD GIRL BOWTASTIC EDP FEM (LAÇO NO SAPATO) — 80 ml", 649],
  ["CAROLINA HERRERA", "GOOD GIRL EDP FEM — 50 ml", 545],
  ["CAROLINA HERRERA", "LA BOMBA BODY CREAM — 200 g", 545],
  ["CAROLINA HERRERA", "LA BOMBA EDP FEM — 30 ml", 455],
  ["CAROLINA HERRERA", "LA BOMBA EDP FEM — 50 ml", 585],
  ["CAROLINA HERRERA", "LA BOMBA EDP FEM — 80 ml", 715],
  ["CAROLINA HERRERA", "LA BOMBA INTENSA EDP FEM — 30 ml", 465],
  ["CAROLINA HERRERA", "LA BOMBA INTENSA EDP FEM — 50 ml", 619],
  ["CAROLINA HERRERA", "LA BOMBA INTENSA EDP FEM — 80 ml", 739],
  ["COACH", "COACH GOLD EDP FEM — 30 ml", 320],
  ["COACH", "COACH GOLD EDP FEM — 90 ml", 485],
  ["COACH", "COACH WILD ROSE EDP FEM — 50 ml", 419],
  ["COACH", "COACH WOMAN EDP FEM — 30 ml", 338],
  ["CHLOÉ", "CHLOÉ EDP FEM — 50 ml", 539],
  ["CHLOÉ", "CHLOÉ EDP FEM — 75 ml", 599],
  ["CHLOÉ", "CHLOÉ INTENSE EDP FEM — 30 ml", 429],
  ["CHLOÉ", "CHLOÉ INTENSE EDP FEM — 50 ml", 550],
  ["DOLCE & GABBANA", "INTENSO EDP MASC — 200 ml", 805],
  ["DOLCE & GABBANA", "THE ONE EDP FEM — 30 ml", 469],
  ["GIORGIO ARMANI", "ACQUA DI GIO EDT MASC — 100 ml", 515],
  ["GIORGIO ARMANI", "ACQUA DI GIO EDP MASC — 100 ml", 610],
  ["GIORGIO ARMANI", "ACQUA DI GIO EDT MASC — 200 ml", 696],
  ["GIORGIO ARMANI", "ACQUA DI GIO INTENSE EDP MASC — 100 ml", 639],
  ["GIORGIO ARMANI", "ACQUA DI GIO PARFUM — 200 ml", 905],
  ["GIORGIO ARMANI", "ACQUA DI GIO PROFONDO EDP MASC — 200 ml", 824],
  ["GIORGIO ARMANI", "ACQUA DI GIO PROFONDO PARFUM MASC — 100 ml", 665],
  ["GIORGIO ARMANI", "ACQUA DI GIOIA EDP FEM — 100 ml", 665],
  ["GIORGIO ARMANI", "ACQUA DI GIOIA EDP FEM — 30 ml", 399],
  ["GIORGIO ARMANI", "ARMANI CODE EDP MASC — 50 ml", 429],
  ["GIORGIO ARMANI", "ARMANI CODE EDT MASC — 125 ml", 595],
  ["GIORGIO ARMANI", "ARMANI CODE EDT MASC — 200 ml", 725],
  ["GIORGIO ARMANI", "MY WAY EDP FEM — 30 ml", 435],
  ["GIORGIO ARMANI", "MY WAY EDP FEM — 50 ml", 589],
  ["GIORGIO ARMANI", "MY WAY EDP FEM (VALIDADE ATÉ 07/2027) — 90 ml", 629],
  ["GIORGIO ARMANI", "POWER OF YOU EDP FEM — 30 ml", 410],
  ["GIORGIO ARMANI", "POWER OF YOU EDP FEM — 50 ml", 549],
  ["GIORGIO ARMANI", "SI EDP FEM — 100 ml", 719],
  ["GIORGIO ARMANI", "SI EDP FEM — 30 ml", 449],
  ["GIORGIO ARMANI", "SI EDP FEM — 50 ml", 599],
  ["GIORGIO ARMANI", "SI PASSIONE INTENSE EDP FEM — 100 ml", 789],
  ["GIVENCHY", "ANGE OU DEMON EDP FEM — 30 ml", 349],
  ["GIVENCHY", "ANGE OU DEMON EDP FEM — 50 ml", 479],
  ["GIVENCHY", "AMARIGE EDP FEM — 100 ml", 555],
  ["GIVENCHY", "GENTLEMAN BOISSE EDP MASC — 100 ml", 525],
  ["GIVENCHY", "GENTLEMAN EDP MASC — 100 ml", 525],
  ["GIVENCHY", "GENTLEMAN SOCIETY AMBREE EDP MASC — 100 ml", 565],
  ["GIVENCHY", "GENTLEMAN SOCIETY SPORT EDP MASC — 100 ml", 524],
  ["GIVENCHY", "IRRESISTIBLE BODY LOTION — 200 ml", 335],
  ["GIVENCHY", "IRRESISTIBLE EDP FEM — 35 ml", 395],
  ["GIVENCHY", "IRRESISTIBLE EDP FEM — 80 ml", 560],
  ["GIVENCHY", "IRRESISTIBLE NECTAR EDP FEM — 50 ml", 479],
  ["GIVENCHY", "IRRESISTIBLE NECTAR EDP FEM — 80 ml", 555],
  ["GIVENCHY", "L'INTERDIT EDP FEM — 50 ml", 498],
  ["GIVENCHY", "L'INTERDIT EDP FEM — 80 ml", 579],
  ["GIVENCHY", "L'INTERDIT PARFUM FEM — 50 ml", 520],
  ["GUCCI", "GUCCI FLORA GARDENIA INTENSE EDP FEM — 50 ml", 549],
  ["GUCCI", "GUCCI FLORA JASMINE EDP FEM — 100 ml", 625],
  ["GUCCI", "GUCCI FLORA MAGNÓLIA EDP FEM — 100 ml", 625],
  ["GUCCI", "GUCCI GUILTY ELIXIR EDP FEM — 60 ml", 649],
  ["GUCCI", "GUCCI GUILTY PARFUM MASC — 90 ml", 679],
  ["HUGO BOSS", "BOSS BOTTLED BEYOND EDP MASC — 100 ml", 564],
  ["HUGO BOSS", "BOSS STRIKING LAVENDER EDP MASC — 100 ml", 545],
  ["HUGO BOSS", "BOSS THE SCENT EDT MASC — 100 ml", 475],
  ["HUGO BOSS", "BOSS THE SCENT FOR HER EDP FEM — 100 ml", 555],
  ["HUGO BOSS", "BOSS THE SCENT MAGNETIC EDP MASC — 100 ml", 499],
  ["HUGO BOSS", "HUGO JUST DIFFERENT EDT MASC — 75 ml", 365],
  ["ISSEY MIYAKE", "COFFRET ISSEY MIYAKE EDT FEM 50ML + LOÇÃO 50ML + SHOWER GEL 50ML — 50 ml", 499],
  ["ISSEY MIYAKE", "COFFRET ISSEY MIYAKE EDT MASC 75ML + SHOWER GEL 50ML — 75 ml", 489],
  ["ISSEY MIYAKE", "L'EAU D'ISSEY EDT MASC — 125 ml", 578],
  ["JEAN PAUL GAULTIER", "COFFRET SCANDAL EDP FEM 80ML + 20ML — 80 ml", 649],
  ["JEAN PAUL GAULTIER", "LE BEAU NARCISSE EDP MASC — 125 ml", 639],
  ["JEAN PAUL GAULTIER", "LE MALE ELIXIR EDP MASC — 125 ml", 619],
  ["JEAN PAUL GAULTIER", "SCANDAL ABSOLU EDP FEM — 50 ml", 625],
  ["JEAN PAUL GAULTIER", "SCANDAL INTENSE EDP FEM — 80 ml", 709],
  ["JEAN PAUL GAULTIER", "SCANDAL INTENSE EDP MASC — 100 ml", 639],
  ["JEAN PAUL GAULTIER", "SCANDAL INTENSE EDP MASC — 150 ml", 755],
  ["JOLI", "JOLI PARADIS EDP FEM — 100 ml", 240],
  ["KENZO", "FLOWER BY KENZO EDP FEM — 100 ml", 520],
  ["KENZO", "FLOWER BY KENZO EDP FEM — 30 ml", 335],
  ["KENZO", "FLOWER BY KENZO EDP FEM — 50 ml", 442],
  ["KENZO", "FLOWER LE ROUGE EDP FEM — 100 ml", 549],
  ["KENZO", "FLOWER LE ROUGE EDP FEM — 30 ml", 339],
  ["KENZO", "KENZO JUNGLE EDP FEM — 30 ml", 319],
  ["KENZO", "LEAU AMBREE EDP FEM — 30 ml", 279],
  ["KENZO", "LEAU AMBREE EDP FEM — 100 ml", 439],
  ["LANCÔME", "IDOLE BODY CREAM — 200 ml", 385],
  ["LANCÔME", "IDOLE BODY LOTION POP UP — 200 ml", 339],
  ["LANCÔME", "IDOLE EDP FEM — 100 ml", 649],
  ["LANCÔME", "LA VIE EST BELLE BODY LOTION — 200 ml", 419],
  ["LANCÔME", "LA VIE EST BELLE EDP FEM — 100 ml", 619],
  ["LANCÔME", "LA VIE EST BELLE EDP FEM — 150 ml", 855],
  ["LANCÔME", "LA VIE EST BELLE EDP FEM — 50 ml", 559],
  ["LANCÔME", "LA VIE EST BELLE EDP FEM — 30 ml", 405],
  ["LANCÔME", "LA VIE EST BELLE ROSE EXTRAORDINAIRE EDP FEM — 100 ml", 718],
  ["LANCÔME", "LA VIE EST BELLE VERRY CHERRY EDP FEM — 100 ml", 839],
  ["LANCÔME", "LA VIE EST BELLE VERRY CHERRY EDP FEM — 30 ml", 465],
  ["LANCÔME", "LA VIE EST BELLE VERRY CHERRY EDP FEM — 50 ml", 655],
  ["LANCÔME", "TRESOR LA NUIT EDP FEM — 100 ml", 755],
  ["LANCÔME", "TRESOR LA NUIT EDP FEM — 30 ml", 499],
  ["LANCÔME", "TRESOR LA NUIT EDP FEM — 50 ml", 652],
  ["MERCEDES-BENZ", "SIGN POWER EDP MASC — 100 ml", 369],
  ["MONT BLANC", "EXPLORER EDP MASC — 30 ml", 369],
  ["MONT BLANC", "LEGEND ELIXIR PARFUM MASC — 30 ml", 375],
  ["MONT BLANC", "LEGEND ELIXIR PARFUM MASC — 50 ml", 455],
  ["MUGLER", "ANGEL NOVA EDP FEM — 25 ml", 525],
  ["MUGLER", "ANGEL NOVA EDP FEM — 100 ml", 865],
  ["MUGLER", "ANGEL STELLAR EDP FEM — 25 ml", 525],
  ["MUGLER", "ANGEL STELLAR EDP FEM — 100 ml", 865],
  ["PRADA", "LUNA ROSSA CARBON EDT MASC — 100 ml", 779],
  ["PRADA", "LUNA ROSSA CARBON EDT MASC — 150 ml", 909],
  ["PRADA", "PARADIGME EDP MASC — 50 ml", 649],
  ["PRADA", "PARADOXE EDP FEM — 30 ml", 525],
  ["PRADA", "PARADOXE EDP FEM — 50 ml", 675],
  ["PRADA", "PARADOXE INTENSE EDP FEM — 50 ml", 715],
  ["RABANNE", "1 MILLION ELIXIR EDP MASC — 100 ml", 635],
  ["RABANNE", "1 MILLION ELIXIR EDP MASC — 200 ml", 829],
  ["RABANNE", "1 MILLION PARFUM MASC — 100 ml", 619],
  ["RABANNE", "1 MILLION PARFUM MASC — 200 ml", 759],
  ["RABANNE", "COFFRET 1 MILLION EDT MASC 50ML + SHOWER GEL — 50 ml", 465],
  ["RABANNE", "FAME EDP FEM — 30 ml", 425],
  ["RABANNE", "FAME EDP FEM — 50 ml", 565],
  ["RABANNE", "INVICTUS EDT MASC — 100 ml", 500],
  ["RABANNE", "INVICTUS EDT MASC — 200 ml", 715],
  ["RABANNE", "INVICTUS ELIXIR PARFUM MASC — 100 ml", 645],
  ["RABANNE", "INVICTUS ELIXIR PARFUM MASC — 200 ml", 799],
  ["RABANNE", "INVICTUS ELIXIR PARFUM MASC — 50 ml", 543],
  ["RABANNE", "INVICTUS VICTORY ABSOLU EDP MASC — 100 ml", 669],
  ["RABANNE", "INVICTUS VICTORY EDP MASC — 100 ml", 610],
  ["RABANNE", "INVICTUS VICTORY EDP MASC — 200 ml", 749],
  ["RABANNE", "INVICTUS VICTORY ELIXIR PARFUM MASC — 100 ml", 635],
  ["RABANNE", "INVICTUS VICTORY ELIXIR PARFUM MASC — 200 ml", 789],
  ["RABANNE", "MILLION GOLD EDP INTENSE MASC — 100 ml", 599],
  ["RABANNE", "MILLION GOLD ELIXIR EDP MASC — 100 ml", 650],
  ["RABANNE", "MILLION GOLD ELIXIR EDP MASC — 200 ml", 839],
  ["RABANNE", "MILLION GOLD PARFUM FEM — 30 ml", 460],
  ["RABANNE", "MILLION GOLD PARFUM FEM — 50 ml", 615],
  ["RABANNE", "OLYMPEA ELIXIR EDP FEM — 30 ml", 475],
  ["RABANNE", "OLYMPEA ELIXIR EDP FEM — 50 ml", 588],
  ["RABANNE", "OLYMPEA ELIXIR EDP FEM — 80 ml", 699],
  ["RABANNE", "OLYMPEA FLORA EDP FEM — 50 ml", 515],
  ["RABANNE", "PACO RABANNE EDT MASC (CAIXA VERDE) — 100 ml", 428],
  ["RABANNE", "PHANTOM EDT MASC — 100 ml", 549],
  ["RABANNE", "PHANTOM ELIXIR EDP MASC — 100 ml", 619],
  ["RABANNE", "PHANTOM ELIXIR EDP MASC — 150 ml", 729],
  ["RABANNE", "PHANTOM IN RED PARFUM ELIXIR MASC — 50 ml", 469],
  ["RABANNE", "PHANTOM PARFUM MASC — 150 ml", 755],
  ["RABANNE", "PURE XS EDP FEM — 50 ml", 459],
  ["RALPH LAUREN", "POLO BLACK EDT MASC — 125 ml", 575],
  ["RALPH LAUREN", "POLO BLUE EDP MASC — 125 ml", 610],
  ["RALPH LAUREN", "POLO BLUE EDT MASC — 125 ml", 569],
  ["RALPH LAUREN", "POLO BLUE EDT MASC — 200 ml", 705],
  ["RALPH LAUREN", "POLO EDT MASC — 125 ml", 575],
  ["RALPH LAUREN", "POLO SPORT EDT MASC (NOVA EMBALAGEM E VOLUMETRIA) — 100 ml", 355],
  ["RALPH LAUREN", "RALPH'S CLUB EDP MASC — 100 ml", 599],
  ["TOMMY HILFIGER", "TOMMY EDT MASC — 100 ml", 419],
  ["TOMMY HILFIGER", "TOMMY GIRL EDT FEM — 30 ml", 238],
  ["TOMMY HILFIGER", "TOMMY GIRL EDT FEM — 50 ml", 342],
  ["TOMMY HILFIGER", "TOMMY GIRL EDT FEM — 200 ml", 458],
  ["TOMMY HILFIGER", "TOMMY GIRL NEW YORK EDT FEM — 100 ml", 419],
  ["TOMMY HILFIGER", "TOMMY NEW YORK EDT MASC — 100 ml", 419],
  ["YVES SAINT LAURENT", "KOUROS EDT MASC — 100 ml", 485],
  ["YVES SAINT LAURENT", "LIBRE BERRY CRUSH EDP FEM — 30 ml", 548],
  ["YVES SAINT LAURENT", "LIBRE BERRY CRUSH EDP FEM — 50 ml", 715],
  ["YVES SAINT LAURENT", "LIBRE EDT FEM — 50 ml", 639],
  ["YVES SAINT LAURENT", "LIBRE INTENSE EDP FEM — 30 ml", 540],
  ["YVES SAINT LAURENT", "LIBRE INTENSE EDP FEM — 50 ml", 715],
  ["YVES SAINT LAURENT", "MON PARIS EDP FEM — 30 ml", 489],
  ["YVES SAINT LAURENT", "MON PARIS EDP FEM — 50 ml", 655],
  ["YVES SAINT LAURENT", "MYSLF EDP MASC — 60 ml", 629],
  ["YVES SAINT LAURENT", "MYSLF LE PARFUM MASC — 100 ml", 889],
  ["YVES SAINT LAURENT", "Y EDT MASC — 100 ml", 640],
  ["YVES SAINT LAURENT", "Y INTENSE MASC — 100 ml", 755],
  ["YVES SAINT LAURENT", "Y LE PARFUM MASC — 100 ml", 820],
  ["Lattafa", "Fakhar Lattafa Black", 229],
  ["Lattafa", "Asad (Tradicional)", 229],
  ["Afnan", "9 PM", 229],
  ["Lattafa", "Asad Elixir", 229],
  ["French Avenue", "Vulcan Feu", 229],
  ["French Avenue", "Liquid Brun", 229],
  ["Armaf", "Club de Nuit Intense Man", 229],
  ["Armaf", "Club de Nuit Iconic", 229],
  ["Armaf", "Club de Nuit Urban Man Elixir", 229],
]);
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
      produtosNoCatalogo:
        Object.keys(CATALOGO).length,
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
      `Catálogo carregado: ${Object.keys(CATALOGO).length} produtos.`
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
