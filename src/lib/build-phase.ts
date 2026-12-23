/** `npm run build` on a computer without DATABASE_URL: use the starter files, leave the local database alone. */
export const buildingWithoutDb = process.env.NEXT_PHASE === "phase-production-build" && !process.env.DATABASE_URL;
