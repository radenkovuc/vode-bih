# vode-bih

Current water level of the Vrbas river at 8 gauging stations. Measurements come from vodostaj.com (originally Sava HIS).

```bash
npm run dev     # http://localhost:3000
npm run build
npm run lint
npm run seed    # writes the station list to MongoDB
```

- `src/app/page.tsx`: home page, only composes components
- `src/app/stations/[slug]/page.tsx`: station page (chart, tables, thresholds)
- `src/components/`: UI components, each in its own folder with its styles
- `src/commons/`: station list and measurements from MongoDB (5-minute cache), daily minimum and maximum in `daily-data`; `refresh.ts` copies data from the API into the database when the refresh button is pressed, formatting and label helpers
- `src/commons/db.ts`: MongoDB connection, reads `MONGODB_URI` from `.env.local` (see `.env.example`)
