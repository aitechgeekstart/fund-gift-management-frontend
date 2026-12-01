import {
  Button,
  DataGrid,
  FormLabel,
  LoadingScreen,
  Modal,
  StatusLabel,
  TextField,
} from "@/components/Global";
import dayjs from "@/helpers/dayjs";
import { useAuth } from "@/hooks/use-auth";
import SendIcon from "@mui/icons-material/Send";
import { Box, Grid, Tooltip, Typography } from "@mui/material";
import IconButton from "@mui/material/IconButton";
import { isEmpty } from "lodash";
import { useState } from "react";

export default function GiftCampaignCustomerTable(props) {
  const {
    data,
    loading,
    rowCount,
    paginationModel,
    setPaginationModel,
    setSortModel,
    deliver,
    handleUpdate,
    resendDelivery,
    messageTemplate,
  } = props;
  const { can } = useAuth();
  const [openModal, setOpenModal] = useState(false);
  const [openTrackingFormModal, setOpenTrackingFormModal] = useState(false);
  const [currentData, setCurrentData] = useState({});
  const [trackingNumber, setTrackingNumber] = useState("");

  const handleOpenDeliverForm = (row) => {
    setCurrentData(row);
    setOpenModal(true);
  };

  const handleCloseDeliverForm = () => {
    setOpenModal(false);
    setCurrentData({});
  };

  const handleOpenTrackingFormModal = (row) => {
    setCurrentData(row);
    setTrackingNumber(row.tracking_number);
    setOpenTrackingFormModal(true);
  };

  const handleCloseTrackingFormModal = () => {
    setOpenTrackingFormModal(false);
    setTrackingNumber("");
  };

  const handleDeliver = async () => {
    const success = await deliver(currentData.id);
    if (success) {
      handleCloseDeliverForm();
    }
  };

  const handleResendDelivery = async () => {
    const success = await resendDelivery(currentData.id);
    if (success) {
      handleCloseDeliverForm();
    }
  };

  const handleUpdateTracking = async () => {
    const _params = {
      gift_campaign_customer: { tracking_number: trackingNumber },
    };
    const success = await handleUpdate(currentData.id, _params);
    if (success) {
      handleCloseTrackingFormModal();
    }
  };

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
              <IconButton
                aria-label="deliver"
                size="small"
                onClick={() => handleOpenDeliverForm(params.row)}
              >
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
        return row.customer?.mobile_number || "-";
      },
    },
    {
      disableColumnMenu: true,
      field: "full_name",
      headerName: "Customer Name",
      flex: 1,
      minWidth: 160,
      valueGetter: (value, row) => {
        return row.customer?.full_name || "-";
      },
    },
    {
      disableColumnMenu: true,
      field: "email",
      headerName: "Customer Email",
      minWidth: 200,
      flex: 1,
      valueGetter: (value, row) => {
        return row.customer?.email || "-";
      },
    },
    {
      disableColumnMenu: true,
      field: "shipping_address",
      headerName: "Customer Delivery Address",
      minWidth: 200,
      flex: 1,
      valueGetter: (value, row) => {
        return row.shipping_address?.full_address || "-";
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
          : "-";
      },
    },
    {
      disableColumnMenu: true,
      field: "fulfillment_type",
      headerName: "Claim Type",
      minWidth: 180,
      valueGetter: (value, row) => {
        return row.fulfillment_type || "-";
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
          "-"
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
        if (params.row.status !== "redeemed") return "-";
        return !!params.row.tracking_number ? (
          <Typography>{params.row.tracking_number}</Typography>
        ) : (
          <Button onClick={() => handleOpenTrackingFormModal(params.row)}>
            Fill Tracking Number
          </Button>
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
        {openModal && (
          <Modal
            open={openModal}
            handleCloseModal={handleCloseDeliverForm}
            width="500px"
            title={`Preview Message : ${currentData.fulfillment_type === "physical" ? "Post" : "Digital"}`}
          >
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 12, md: 12 }} container>
                <Grid size={{ xs: 12, sm: 12, md: 12 }}>
                  <Typography variant="body" color="primary">
                    Customer :{" "}
                    <strong>{`${currentData.customer?.full_name} (${currentData.customer?.mobile_number})`}</strong>
                  </Typography>
                </Grid>
              </Grid>
              <Grid size={{ xs: 12, sm: 12, md: 12 }} container>
                <Grid size={{ xs: 12, sm: 12, md: 12 }}>
                  <FormLabel>Preview Message</FormLabel>
                </Grid>
                <Grid
                  size={{ xs: 12, sm: 12, md: 12 }}
                  sx={{
                    border: "1px solid #d6d6d6",
                    borderRadius: "5px",
                    padding: "10px",
                  }}
                >
                  <Typography variant="body" color="primary">
                    {
                      messageTemplate[
                        `${currentData.fulfillment_type}_delivery`
                      ].line_text
                    }
                  </Typography>
                </Grid>
              </Grid>

              <Grid size={{ xs: 12, sm: 6, md: 6 }}>
                <Button
                  variant="outlined"
                  color="primary"
                  onClick={handleCloseDeliverForm}
                >
                  Cancel
                </Button>
              </Grid>
              {currentData.delivery_send_count < 1 ? (
                <Grid size={{ xs: 12, sm: 6, md: 6 }}>
                  <Button
                    color="primary"
                    variant="contained"
                    loading={loading}
                    onClick={handleDeliver}
                  >
                    Send Message to Customer LINE
                  </Button>
                </Grid>
              ) : (
                <Grid size={{ xs: 12, sm: 6, md: 6 }}>
                  <Button
                    color="primary"
                    variant="contained"
                    loading={loading}
                    onClick={handleResendDelivery}
                  >
                    Send Message to Customer LINE
                  </Button>
                </Grid>
              )}
            </Grid>
          </Modal>
        )}

        <Modal
          open={openTrackingFormModal}
          handleCloseModal={handleCloseTrackingFormModal}
          width="500px"
          title="Fill Tracking Number"
        >
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 12, md: 12 }} container>
              <Grid size={{ xs: 12, sm: 12, md: 12 }}>
                <FormLabel required>Tracking Number</FormLabel>
              </Grid>
              <Grid size={{ xs: 12, sm: 12, md: 12 }}>
                <TextField
                  value={trackingNumber}
                  onChange={(e) => setTrackingNumber(e.target.value)}
                />
              </Grid>
            </Grid>

            <Grid size={{ xs: 12, sm: 6, md: 6 }}>
              <Button
                variant="outlined"
                color="grey"
                onClick={handleCloseTrackingFormModal}
              >
                Cancel
              </Button>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 6 }}>
              <Button
                color="primary"
                variant="contained"
                loading={loading}
                onClick={handleUpdateTracking}
              >
                Save
              </Button>
            </Grid>
          </Grid>
        </Modal>
      </Box>
    </>
  );
}
