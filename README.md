Project lokaal opzetten
Vereisten
Node.js (een actuele LTS-versie) en npm
Docker Desktop (moet draaien)
1. Back-end

Alle commando's in de hoofdmap van het project (naast package.json).

bash
npm install
docker compose up -d        # start PostgreSQL en MongoDB

Maak een bestand .env in de hoofdmap:

dotenv
DATABASE_URL="postgresql://leesprofiel:leesprofiel@localhost:5432/leesprofiel"
MONGODB_URI="mongodb://leesprofiel:leesprofiel@localhost:27017/leesprofiel?authSource=admin"
JWT_SECRET=kies-een-lang-willekeurig-geheim
JWT_EXPIRES=3d
# Optioneel:
# FRONTEND_URL=http://localhost:5173
# PORT=3000

Maak de tabellen aan en vul de catalogus:

bash
npx prisma migrate dev      # past alle migraties toe op PostgreSQL
npm run build
node dist/seed.js           # vult MongoDB met de titels uit src/catalogus/data/catalogus-seed.json

Start de back-end:

bash
npm run start:dev

De API draait op http://localhost:3000.

2. Front-end
bash
cd frontend
npm install
npm run dev

De app draait op http://localhost:5173. Staat de API ergens anders, maak dan frontend/.env met VITE_API_URL=http://adres-van-de-api.

3. Uitproberen
registeren en dan inloggen als student en/of docent

Student: leesprofiel half invullen en opslaan geeft foutmeldingen. Vul een veld in, ga naar een andere pagina en bevestig het venster. Ga terug: de antwoorden staan er nog.
Student: profiel afmaken en opslaan. Je ziet drie suggesties. Zet er één op je leeslijst.
Student: kies bij "Mijn docent" de docent. Vink een titel in je leeslijst af als gelezen.
Docent: open de student, bekijk de leeslijst en voeg een titel toe.
Student: de titel van de docent staat in de leeslijst.
Student: open /docent in de adresbalk. Je komt op de startpagina met een melding.


Mappenstructuur

├── docker-compose.yml           PostgreSQL en MongoDB
├── openapi.json                 OpenAPI-specificatie (wordt bij het opstarten bijgewerkt)
├── prisma/
│   ├── schema.prisma            datamodel van PostgreSQL
│   └── migrations/              databasemigraties (hoort in Git)
├── src/                         back-end (NestJS)
│   ├── main.ts                  opstarten: validatie, CORS, Swagger
│   ├── app.module.ts            verbindt alle modules
│   ├── seed.ts                  vult MongoDB met de catalogus
│   ├── prisma/                  PrismaService, gedeeld door alle modules
│   ├── auth/                    inloggen, JWT-strategie, JwtAuthGuard, RolesGuard
│   ├── leesprofiel/             FR1 en FR2
│   ├── catalogus/               FR4: schema's, filters, keuzelijsten, seed-data
│   ├── advies/                  FR3: de matchinglogica
│   ├── leeslijst/               FR5
│   └── koppeling/               FR6
└── frontend/                    front-end (React)
    ├── index.html
    └── src/
        ├── main.tsx             start de app
        ├── router.tsx           alle routes en route-bewakers
        ├── index.css            alle opmaak
        ├── concept.ts           bewaart een nog niet opgeslagen leesprofiel
        ├── api/                 axios-client, types en foutmeldingen
        ├── auth/                AuthProvider, useAuth, RequireAuth
        ├── hooks/               useGet (data ophalen), usePaginaTitel
        ├── components/          herbruikbare onderdelen (formuliervelden, kaart, skeleton, ...)
        └── pages/               één bestand per pagina