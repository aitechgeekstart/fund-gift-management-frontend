"use client";
import useEffectOnce from "@/hooks/use-effect-once";
import { Grid } from "@mui/material";
import { useRouter } from "next/navigation";
import { useTranslation } from "react-i18next";

export default function Home() {
  const { t } = useTranslation();
  const router = useRouter();

  useEffectOnce(() => {
    router.replace("/auth/gift_campaigns");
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
