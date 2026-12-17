# ByteZone – studentský e-shop

Školní demonstrační e-shop vytvořený pomocí Node.js, Expressu a MongoDB. Projekt není určený pro reálný prodej ani zpracování skutečných plateb.

## Funkce

- Domovská stránka s promo bannerem a dynamickou sekcí nejoblíbenějších produktů.
- Nabídka produktů načítaná z MongoDB přes REST API.
- Detail každého produktu na adrese `product.html?id=ID`.
- Nákupní košík s přidáváním, změnou množství a odebíráním položek (LocalStorage).
- Objednávkový formulář a validace na frontendu i backendu.
- Uložení objednávky do MongoDB; cena se počítá na backendu podle aktuálních cen v databázi.
- Aktualizace počtu prodaných kusů u produktů a řazení nejoblíbenějších produktů.
- Stránka O nás s informacemi o studentském projektu a vloženou mapou školy.
- Informační cookie lišta; potvrzení se ukládá do LocalStorage (klíč `bytezone-cookie-ok`; po jeho smazání se lišta zobrazí znovu).

## Požadavky

- Node.js 18 nebo novější
- MongoDB Community Server spuštěný lokálně, případně MongoDB Atlas
- npm

## Instalace a spuštění

1. Rozbal ZIP a otevři složku projektu v editoru (např. VS Code).
2. V terminálu spusť:

   ```bash
   npm install
   ```

3. Vytvoř soubor `.env` podle `.env.example`. Pro lokální MongoDB může obsahovat:

   ```env
   PORT=3000
   MONGODB_URI=mongodb://127.0.0.1:27017/bytezone
   ```

4. Ujisti se, že MongoDB běží.
5. Ukázkové produkty se při startu vloží samy, pokud je databáze prázdná. Ručně (smaže stávající produkty) je vložíš takto:

   ```bash
   npm run seed
   ```

6. Spusť server:

   ```bash
   npm start
   ```

7. Otevři v prohlížeči `http://localhost:3000`.

Pro vývoj s automatickým restartem serveru použij `npm run dev`.

## API

| Metoda | Endpoint | Popis |
|---|---|---|
| GET | `/api/health` | Stav serveru a databáze |
| GET | `/api/products` | Seznam produktů |
| GET | `/api/products/popular` | 4 nejprodávanější produkty |
| GET | `/api/products/:id` | Detail produktu |
| POST | `/api/orders` | Vytvoření objednávky |

Příklad těla požadavku `POST /api/orders`:

```json
{
  "customer": {
    "firstName": "Jan",
    "lastName": "Novák",
    "email": "jan@example.cz",
    "phone": "777 123 456",
    "street": "Dlouhá 12",
    "city": "Pardubice",
    "zip": "530 02"
  },
  "items": [
    { "productId": "ID_PRODUKTU_Z_MONGODB", "quantity": 2 }
  ]
}
```

Backend ověřuje formát údajů, existenci produktů a rozsah množství. Celkovou cenu nepřebírá od klienta, ale vypočítává ji z databázových cen.

## Úpravy před odevzdáním

- Do ZIPu nepřikládej složku `node_modules` ani soubor `.env` (obsahuje přístupové údaje k databázi).
- Pokud učitel požaduje vlastní produkty, uprav pole v `scripts/seed.js` a znovu spusť `npm run seed` (seed nejprve smaže stávající produkty v kolekci).

## Autor a GitHub

- Autor: Matěj Mauer
- GitHub repozitář: https://github.com/MatriXX01cz/bytezone-shop

## Využití AI

Při tvorbě projektu byla využita generativní AI (ChatGPT) jako pomocný nástroj pro návrh struktury aplikace, přípravu ukázkového kódu, vysvětlení propojení Expressu s MongoDB a kontrolu základních částí projektu. Výsledný kód je nutné před odevzdáním projít, otestovat a upravit podle požadavků vyučujícího. AI nebyla použita jako náhrada porozumění projektu. Kontrolu kódu a opravy chyb (cookie lišta na všech stránkách, validace formuláře, chování košíku, ošetření chyb serveru) provedl AI asistent Claude (Anthropic).

## Poznámka k osobním údajům a cookies

Cookie lišta v tomto školním projektu informuje o použití LocalStorage. Nejde o právně kompletní implementaci GDPR ani o produkční systém pro správu souhlasů. Objednávkové údaje jsou ukládány do lokální/demo databáze. Pro skutečný e-shop by bylo nutné doplnit odpovídající právní informace, zabezpečení, pravidla uchovávání a ochranu osobních údajů.