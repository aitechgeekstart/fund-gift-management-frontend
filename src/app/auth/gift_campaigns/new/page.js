"use client";
import GiftCampaignForm from "@/components/Forms/GiftCampaignForm";
import { CardHeader } from "@/components/Global";
import { convertToFormData } from "@/helpers/convertToFormData";
import { useApplicationConfig } from "@/hooks/use-application-config";
import { useAuth } from "@/hooks/use-auth";
import { Alert, Card, CardContent } from "@mui/material";
import { useRouter } from "next/navigation";
import { useSnackbar } from "notistack";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

export default function Page() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const applicationConfig = useApplicationConfig();
  const { fetcherWithToken } = useAuth();
  const { enqueueSnackbar } = useSnackbar();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    applicationConfig.setBreadcrumbs([
      {
        name: t("breadcrumb.gift_management"),
        to: "/gift_campaigns",
      },
      {
        name: <strong>{t("breadcrumb.new")}</strong>,
      },
    ]);
  }, [i18n.language]);

  const handleSubmit = async (_params) => {
    setLoading(true);
    setError("");
    const allParams = convertToFormData(_params, "gift_campaign", ["images"]);
    const response = await fetcherWithToken("/api/v1/user/gift_campaigns", {
      method: "POST",
      body: allParams,
    });

    if (response && response.success) {
      enqueueSnackbar(t("notice.created"), {
        variant: "success",
      });
      router.push(`/auth/gift_campaigns/${response.gift_campaign?.id}`);
    } else {
      enqueueSnackbar(response.error, {
        variant: "warning",
      });
      setLoading(false);
    }
  };

  const routerBack = () => {
    router.push("/auth/gift_campaigns");
  };

  return (
    <Card variant="outlined">
      <CardHeader title={t("header.create_gift")} />
      <CardContent>
        {error && <Alert severity="warning">{error}</Alert>}
        <GiftCampaignForm
          handleSubmit={handleSubmit}
          loading={loading}
          routerBack={routerBack}
          setLoading={setLoading}
        />
      </CardContent>
    </Card>
  );
}
