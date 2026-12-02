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

export default function Page() {
  const router = useRouter();
  const applicationConfig = useApplicationConfig();
  const { fetcherWithToken } = useAuth();
  const { enqueueSnackbar } = useSnackbar();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    applicationConfig.setBreadcrumbs([
      {
        name: "Gift Management",
        to: "/gift_campaigns",
      },
      {
        name: <strong>{"New"}</strong>,
      },
    ]);
  }, []);

  const handleSubmit = async (_params) => {
    setLoading(true);
    setError("");
    const allParams = convertToFormData(_params, "gift_campaign", ["images"]);
    const response = await fetcherWithToken("/api/v1/user/gift_campaigns", {
      method: "POST",
      body: allParams,
    });

    if (response && response.success) {
      enqueueSnackbar("Created", {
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
      <CardHeader title="Create Gift" />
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
