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
import {
  Box,
  Checkbox,
  FormControlLabel,
  Grid,
  Tooltip,
  Typography,
} from "@mui/material";
import IconButton from "@mui/material/IconButton";
import { clone, fill, isEmpty } from "lodash";
import { useState } from "react";
import { useImmer } from "use-immer";

const defaultGiftCodeObj = {
  mobile_number: "",
  digital_codes: [],
};

const defaultTrackingData = {
  tracking_number: "",
  sales_handover: false,
};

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
  const [openGiftCodeModal, setOpenGiftCodeModal] = useState(false);
  const [openGiftCodeFormModal, setOpenGiftCodeFormModal] = useState(false);
  const [currentData, setCurrentData] = useState({});
  const [giftCodeObj, setGiftCodeObj] = useState(defaultGiftCodeObj);
  const [giftCodeForm, setGiftCodeForm] = useState([]);
  const [trackingNumber, setTrackingNumber] = useState("");
  const [trackingFormData, setTrackingFormData] = useImmer(defaultTrackingData);

  if (loading && isEmpty(data)) {
    return <LoadingScreen />;
  }

  const onTrackingFormChange = (key, value) => {
    setTrackingFormData((draft) => {
      draft[key] = value;
    });
  };

  const onGiftCodeFormChange = (index, value) => {
    const newData = clone(giftCodeForm);
    newData[index] = value;
    setGiftCodeForm(newData);
  };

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
    setTrackingFormData({
      tracking_number: row.tracking_number,
      sales_handover: row.sales_handover,
    });
    setOpenTrackingFormModal(true);
  };

  const handleCloseTrackingFormModal = () => {
    setOpenTrackingFormModal(false);
    setTrackingFormData(defaultTrackingData);
  };

  const handleOpenGiftCodeModal = (obj) => {
    setGiftCodeObj(obj);
    setOpenGiftCodeModal(true);
  };

  const handleCloseGiftCodeModal = () => {
    setOpenGiftCodeModal(false);
    setGiftCodeObj(defaultGiftCodeObj);
  };

  const handleOpenGiftCodeFormModal = (obj) => {
    const totalRow = obj.digital_gifts_per_redemption || 1;
    const newData = fill(Array(totalRow - obj.digital_codes.length), "");
    setGiftCodeForm(obj.digital_codes.concat(newData));
    setGiftCodeObj(obj);
    setOpenGiftCodeFormModal(true);
  };

  const handleCloseGiftCodeFormModal = () => {
    setOpenGiftCodeFormModal(false);
    setGiftCodeObj(defaultGiftCodeObj);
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
      gift_campaign_customer: { ...trackingFormData },
    };
    const success = await handleUpdate(currentData.id, _params);
    if (success) {
      handleCloseTrackingFormModal();
    }
  };

  const handleUpdateGiftCodes = async () => {
    const _params = {
      digital_codes: giftCodeForm,
      tracking_number: giftCodeObj.tracking_number,
      sales_handover: false,
    };
    const success = await handleUpdate(giftCodeObj.id, {
      gift_campaign_customer: _params,
    });
    if (success) {
      handleCloseGiftCodeFormModal();
    }
  };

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
      minWidth: 250,
      flex: 1,
      valueGetter: (value, row) => {
        return row.customer?.email || "-";
      },
    },
    {
      disableColumnMenu: true,
      field: "mailing_address",
      headerName: "Customer Delivery Address",
      minWidth: 300,
      flex: 1,
      valueGetter: (value, row) => {
        return row.mailing_address?.full_address || "-";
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
        if (params.row.digital_codes.length > 0) {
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
              <Typography
                variant="body"
                color="primary"
                sx={{ textDecoration: "underline", cursor: "pointer" }}
                onClick={() =>
                  handleOpenGiftCodeModal({
                    mobile_number: params.row.mobile_number,
                    digital_codes: params.row.digital_codes,
                  })
                }
              >
                View Gift Code
              </Typography>
            </Box>
          );
        } else if (params.row.fulfillment_type === "digital") {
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
              <Typography
                variant="body"
                color="primary"
                sx={{ textDecoration: "underline", cursor: "pointer" }}
                onClick={() =>
                  handleOpenGiftCodeFormModal({
                    id: params.id,
                    mobile_number: params.row.mobile_number,
                    digital_codes: params.row.digital_codes,
                    digital_gifts_per_redemption:
                      params.digital_gifts_per_redemption,
                    tracking_number: params.tracking_number,
                  })
                }
              >
                Fill Gift Code
              </Typography>
            </Box>
          );
        } else {
          return "-";
        }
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
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: "100%",
              height: "100%",
            }}
          >
            <Typography variant="body">{params.row.tracking_number}</Typography>
          </Box>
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
          title="Update Tracking Number"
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
                <Typography
                  variant="body"
                  color="primary"
                  sx={{ fontWeight: "bold" }}
                >
                  Tracking Number
                </Typography>
              </Grid>
              <Grid size={{ xs: 12, sm: 12, md: 12 }}>
                <TextField
                  value={trackingFormData.tracking_number}
                  onChange={(e) =>
                    onTrackingFormChange("tracking_number", e.target.value)
                  }
                />
              </Grid>
            </Grid>
            <Grid size={12} pt={1}>
              <FormControlLabel
                sx={{
                  m: 0,
                  alignItems: "center",
                  "& .MuiFormControlLabel-label": {
                    color: (theme) => theme.palette.primary.main,
                    fontSize: "14px",
                    fontWeight: "bold",
                    paddingLeft: "5px",
                  },
                }}
                label="Sales นำไปส่งเอง"
                control={
                  <Checkbox
                    sx={{ padding: 0 }}
                    checked={trackingFormData.sales_handover}
                    onChange={(checked) =>
                      onTrackingFormChange(
                        "sales_handover",
                        checked.target.checked,
                      )
                    }
                  />
                }
              />
            </Grid>

            <Grid size={12} container sx={{ mt: 5 }}>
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
          </Grid>
        </Modal>

        <Modal
          open={openGiftCodeModal}
          handleCloseModal={handleCloseGiftCodeModal}
          width="500px"
          title={`Gift Code for : ${giftCodeObj.mobile_number}`}
        >
          <Grid container spacing={2}>
            <Grid size={12}>
              <Typography
                variant="body1"
                color="primary"
                sx={{ fontWeight: "bold" }}
              >
                This is gift code for customer to claim
              </Typography>
            </Grid>

            {giftCodeObj.digital_codes.map((row, index) => (
              <Grid size={12} key={index} container spacing={1}>
                <Grid size={12}>
                  <Typography
                    variant="body2"
                    color="primary"
                    sx={{ fontWeight: "bold" }}
                  >
                    {`Gift code #${index + 1}`}
                  </Typography>
                </Grid>
                <Grid size={12}>
                  <Typography variant="body" color="primary">
                    {row}
                  </Typography>
                </Grid>
              </Grid>
            ))}

            <Grid size={{ xs: 12, sm: 12, md: 12 }}>
              <Button
                variant="outlined"
                color="grey"
                onClick={handleCloseGiftCodeModal}
              >
                Close
              </Button>
            </Grid>
          </Grid>
        </Modal>

        <Modal
          open={openGiftCodeFormModal}
          handleCloseModal={handleCloseGiftCodeFormModal}
          width="500px"
          title={`Gift Code for : ${giftCodeObj.mobile_number}`}
        >
          <Grid container spacing={2}>
            <Grid size={12} sx={{ display: "flex", gap: 1 }}>
              <Typography
                variant="body1"
                color="primary"
                sx={{ fontWeight: "bold" }}
              >
                All gift code must fill
              </Typography>
              <Typography
                variant="body1"
                color="error"
                sx={{ fontWeight: "bold" }}
              >
                {`* (${giftCodeObj.digital_codes.length}/${giftCodeObj.digital_gifts_per_redemption})`}
              </Typography>
            </Grid>

            {giftCodeForm.map((row, index) => (
              <Grid size={12} key={index} container spacing={1}>
                <Grid size={12}>
                  <Typography
                    variant="body2"
                    color="primary"
                    sx={{ fontWeight: "bold" }}
                  >
                    {`Gift code #${index + 1}`}
                  </Typography>
                </Grid>
                <Grid size={12}>
                  <TextField
                    value={row}
                    onChange={(e) =>
                      onGiftCodeFormChange(index, e.target.value)
                    }
                  />
                </Grid>
              </Grid>
            ))}

            <Grid size={{ xs: 12, sm: 6, md: 6 }}>
              <Button
                variant="outlined"
                color="grey"
                onClick={handleCloseGiftCodeFormModal}
              >
                Close
              </Button>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 6 }}>
              <Button
                color="primary"
                variant="contained"
                onClick={handleUpdateGiftCodes}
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
