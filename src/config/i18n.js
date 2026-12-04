import dayjs from "dayjs";
import "dayjs/locale/th";
import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import {
  ENalert,
  ENbreadcrumb,
  ENbutton,
  ENerror,
  ENform,
  ENheader,
  ENinfo,
  ENmenu,
  ENnotice,
  ENstatus,
  ENtable,
} from "./locales/en/translations/index.js";
import {
  THalert,
  THbreadcrumb,
  THbutton,
  THerror,
  THform,
  THheader,
  THinfo,
  THmenu,
  THnotice,
  THstatus,
  THtable,
} from "./locales/th/translations/index.js";

export const DEFAULT_LANGUAGE = "en";
export const LANGUAGE_STORAGE_KEY = "language";

const resources = {
  en: {
    translation: {
      alert: ENalert.alert,
      breadcrumb: ENbreadcrumb.breadcrumb,
      button: ENbutton.button,
      error: ENerror.error,
      form: ENform.form,
      header: ENheader.header,
      info: ENinfo.info,
      menu: ENmenu.menu,
      notice: ENnotice.notice,
      status: ENstatus.status,
      table: ENtable.table,
    },
  },
  th: {
    translation: {
      alert: THalert.alert,
      breadcrumb: THbreadcrumb.breadcrumb,
      button: THbutton.button,
      error: THerror.error,
      form: THform.form,
      header: THheader.header,
      info: THinfo.info,
      menu: THmenu.menu,
      notice: THnotice.notice,
      status: THstatus.status,
      table: THtable.table,
    },
  },
};

// Keep dayjs month names and <html lang> in sync with the UI language
i18n.on("languageChanged", (lng) => {
  dayjs.locale(lng === "th" ? "th" : "en");
  if (typeof document !== "undefined") {
    document.documentElement.lang = lng;
  }
});

if (!i18n.isInitialized) {
  i18n.use(initReactI18next).init({
    resources,
    // Always render the default language first (server + first client render)
    // to avoid hydration mismatches; the saved language is applied in useLanguage.
    lng: DEFAULT_LANGUAGE,
    fallbackLng: DEFAULT_LANGUAGE,
    supportedLngs: ["en", "th"],
    interpolation: {
      escapeValue: false,
    },
    react: {
      useSuspense: false,
    },
  });
}

export default i18n;
