import AddressForm from "@/components/Forms/AddressForm";
import {
  Button,
  DataGrid,
  LegacyNextLink,
  LoadingScreen,
  Modal,
  TextField,
} from "@/components/Global";
import dayjs from "@/helpers/dayjs";
import { useAuth } from "@/hooks/use-auth";
import WarningIcon from "@mui/icons-material/Warning";
import { Box, Grid, Tooltip, Typography } from "@mui/material";
import IconButton from "@mui/material/IconButton";
import { isEmpty } from "lodash";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useImmer } from "use-immer";

const defaultData = {
  id: "",
  email: "",
  mobile_number: "",
  show_address: false,
};

export default function DifferentContactTable(props) {
  const { t } = useTranslation();
  const {
    data,
    loading,
    rowCount,
    paginationModel,
    setPaginationModel,
    setSortModel,
    submit,
    provinceOptions,
    loadingButton,
    loadingAddresses,
  } = props;
  const { can } = useAuth();
  const [openModal, setOpenModal] = useState(false);
  const [formData, setFormData] = useImmer(defaultData);
  const [error, setError] = useState({});

  if (loading && isEmpty(data)) {
    return <LoadingScreen />;
  }

  const onFormChange = (key, value) => {
    setFormData((draft) => {
      draft[key] = value;
    });
  };

  const handleOpenModal = (_params) => {
    setFormData({
      ...defaultData,
      id: _params.id,
      mobile_number: _params.recipient_mobile_number,
    });
    setOpenModal(true);
  };

  const handleCloseModal = () => {
    setOpenModal(false);
    setFormData(defaultData);
  };

  const handleSubmitEmail = () => {
    if (!!formData.email) {
      onFormChange("show_address", true);
    } else {
      setError({
        email: t("error.cannot_be_blank", {
          field: t("form.email"),
        }),
      });
    }
  };

  const handleConfirmDifferentContact = async (mailingAddress) => {
    const _params = {
      email: formData.email,
      mailing_address: mailingAddress,
    };
    const success = await submit(formData.id, _params);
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
          can(["api/v1/user/gift_campaign_customers#different_contact"]) && (
            <Tooltip title={t("table.confirm")} placement="top">
              <IconButton
                aria-label={t("table.confirm")}
                size="small"
                onClick={() => handleOpenModal(params.row)}
              >
                <WarningIcon fontSize="small" color="warning" />
              </IconButton>
            </Tooltip>
          )
        );
      },
    },
    {
      disableColumnMenu: true,
      field: "recipient_mobile_number",
      headerName: t("table.mobile_number"),
      flex: 1,
      minWidth: 160,
      valueGetter: (value, row) => {
        return row.recipient_mobile_number || "-";
      },
    },
    {
      disableColumnMenu: true,
      field: "campaign_name",
      headerName: t("table.gift_name"),
      flex: 1,
      minWidth: 160,
      valueGetter: (value, row) => {
        return row.campaign_name || "-";
      },
    },
    {
      disableColumnMenu: true,
      field: "recipient_full_name",
      headerName: t("table.claim_by"),
      flex: 1,
      minWidth: 200,
      valueGetter: (value, row) => {
        return row.recipient_full_name || "-";
      },
    },
    {
      disableColumnMenu: true,
      field: "recipient_email",
      headerName: t("table.email"),
      minWidth: 200,
      valueGetter: (value, row) => {
        return row.recipient_email || "-";
      },
    },
    {
      disableColumnMenu: true,
      field: "mailing_address",
      headerName: t("table.address"),
      flex: 1,
      minWidth: 300,
      valueGetter: (value, row) => {
        return row.mailing_address?.full_address || "-";
      },
    },
    {
      disableColumnMenu: true,
      field: "status",
      headerName: t("table.confirm_information_date"),
      align: "left",
      headerAlign: "left",
      width: 250,
      renderCell: (params) => {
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
            {params.row.status === "complete" ? (
              <LegacyNextLink>
                {dayjs(params.row.created_at).format("DD MMM YYYY")}
              </LegacyNextLink>
            ) : (
              <Typography
                variant="body"
                color="warning"
                sx={{ fontWeight: "bold" }}
              >
                Waiting for Confirm
              </Typography>
            )}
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
        <Modal
          open={openModal}
          handleCloseModal={handleCloseModal}
          width="500px"
          title={t("header.confirm_information")}
        >
          <Grid size={12} container spacing={1}>
            <Grid size={{ xs: 12, sm: 12, md: 12 }} sx={{ display: "flex" }}>
              <Typography
                variant="body3"
                color="primary"
                sx={{ paddingRight: "5px" }}
              >
                Customer Phone Number :
              </Typography>
              <Typography
                variant="body3"
                color="primary"
                sx={{ fontWeight: "bold" }}
              >
                {formData.mobile_number}
              </Typography>
            </Grid>

            {!formData.show_address ? (
              <Grid size={12} container spacing={1}>
                <Grid size={{ xs: 12, sm: 12, md: 12 }} container spacing={0.5}>
                  <Grid size={{ xs: 12, sm: 12, md: 12 }}>
                    <Typography
                      variant="h6"
                      color="primary"
                      sx={{ fontWeight: "bold" }}
                    >
                      Confirm Email
                    </Typography>
                  </Grid>
                  <Grid size={{ xs: 12, sm: 12, md: 12 }}>
                    <TextField
                      value={formData.email}
                      helperText={error.email}
                      error={!!error.email}
                      onChange={(e) => onFormChange("email", e.target.value)}
                    />
                  </Grid>
                </Grid>

                <Grid size={6} sx={{ mt: 2, mb: 1 }}>
                  <Button
                    variant="outlined"
                    color="primary"
                    onClick={handleCloseModal}
                  >
                    {t("button.cancel")}
                  </Button>
                </Grid>
                <Grid size={6} sx={{ mt: 2, mb: 1 }}>
                  <Button onClick={handleSubmitEmail}>
                    {t("button.confirm")}
                  </Button>
                </Grid>
              </Grid>
            ) : (
              <AddressForm
                provinceOptions={provinceOptions}
                submit={handleConfirmDifferentContact}
                routerBack={handleCloseModal}
                loading={loadingButton}
                loadingAddresses={loadingAddresses}
              />
            )}
          </Grid>
        </Modal>
      </Box>
    </>
  );
}
