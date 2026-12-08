"use client";
import { Button, CardHeader, StatusLabel } from "@/components/Global";
import dayjs from "@/helpers/dayjs";
import { useAuth } from "@/hooks/use-auth";
import { Box, Card, CardContent, Grid, Stack, Typography } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import useMediaQuery from "@mui/material/useMediaQuery";
import Image from "next/image";
import { useTranslation } from "react-i18next";

export default function GiftCampaignInfo(props) {
  const { t } = useTranslation();
  const {
    id,
    name,
    status,
    imageUrl,
    digitalStockLimit,
    digitalStockRedeemed,
    physicalStockLimit,
    physicalStockRedeemed,
    detail,
    giftPeriod,
    createdAt,
    createdBy,
    publish,
    loading,
    canEdit,
    canPublish,
    canRevoke,
    canDestroy,
    revoke,
    destroy,
  } = props;
  const theme = useTheme();
  const matches = useMediaQuery(theme.breakpoints.down("sm"));
  const { can } = useAuth();

  const renderGiftCampaignAction = () => {
    return (
      <Stack direction="row" spacing={2} sx={{ justifySelf: "end" }}>
        <Button
          canShow={canEdit}
          variant="contained"
          color="secondary"
          sx={{ width: "80px" }}
          onClick={() => {
            window.location = `/auth/gift_campaigns/${id}/edit`;
          }}
        >
          {t("button.edit")}
        </Button>
      </Stack>
    );
  };

  return (
    <Card variant="outlined">
      <CardHeader
        action={!matches && renderGiftCampaignAction()}
        title={t("header.gift_management")}
        actionWidth="50%"
      />
      <CardContent>
        {matches && renderGiftCampaignAction()}
        <Grid container spacing={2}>
          <Grid container spacing={2} size={12}>
            <Grid size={8}>
              <Typography
                variant="h6"
                color="primary"
                sx={{ fontWeight: "bold" }}
              >
                {name}
              </Typography>
            </Grid>
            <Grid size={4}>
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "end",
                  width: "100%",
                  height: "100%",
                }}
              >
                <StatusLabel label={status} />
              </Box>
            </Grid>
          </Grid>

          <Grid container spacing={2} size={12}>
            <Grid
              size={{ xs: 12, sm: 6 }}
              sx={{
                width: "100%",
                height: "auto !important",
                backgroundColor: "#d8d8d8",
                borderRadius: "5px",
                alignContent: "center",
              }}
            >
              <Image
                src={imageUrl || "/images/image.png"}
                alt="Banner"
                width={100}
                height={100}
                priority
                style={{
                  width: "100%",
                  height: "auto",
                  objectFit: "contain",
                }}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }} container spacing={2}>
              <Stack
                direction="column"
                sx={{
                  backgroundColor: "#d2cbbe",
                  color: (theme) => theme.palette.primary.main,
                  borderRadius: "5px",
                  padding: "10px",
                  width: "100%",
                  display: "flex",
                  justifyContent: "space-between",
                }}
              >
                <Typography
                  variant="body"
                  color="primary"
                  sx={{ fontWeight: "bold" }}
                >
                  {t("info.claimable_digital")}{" "}
                </Typography>

                <Typography
                  variant="h5"
                  color="primary"
                  sx={{ fontWeight: "bold", textAlign: "right" }}
                >
                  {`${digitalStockRedeemed || 0}/${digitalStockLimit || 0}`}
                </Typography>
              </Stack>

              <Stack
                direction="column"
                sx={{
                  backgroundColor: "#e6dac4",
                  color: (theme) => theme.palette.primary.main,
                  borderRadius: "5px",
                  padding: "10px",
                  width: "100%",
                  display: "flex",
                  justifyContent: "space-between",
                }}
              >
                <Typography
                  variant="body"
                  color="primary"
                  sx={{ fontWeight: "bold" }}
                >
                  {t("info.claimable_post")}{" "}
                </Typography>

                <Typography
                  variant="h5"
                  color="primary"
                  sx={{ fontWeight: "bold", textAlign: "right" }}
                >
                  {`${physicalStockRedeemed || 0}/${physicalStockLimit || 0}`}
                </Typography>
              </Stack>
            </Grid>
          </Grid>

          <Grid container spacing={1} size={12}>
            <Grid size={12}>
              <Typography
                variant="body"
                color="primary"
                sx={{ fontWeight: "bold" }}
              >
                {t("info.gift_detail")}
              </Typography>
            </Grid>
            <Grid size={12} sx={{ whiteSpace: "pre" }}>
              {detail}
            </Grid>
          </Grid>

          <Grid container spacing={2} size={12}>
            <Grid size={5}>
              <Box>
                <Typography
                  variant="body"
                  color="primary"
                  sx={{ fontWeight: "bold" }}
                >
                  {t("info.gift_period")}
                </Typography>
              </Box>
              <Box>
                <Typography variant="body" color="primary">
                  {giftPeriod}
                </Typography>
              </Box>
            </Grid>
            <Grid size={4}>
              <Box>
                <Typography
                  variant="body"
                  color="primary"
                  sx={{ fontWeight: "bold" }}
                >
                  {t("info.created_date")}
                </Typography>
              </Box>
              <Box>
                <Typography variant="body" color="primary">
                  {dayjs(createdAt).format("DD MMM YYYY HH:mm")}
                </Typography>
              </Box>
            </Grid>
            <Grid size={3}>
              <Box>
                <Typography
                  variant="body"
                  color="primary"
                  sx={{ fontWeight: "bold" }}
                >
                  {t("info.created_by")}
                </Typography>
              </Box>
              <Box>
                <Typography variant="body" color="primary">
                  {createdBy}
                </Typography>
              </Box>
            </Grid>
          </Grid>
        </Grid>

        <Stack direction="column" spacing={2} sx={{ mt: 2 }}>
          <Button
            canShow={canPublish}
            variant="contained"
            color="secondary"
            loading={loading}
            onClick={publish}
          >
            {t("button.publish")}
          </Button>
          <Button
            canShow={canDestroy}
            onClick={destroy}
            variant="outlined"
            color="error"
          >
            {t("button.cancel_gift")}
          </Button>
          <Button
            canShow={canRevoke}
            onClick={revoke}
            variant="outlined"
            color="error"
          >
            {t("button.cancel_gift")}
          </Button>
        </Stack>
      </CardContent>
    </Card>
  );
}
