"use client";
import { LoadingScreen } from "@/components/Global";
import CustomerListInfo from "@/components/Info/CustomerListInfo";
import DigitalCodeInfo from "@/components/Info/DigitalCodeInfo";
import DigitalMessageInfo from "@/components/Info/DigitalMessageInfo";
import GiftCampaignInfo from "@/components/Info/GiftCampaignInfo";
import PostMessageInfo from "@/components/Info/PostMessageInfo";
import { useApplicationConfig } from "@/hooks/use-application-config";
import { useAuth } from "@/hooks/use-auth";
import { useGiftCampaignCustomers } from "@/swr/use-gift-campaign-customers";
import { useGiftCampaign } from "@/swr/use-gift-campaigns";
import { useGiftCodes } from "@/swr/use-gift-codes";
import { Grid } from "@mui/material";
import { isEmpty } from "lodash";
import { useParams } from "next/navigation";
import { useSnackbar } from "notistack";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

export default function Page() {
  const { t, i18n } = useTranslation();
  const params = useParams();
  const applicationConfig = useApplicationConfig();
  const { fetcherWithToken } = useAuth();
  const { enqueueSnackbar } = useSnackbar();
  const [loading, setLoading] = useState(false);
  const [sortModel, setSortModel] = useState({});
  const [paginationModel, setPaginationModel] = useState({
    pageSize: 20,
    page: 0,
  });
  const [sortGiftCodeModel, setSortGiftCodeModel] = useState({});
  const [giftCodePaginationModel, setGiftCodePaginationModel] = useState({
    pageSize: 20,
    page: 0,
  });

  const { data, isValidating, mutate } = useGiftCampaign(
    !!params.gift_campaign_id,
    params.gift_campaign_id,
  );

  const {
    data: customers,
    isValidating: loadingCustomers,
    mutate: mutateCustomers,
    rowCount: rowCountCustomers,
  } = useGiftCampaignCustomers(
    !!params.gift_campaign_id,
    params.gift_campaign_id,
    {
      page: paginationModel.page + 1,
      per_page: paginationModel.pageSize,
      sort_field: sortModel?.field,
      sort_order: sortModel?.sort,
    },
  );

  const {
    data: giftCodes,
    isValidating: loadingGiftCodes,
    mutate: mutateGiftCodes,
    rowCount: rowCountGiftCodes,
  } = useGiftCodes(!!params.gift_campaign_id, params.gift_campaign_id, {
    page: giftCodePaginationModel.page + 1,
    per_page: giftCodePaginationModel.pageSize,
    sort_field: sortGiftCodeModel?.field,
    sort_order: sortGiftCodeModel?.sort,
  });

  useEffect(() => {
    if (!isValidating && !isEmpty(data)) {
      applicationConfig.setBreadcrumbs([
        {
          name: t("breadcrumb.gift_management"),
          to: "/gift_campaigns",
        },
        {
          name: <strong>{data.name}</strong>,
        },
      ]);
    }
  }, [isValidating, data, i18n.language]);

  if (isEmpty(data) || (isValidating && isEmpty(data))) {
    return <LoadingScreen />;
  }

  const _sm = data?.digital_stock_mode === "code_pool" ? 4 : 6;
  const _md = data?.digital_stock_mode === "code_pool" ? 4 : 6;

  const publish = async () => {
    setLoading(true);
    const response = await fetcherWithToken(
      `/api/v1/user/gift_campaigns/${params.gift_campaign_id}/publish`,
      {
        method: "POST",
      },
    );

    if (response && response.success) {
      enqueueSnackbar(t("notice.published"), {
        variant: "success",
      });
      setLoading(false);
      mutate();
    } else {
      enqueueSnackbar(response.error, {
        variant: "warning",
      });
      setLoading(false);
    }
  };

  const revoke = async () => {
    setLoading(true);
    const response = await fetcherWithToken(
      `/api/v1/user/gift_campaigns/${params.gift_campaign_id}/revoke`,
      {
        method: "POST",
      },
    );

    if (response && response.success) {
      enqueueSnackbar(t("notice.cancelled"), {
        variant: "success",
      });
      setLoading(false);
      mutate();
    } else {
      enqueueSnackbar(response.error, {
        variant: "warning",
      });
      setLoading(false);
    }
  };

  const destroy = async () => {
    setLoading(true);
    const response = await fetcherWithToken(
      `/api/v1/user/gift_campaigns/${params.gift_campaign_id}`,
      {
        method: "DELETE",
      },
    );

    if (response && response.success) {
      enqueueSnackbar(t("notice.cancelled"), {
        variant: "success",
      });
      setLoading(false);
      mutate();
    } else {
      enqueueSnackbar(response.error, {
        variant: "warning",
      });
      setLoading(false);
    }
  };

  const deliver = async (id) => {
    setLoading(true);
    const response = await fetcherWithToken(
      `/api/v1/user/gift_campaign_customers/${id}/deliver`,
      {
        method: "POST",
      },
    );

    if (response && response.success) {
      enqueueSnackbar(t("notice.delivered"), {
        variant: "success",
      });
      setLoading(false);
      mutateCustomers();
      return true;
    } else {
      enqueueSnackbar(response.error, {
        variant: "warning",
      });
      setLoading(false);
      return false;
    }
  };

  const resendDelivery = async (id) => {
    setLoading(true);
    const response = await fetcherWithToken(
      `/api/v1/user/gift_campaign_customers/${id}/resend_delivery`,
      {
        method: "POST",
      },
    );

    if (response && response.success) {
      enqueueSnackbar(t("notice.delivered"), {
        variant: "success",
      });
      setLoading(false);
      mutateCustomers();
      return true;
    } else {
      enqueueSnackbar(response.error, {
        variant: "warning",
      });
      setLoading(false);
      return false;
    }
  };

  const submitMessage = async (_params) => {
    setLoading(true);
    const allParams = JSON.stringify(_params);
    const response = await fetcherWithToken(
      `/api/v1/user/gift_campaigns/${params.gift_campaign_id}`,
      {
        method: "PATCH",
        body: allParams,
      },
    );

    if (response && response.success) {
      enqueueSnackbar(t("notice.updated"), {
        variant: "success",
      });
      setLoading(false);
      mutate();
      return true;
    } else {
      enqueueSnackbar(response.error, {
        variant: "warning",
      });
      setLoading(false);
      return false;
    }
  };

  const submitCustomer = async (_params) => {
    setLoading(true);
    const allParams = JSON.stringify(_params);
    const response = await fetcherWithToken(
      `/api/v1/user/gift_campaigns/${params.gift_campaign_id}/gift_campaign_customers`,
      {
        method: "POST",
        body: allParams,
      },
    );

    if (response && response.success) {
      enqueueSnackbar(t("notice.added"), {
        variant: "success",
      });
      setLoading(false);
      mutateCustomers();
      return true;
    } else {
      enqueueSnackbar(response.error, {
        variant: "warning",
      });
      setLoading(false);
      return false;
    }
  };

  const bulkCreateCustomer = async (_params) => {
    setLoading(true);
    const allParams = JSON.stringify({ mobile_numbers: _params });
    const response = await fetcherWithToken(
      `/api/v1/user/gift_campaigns/${params.gift_campaign_id}/gift_campaign_customers/bulk_create`,
      {
        method: "POST",
        body: allParams,
      },
    );

    if (response && response.success) {
      enqueueSnackbar(t("notice.created"), {
        variant: "success",
      });
      setLoading(false);
      mutateCustomers();
      return true;
    } else {
      enqueueSnackbar(response.error, {
        variant: "warning",
      });
      setLoading(false);
      return false;
    }
  };

  const updateGiftCampaignCustomer = async (id, _params) => {
    setLoading(true);
    const allParams = JSON.stringify({ ..._params });
    const response = await fetcherWithToken(
      `/api/v1/user/gift_campaign_customers/${id}`,
      {
        method: "PATCH",
        body: allParams,
      },
    );

    if (response && response.success) {
      enqueueSnackbar(t("notice.added"), {
        variant: "success",
      });
      setLoading(false);
      mutateCustomers();
      return true;
    } else {
      enqueueSnackbar(response.error, {
        variant: "warning",
      });
      setLoading(false);
      return false;
    }
  };

  const bulkCreateGiftCodes = async (_params) => {
    setLoading(true);
    const allParams = JSON.stringify({ codes: _params });
    const response = await fetcherWithToken(
      `/api/v1/user/gift_campaigns/${params.gift_campaign_id}/gift_codes/bulk_create`,
      {
        method: "POST",
        body: allParams,
      },
    );

    if (response && response.success) {
      enqueueSnackbar(t("notice.created"), {
        variant: "success",
      });
      setLoading(false);
      mutateGiftCodes();
      return true;
    } else {
      enqueueSnackbar(response.error, {
        variant: "warning",
      });
      setLoading(false);
    }
  };

  const removeGiftCode = async (id) => {
    setLoading(true);
    const response = await fetcherWithToken(
      `/api/v1/user/gift_campaigns/${params.gift_campaign_id}/gift_codes/${id}`,
      {
        method: "DELETE",
      },
    );

    if (response && response.success) {
      enqueueSnackbar(t("notice.removed"), {
        variant: "success",
      });
      setLoading(false);
      mutateGiftCodes();
      return true;
    } else {
      enqueueSnackbar(response.error, {
        variant: "warning",
      });
      setLoading(false);
    }
  };

  return (
    <Grid
      container
      spacing={1}
      direction="row"
      sx={{
        justifyContent: "center",
        alignItems: "baseline",
        alignItems: "stretch",
      }}
    >
      <Grid size={{ xs: 12, sm: _sm, md: _md }}>
        <GiftCampaignInfo
          id={params.gift_campaign_id}
          name={data.name}
          status={data.status}
          imageUrl={data.images[0]?.url}
          digitalStockLimit={data.stock?.digital?.limit || 0}
          digitalStockRedeemed={data.stock?.digital?.redeemed || 0}
          physicalStockLimit={data.stock?.physical?.limit || 0}
          physicalStockRedeemed={data.stock?.physical?.redeemed || 0}
          detail={data.description}
          giftPeriod={data.giftPeriod()}
          createdAt={data.created_at}
          createdBy={data.created_by}
          publish={publish}
          revoke={revoke}
          destroy={destroy}
          loading={loading}
          canEdit={data.canEdit()}
          canPublish={data.canPublish()}
          canRevoke={data.canRevoke()}
          canDestroy={data.canDestroy()}
        />
      </Grid>

      <Grid size={{ xs: 12, sm: _sm, md: _md }} container spacing={2}>
        <Grid size={12}>
          <DigitalMessageInfo
            canEdit={data.canEdit()}
            subject={data.message_templates?.digital_delivery?.email_subject}
            body={data.message_templates?.digital_delivery?.email_body}
            deliveryLineText={
              data.message_templates?.digital_delivery?.line_text
            }
            redeemLineText={data.message_templates?.digital_redeem?.line_text}
            submitMessage={submitMessage}
            messageTemplate={data.message_templates}
            loading={loading}
          />
        </Grid>

        <Grid size={12}>
          <PostMessageInfo
            canEdit={data.canEdit()}
            subject={data.message_templates?.physical_delivery?.email_subject}
            body={data.message_templates?.physical_delivery?.email_body}
            deliveryLineText={
              data.message_templates?.physical_delivery?.line_text
            }
            redeemLineText={data.message_templates?.physical_redeem?.line_text}
            submitMessage={submitMessage}
            messageTemplate={data.message_templates}
            loading={loading}
          />
        </Grid>
      </Grid>

      {data.digital_stock_mode === "code_pool" && (
        <Grid size={{ xs: 12, sm: 4, md: 4 }}>
          <DigitalCodeInfo
            data={giftCodes}
            loading={loadingGiftCodes}
            rowCount={rowCountGiftCodes}
            setSortModel={setSortGiftCodeModel}
            paginationModel={giftCodePaginationModel}
            setPaginationModel={setGiftCodePaginationModel}
            bulkCreate={bulkCreateGiftCodes}
            removeData={removeGiftCode}
          />
        </Grid>
      )}

      <Grid size={{ xs: 12, sm: 12, md: 12 }}>
        <CustomerListInfo
          data={customers}
          loading={loadingCustomers}
          rowCount={rowCountCustomers}
          setSortModel={setSortModel}
          paginationModel={paginationModel}
          setPaginationModel={setPaginationModel}
          deliver={deliver}
          resendDelivery={resendDelivery}
          digitalGiftPerRedemption={data.digital_gifts_per_redemption}
          messageTemplate={data.message_templates}
          updateGiftCampaignCustomer={updateGiftCampaignCustomer}
          bulkCreateCustomer={bulkCreateCustomer}
          submitCustomer={submitCustomer}
          loadingButton={loading}
        />
      </Grid>
    </Grid>
  );
}
