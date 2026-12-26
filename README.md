# vode-bih

Current water level of the Vrbas river at 8 gauging stations. Measurements come from vodostaj.com (originally Sava HIS).

```bash
npm run dev     # http://localhost:3000
npm run build
npm run lint
```

- `src/app/page.tsx`: home page, only composes components
- `src/app/stations/[slug]/page.tsx`: station page (chart, tables, thresholds)
- `src/components/`: UI components, each in its own folder with its styles
- `src/commons/`: station list and data fetching (5-minute cache), formatting and label helpers
