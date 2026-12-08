import { DataGrid, LoadingScreen, StatusLabel } from "@/components/Global";
import dayjs from "@/helpers/dayjs";
import { useAuth } from "@/hooks/use-auth";
import FeedIcon from "@mui/icons-material/Feed";
import { Box, Tooltip } from "@mui/material";
import IconButton from "@mui/material/IconButton";
import { isEmpty } from "lodash";
import { useTranslation } from "react-i18next";

export default function GiftCampaignTable(props) {
  const { t } = useTranslation();
  const {
    data,
    loading,
    rowCount,
    paginationModel,
    setPaginationModel,
    setSortModel,
  } = props;
  const { can } = useAuth();

  if (loading && isEmpty(data)) {
    return <LoadingScreen />;
  }

  const columns = [
    {
      disableColumnMenu: true,
      sortable: false,
      field: "action",
      headerName: "",
      width: 80,
      renderCell: (params) => {
        return (
          can(["api/v1/user/gift_campaigns#show"]) && (
            <Tooltip title={t("table.info")} placement="top">
              <IconButton
                aria-label={t("table.info")}
                size="small"
                onClick={() => {
                  window.location = `/auth/gift_campaigns/${params.row.id}`;
                }}
              >
                <FeedIcon fontSize="small" color="info" />
              </IconButton>
            </Tooltip>
          )
        );
      },
    },
    {
      disableColumnMenu: true,
      field: "created_at",
      headerName: t("table.created_date"),
      minWidth: 150,
      valueGetter: (value, row) => {
        return dayjs(row.created_at).format("DD MMM YYYY HH:mm");
      },
    },
    {
      disableColumnMenu: true,
      field: "name",
      headerName: t("table.name"),
      flex: 1,
      minWidth: 160,
      valueGetter: (value, row) => {
        return row.name || "-";
      },
    },
    {
      disableColumnMenu: true,
      field: "eligible",
      headerName: t("table.number_of_customer"),
      minWidth: 160,
      valueGetter: (value, row) => {
        return row.customerCount();
      },
    },
    {
      disableColumnMenu: true,
      field: "redeemed",
      headerName: t("table.claimed"),
      minWidth: 80,
      valueGetter: (value, row) => {
        return row.claimed();
      },
    },
    {
      disableColumnMenu: true,
      field: "delivered",
      headerName: t("table.unclaimed"),
      minWidth: 80,
      valueGetter: (value, row) => {
        return row.unclaimed();
      },
    },
    {
      disableColumnMenu: true,
      field: "created_by_user",
      headerName: t("table.created_by"),
      minWidth: 200,
      flex: 1,
      valueGetter: (value, row) => {
        return row.created_by_user?.full_name || row.created_by_user?.email;
      },
    },
    {
      disableColumnMenu: true,
      field: "gift_period",
      headerName: t("table.gift_period"),
      minWidth: 220,
      valueGetter: (value, row) => {
        return t("info.period_to", {
          from: dayjs(row.gift_valid_from).format("DD MMM YYYY"),
          to: dayjs(row.gift_valid_until).format("DD MMM YYYY"),
        });
      },
    },
    {
      disableColumnMenu: true,
      field: "status",
      headerName: t("table.status"),
      align: "center",
      headerAlign: "center",
      width: 130,
      renderCell: (params) => {
        return (
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: "100%",
              height: "100%",
            }}
          >
            <StatusLabel label={params.row.status} />
          </Box>
        );
      },
    },
  ];

  return (
    <>
      <Box>
        <DataGrid
          columns={columns}
          loading={loading}
          paginationModel={paginationModel}
          onPaginationModelChange={setPaginationModel}
          rowCount={rowCount}
          rows={data}
          setSortModel={setSortModel}
        />
      </Box>
    </>
  );
}
