import {
  Button,
  DataGrid,
  LoadingScreen,
  StatusLabel,
} from "@/components/Global";
import dayjs from "@/helpers/dayjs";
import { useAuth } from "@/hooks/use-auth";
import SendIcon from "@mui/icons-material/Send";
import { Box, Grid, Tooltip, Typography } from "@mui/material";
import IconButton from "@mui/material/IconButton";
import { isEmpty } from "lodash";

export default function GiftCampaignCustomerTable(props) {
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
  } else if (isEmpty(data)) {
    return (
      <Grid
        container
        direction="row"
        sx={{ mt: 2, justifyContent: "center", alignItems: "center" }}
      >
        <Grid size={12}>No Data</Grid>
      </Grid>
    );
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
          can(["api/v1/user/gift_campaign_customers#deliver"]) && (
            <Tooltip title="Info" placement="top">
              <IconButton aria-label="deliver" size="small">
                <SendIcon fontSize="small" color="info" />
              </IconButton>
            </Tooltip>
          )
        );
      },
    },
    {
      disableColumnMenu: true,
      field: "mobile_number",
      headerName: "Customer Phone",
      minWidth: 150,
      valueGetter: (value, row) => {
        return row.customer.mobile_number;
      },
    },
    {
      disableColumnMenu: true,
      field: "full_name",
      headerName: "Customer Name",
      flex: 1,
      minWidth: 160,
      valueGetter: (value, row) => {
        return row.customer.full_name || "-";
      },
    },
    {
      disableColumnMenu: true,
      field: "email",
      headerName: "Customer Email",
      minWidth: 200,
      flex: 1,
      valueGetter: (value, row) => {
        return row.customer.email || "";
      },
    },
    {
      disableColumnMenu: true,
      field: "shipping_address",
      headerName: "Customer Delivery Address",
      minWidth: 200,
      flex: 1,
      valueGetter: (value, row) => {
        return row.shipping_address?.full_address || "";
      },
    },
    {
      disableColumnMenu: true,
      field: "redeemed_at",
      headerName: "Claim At",
      minWidth: 120,
      valueGetter: (value, row) => {
        return !!row.redeemed_at
          ? dayjs(row.redeemed_at).format("DD MMM YYYY")
          : "";
      },
    },
    {
      disableColumnMenu: true,
      field: "fulfillment_type",
      headerName: "Claim Type",
      minWidth: 180,
      valueGetter: (value, row) => {
        return row.fulfillment_type || "";
      },
    },
    {
      disableColumnMenu: true,
      field: "gift_code",
      headerName: "Gift Code",
      align: "center",
      headerAlign: "center",
      width: 130,
      renderCell: (params) => {
        return params.row.digital_codes.length > 0 ? (
          <Typography>View Gift Code</Typography>
        ) : (
          ""
        );
      },
    },
    {
      disableColumnMenu: true,
      field: "tracking_number",
      headerName: "Tracking Number",
      align: "center",
      headerAlign: "center",
      width: 180,
      renderCell: (params) => {
        return !!params.row.tracking_number ? (
          <Typography>{params.row.tracking_number}</Typography>
        ) : (
          <Button>Fill Tracking Number</Button>
        );
      },
    },
    {
      disableColumnMenu: true,
      field: "status",
      headerName: "Status",
      align: "center",
      headerAlign: "center",
      width: 130,
      renderCell: (params) => {
        return <StatusLabel label={params.row.status} />;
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
