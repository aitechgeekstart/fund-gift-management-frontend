"use client";
import "@/config/i18n";
import useEffectOnce from "@/hooks/use-effect-once";
import { Grid } from "@mui/material";
import { useRouter } from "next/navigation";
import { useTranslation } from "react-i18next";

export default function Page() {
  const { t } = useTranslation();
  const router = useRouter();

  useEffectOnce(() => {
    router.replace(`/auth`);
  });

  return (
    <Grid
      container
      spacing={1}
      direction="row"
      sx={{ height: "30vh", justifyContent: "center", alignItems: "center" }}
    >
      {t("info.loading")}
    </Grid>
  );
}
