"use client";
import { Button, CardHeader, DatePicker, Search } from "@/components/Global";
import GiftCampaignTable from "@/components/Tables/GiftCampaignTable";
import dayjs from "@/helpers/dayjs";
import { useApplicationConfig } from "@/hooks/use-application-config";
import { useAuth } from "@/hooks/use-auth";
import { useGiftCampaigns } from "@/swr/use-gift-campaigns";
import { Card, CardContent, Grid } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import useMediaQuery from "@mui/material/useMediaQuery";
import { useEffect, useState } from "react";
import { useImmer } from "use-immer";
import { useTranslation } from "react-i18next";

const defaultFilters = {
  q: "",
  status: "",
  starts_at: "",
  ends_at: "",
};

export default function Page() {
  const { t } = useTranslation();
  const { can } = useAuth();
  const applicationConfig = useApplicationConfig();
  const theme = useTheme();
  const matches = useMediaQuery(theme.breakpoints.down("sm"));
  const [filters, setFilters] = useImmer(defaultFilters);
  const [currentTab, setCurrentTab] = useState("ongoing");
  const [sortModel, setSortModel] = useState({});
  const [paginationModel, setPaginationModel] = useState({
    pageSize: 20,
    page: 0,
  });

  const { data, isValidating, rowCount, mutate } = useGiftCampaigns(true, {
    page: paginationModel.page + 1,
    per_page: paginationModel.pageSize,
    q: filters.q,
    sort_field: sortModel?.field,
    sort_order: sortModel?.sort,
    ...(!!filters.starts_at &&
      !!filters.ends_at && {
        starts_at: dayjs(filters.starts_at).format("YYYY-MM-DD"),
        ends_at: dayjs(filters.ends_at).format("YYYY-MM-DD"),
      }),
    ...(currentTab === "ongoing" && {
      ongoing: true,
    }),
    ...(currentTab === "ended" && {
      ended: true,
    }),
  });

  useEffect(() => {
    applicationConfig.setBreadcrumbs([]);
  }, []);

  const onFiltersChange = (key, value) => {
    setFilters((draft) => {
      draft[key] = value;
    });
  };

  const renderAction = () => {
    return (
      <Grid container spacing={1} sx={{ justifyContent: "end " }}>
        {can(["api/v1/user/gift_campaigns#create"]) && (
          <Grid size={{ xs: 12, sm: 5, md: 3.5 }}>
            <Button
              variant="contained"
              color="secondary"
              onClick={() => {
                window.location = "/auth/gift_campaigns/new";
              }}
            >
              {t("button.new_gift")}
            </Button>
          </Grid>
        )}
      </Grid>
    );
  };

  return (
    <Card variant="outlined">
      <CardHeader
        action={!matches && renderAction()}
        title={t("header.gift_management")}
        actionWidth="50%"
      />
      <CardContent>
        {matches && renderAction()}
        <Grid container spacing={1}>
          <Grid size={12} sx={{ display: "flex", gap: 1 }}>
            <Button
              variant={currentTab === "ongoing" ? "contained" : "outlined"}
              sx={{ width: "180px", py: "10px" }}
              onClick={() => setCurrentTab("ongoing")}
            >
              {t("button.ongoing")}
            </Button>
            <Button
              variant={currentTab === "ended" ? "contained" : "outlined"}
              sx={{ width: "180px", py: "10px" }}
              onClick={() => setCurrentTab("ended")}
            >
              {t("button.ended")}
            </Button>
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 6 }}>
            <Search
              initialData={filters.q}
              setSearchTerm={(value) => onFiltersChange("q", value)}
              setPaginationModel={setPaginationModel}
              pageSize={paginationModel.pageSize}
              xs={12}
              sm={12}
              md={12}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 3, md: 3 }}>
            <DatePicker
              type="date"
              isClearable
              value={filters.starts_at}
              placeholder={t("form.period_start_date")}
              onRemove={() => onFiltersChange("starts_at", "")}
              onChange={(e) => onFiltersChange("starts_at", e)}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 3, md: 3 }}>
            <DatePicker
              type="date"
              isClearable
              value={filters.ends_at}
              placeholder={t("form.period_end_date")}
              onRemove={() => onFiltersChange("ends_at", "")}
              onChange={(e) => onFiltersChange("ends_at", e)}
            />
          </Grid>
        </Grid>
        <GiftCampaignTable
          data={data}
          loading={isValidating}
          mutate={mutate}
          rowCount={rowCount}
          setSortModel={setSortModel}
          paginationModel={paginationModel}
          setPaginationModel={setPaginationModel}
        />
      </CardContent>
    </Card>
  );
}
