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
import { clone, compact, fill, isEmpty } from "lodash";
import { useState } from "react";
import { useTranslation } from "react-i18next";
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
  const { t } = useTranslation();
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
    digitalGiftPerRedemption,
  } = props;
  const { can } = useAuth();
  const [openModal, setOpenModal] = useState(false);
  const [openTrackingFormModal, setOpenTrackingFormModal] = useState(false);
  const [openGiftCodeModal, setOpenGiftCodeModal] = useState(false);
  const [openGiftCodeFormModal, setOpenGiftCodeFormModal] = useState(false);
  const [currentData, setCurrentData] = useState({});
  const [giftCodeObj, setGiftCodeObj] = useState(defaultGiftCodeObj);
  const [giftCodeForm, setGiftCodeForm] = useState([]);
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
    const totalRow = digitalGiftPerRedemption || 1;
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
      digital_codes: compact(giftCodeForm),
      tracking_number: giftCodeObj.tracking_number,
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
          can(["api/v1/user/gift_campaign_customers#deliver"]) &&
          params.row.status === "redeemed" && (
            <Tooltip title={t("table.deliver")} placement="top">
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
      headerName: t("table.customer_phone"),
      minWidth: 150,
      valueGetter: (value, row) => {
        return row.recipient_mobile_number || "-";
      },
    },
    {
      disableColumnMenu: true,
      field: "full_name",
      headerName: t("table.customer_name"),
      flex: 1,
      minWidth: 160,
      valueGetter: (value, row) => {
        return row.recipient_full_name || "-";
      },
    },
    {
      disableColumnMenu: true,
      field: "email",
      headerName: t("table.customer_email"),
      minWidth: 250,
      flex: 1,
      valueGetter: (value, row) => {
        return row.recipient_email || "-";
      },
    },
    {
      disableColumnMenu: true,
      field: "mailing_address",
      headerName: t("table.customer_delivery_address"),
      minWidth: 300,
      flex: 1,
      valueGetter: (value, row) => {
        return row.mailing_address?.full_address || "-";
      },
    },
    {
      disableColumnMenu: true,
      field: "redeemed_at",
      headerName: t("table.claim_at"),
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
      headerName: t("table.claim_type"),
      minWidth: 120,
      valueGetter: (value, row) => {
        return row.fulfillment_type
          ? t(`info.fulfillment_type.${row.fulfillment_type}`, {
              defaultValue: row.fulfillment_type,
            })
          : "-";
      },
    },
    {
      disableColumnMenu: true,
      field: "gift_code",
      headerName: t("table.gift_code"),
      align: "left",
      headerAlign: "left",
      width: 130,
      renderCell: (params) => {
        if (params.row.digital_codes.length > 0) {
          return (
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "start",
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
                {t("info.view_gift_code")}
              </Typography>
            </Box>
          );
        } else if (params.row.fulfillment_type === "digital") {
          return (
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "start",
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
                    tracking_number: params.tracking_number,
                  })
                }
              >
                {t("info.fill_gift_code")}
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
      headerName: t("table.tracking_number"),
      align: "left",
      headerAlign: "left",
      width: 180,
      renderCell: (params) => {
        if (params.row.status === "eligible") return "-";
        return !!params.row.tracking_number ? (
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "start",
              width: "100%",
              height: "100%",
            }}
          >
            <Typography
              variant="body"
              color="primary"
              onClick={() => handleOpenTrackingFormModal(params.row)}
              sx={{ cursor: "pointer", textDecoration: "underline" }}
            >
              {params.row.tracking_number}
            </Typography>
          </Box>
        ) : (
          <Button onClick={() => handleOpenTrackingFormModal(params.row)}>
            {t("button.fill_tracking_number")}
          </Button>
        );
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
        {openModal && (
          <Modal
            open={openModal}
            handleCloseModal={handleCloseDeliverForm}
            width="500px"
            title={t("header.preview_message", {
              type: t(
                `info.fulfillment_type.${currentData.fulfillment_type === "physical" ? "physical" : "digital"}`,
              ),
            })}
          >
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 12, md: 12 }} container>
                <Grid size={{ xs: 12, sm: 12, md: 12 }}>
                  <Typography variant="body" color="primary">
                    {t("info.customer")}{" "}
                    <strong>{`${currentData.customer?.full_name} (${currentData.customer?.mobile_number})`}</strong>
                  </Typography>
                </Grid>
              </Grid>
              <Grid size={{ xs: 12, sm: 12, md: 12 }} container>
                <Grid size={{ xs: 12, sm: 12, md: 12 }}>
                  <FormLabel>{t("info.preview_message")}</FormLabel>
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
                  {t("button.cancel")}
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
                    {t("button.send_line_message")}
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
                    {t("button.send_line_message")}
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
          title={t("header.update_tracking_number")}
        >
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 12, md: 12 }} container>
              <Grid size={{ xs: 12, sm: 12, md: 12 }}>
                <Typography variant="body" color="primary">
                  {t("info.customer")}{" "}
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
                  {t("form.tracking_number")}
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
                label={t("form.sales_handover")}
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
                  {t("button.cancel")}
                </Button>
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 6 }}>
                <Button
                  color="primary"
                  variant="contained"
                  loading={loading}
                  onClick={handleUpdateTracking}
                >
                  {t("button.save")}
                </Button>
              </Grid>
            </Grid>
          </Grid>
        </Modal>

        <Modal
          open={openGiftCodeModal}
          handleCloseModal={handleCloseGiftCodeModal}
          width="500px"
          title={t("header.gift_code_for", {
            mobile_number: giftCodeObj.mobile_number,
          })}
        >
          <Grid container spacing={2}>
            <Grid size={12}>
              <Typography
                variant="body1"
                color="primary"
                sx={{ fontWeight: "bold" }}
              >
                {t("info.gift_code_claim_hint")}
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
                    {t("info.gift_code_number", { number: index + 1 })}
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
                {t("button.close")}
              </Button>
            </Grid>
          </Grid>
        </Modal>

        <Modal
          open={openGiftCodeFormModal}
          handleCloseModal={handleCloseGiftCodeFormModal}
          width="500px"
          title={t("header.gift_code_for", {
            mobile_number: giftCodeObj.mobile_number,
          })}
        >
          <Grid container spacing={1}>
            <Grid size={12} sx={{ display: "flex", gap: 1 }}>
              <Typography
                variant="body1"
                color="primary"
                sx={{ fontWeight: "bold" }}
              >
                {t("info.all_gift_code_must_fill")}
              </Typography>
              <Typography
                variant="body1"
                color="error"
                sx={{ fontWeight: "bold" }}
              >
                {`* (${giftCodeObj.digital_codes.length}/${digitalGiftPerRedemption})`}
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
                    {t("info.gift_code_number", { number: index + 1 })}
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

            <Grid size={{ xs: 12, sm: 6, md: 6 }} sx={{ mt: 3 }}>
              <Button
                variant="outlined"
                color="grey"
                onClick={handleCloseGiftCodeFormModal}
              >
                {t("button.close")}
              </Button>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 6 }} sx={{ mt: 3 }}>
              <Button
                color="primary"
                variant="contained"
                onClick={handleUpdateGiftCodes}
              >
                {t("button.save")}
              </Button>
            </Grid>
          </Grid>
        </Modal>
      </Box>
    </>
  );
}
