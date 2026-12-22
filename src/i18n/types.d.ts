import type en from "../messages/en.json";
import type { Locale } from "./routing";

// Makes a misspelled text key a type error.
declare module "next-intl" {
  interface AppConfig {
    Messages: typeof en;
    Locale: Locale;
  }
}
