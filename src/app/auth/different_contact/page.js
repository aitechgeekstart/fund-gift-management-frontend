"use client";
import { Button, CardHeader, Search } from "@/components/Global";
import DifferentContactTable from "@/components/Tables/DifferentContactTable";
import dayjs from "@/helpers/dayjs";
import { useApplicationConfig } from "@/hooks/use-application-config";
import { useAddresses } from "@/swr/use-addresses";
import { useDifferentContact } from "@/swr/use-gift-campaign-customers";
import { Card, CardContent, Grid } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import useMediaQuery from "@mui/material/useMediaQuery";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useImmer } from "use-immer";

const defaultFilters = {
  q: "",
  status: "",
  starts_at: "",
  ends_at: "",
};

export default function Page() {
  const { t } = useTranslation();
  const applicationConfig = useApplicationConfig();
  const theme = useTheme();
  const matches = useMediaQuery(theme.breakpoints.down("sm"));
  const [filters, setFilters] = useImmer(defaultFilters);
  const [currentTab, setCurrentTab] = useState("ongoing");
  const [loading, setLoading] = useState(false);
  const [sortModel, setSortModel] = useState({});
  const [paginationModel, setPaginationModel] = useState({
    pageSize: 20,
    page: 0,
  });

  const { data, isValidating, rowCount, mutate } = useDifferentContact(true, {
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

  const { data: addresses, isValidating: loadingAddresses } =
    useAddresses(true);
  const provinceOptions = Object.values(addresses).map((x) => {
    return { id: x.th, label: x.th, value: x };
  });

  useEffect(() => {
    applicationConfig.setBreadcrumbs([]);
  }, []);

  const onFiltersChange = (key, value) => {
    setFilters((draft) => {
      draft[key] = value;
    });
  };

  const confirmDifferentContact = async (id, _params) => {
    setLoading(true);
    const response = await fetcherWithToken(
      `/api/v1/user/gift_campaign_customers/${id}/confirm_different_contact`,
      {
        method: "POST",
        body: _params,
      },
    );

    if (response && response.success) {
      enqueueSnackbar(t("notice.confirmed"), {
        variant: "success",
      });
      routerBack();
    } else {
      enqueueSnackbar(response.error, {
        variant: "warning",
      });
      setLoading(false);
    }
  };

  return (
    <Card variant="outlined">
      <CardHeader title={t("header.different_contact")} actionWidth="50%" />
      <CardContent>
        <Grid container spacing={1}>
          <Grid size={12} sx={{ display: "flex", gap: 1 }}>
            <Button
              variant={currentTab === "pending" ? "contained" : "outlined"}
              sx={{ width: "180px", py: "10px" }}
              onClick={() => setCurrentTab("pending")}
            >
              {t("button.pending")}
            </Button>
            <Button
              variant={currentTab === "completed" ? "contained" : "outlined"}
              sx={{ width: "180px", py: "10px" }}
              onClick={() => setCurrentTab("completed")}
            >
              {t("button.completed")}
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
        </Grid>
        <DifferentContactTable
          data={data}
          loading={isValidating}
          mutate={mutate}
          rowCount={rowCount}
          setSortModel={setSortModel}
          paginationModel={paginationModel}
          setPaginationModel={setPaginationModel}
          submit={confirmDifferentContact}
          loadingButton={loading}
          loadingAddresses={loadingAddresses}
          provinceOptions={provinceOptions}
        />
      </CardContent>
    </Card>
  );
}
