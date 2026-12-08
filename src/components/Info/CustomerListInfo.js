"use client";
import {
  Button,
  CardHeader,
  FormLabel,
  Modal,
  TextField,
  Upload,
} from "@/components/Global";
import GiftCampaignCustomerTable from "@/components/Tables/GiftCampaignCustomerTable";
import DeleteIcon from "@mui/icons-material/Delete";
import {
  Card,
  CardContent,
  FormHelperText,
  Grid,
  Stack,
  Typography,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import useMediaQuery from "@mui/material/useMediaQuery";
import Excel from "exceljs";
import { compact, flattenDeep, isArray } from "lodash";
import { useSnackbar } from "notistack";
import { useState } from "react";
import { useImmer } from "use-immer";
import { useTranslation } from "react-i18next";

export default function CustomerListInfo(props) {
  const { t } = useTranslation();
  const {
    data,
    loading,
    loadingButton,
    rowCount,
    deliver,
    resendDelivery,
    setSortModel,
    paginationModel,
    setPaginationModel,
    updateGiftCampaignCustomer,
    messageTemplate,
    bulkCreateCustomer,
    submitCustomer,
    digitalGiftPerRedemption,
  } = props;
  const theme = useTheme();
  const matches = useMediaQuery(theme.breakpoints.down("sm"));
  const { enqueueSnackbar } = useSnackbar();
  const [formData, setFormData] = useImmer({ mobile_number: "" });
  const [error, setError] = useState({});
  const [importExcelArr, setImportExcelArr] = useState([]);
  const [openCustomerFormModal, setOpenCustomerFormModal] = useState(false);
  const [openImportCustomerFormModal, setOpenImportCustomerFormModal] =
    useState(false);

  const validateForm = () => {
    const keys = [
      {
        value: "mobile_number",
        label: "form.customer_phone_number",
        required: true,
      },
    ];
    let formError = {};
    keys.forEach((k) => {
      if (
        k.required &&
        (!formData[k.value] ||
          isArray(formData[k.value] && formData[k.value].length === 0))
      ) {
        formError[k.value] = t("error.cannot_be_blank", {
          field: t(k.label),
        });
      }
    });
    setError(formError);
    return Object.keys(formError).length < 1;
  };

  const onFormChange = (key, value) => {
    setFormData((draft) => {
      draft[key] = value;
    });
    if (Object.entries(error).length > 0) {
      validateForm();
    }
  };

  const handleOpenImportCustomerModal = () => {
    setOpenImportCustomerFormModal(true);
  };

  const handleCloseImportCustomerModal = () => {
    setOpenImportCustomerFormModal(false);
    setImportExcelArr([]);
  };

  const handleOpenCustomerForm = () => {
    setOpenCustomerFormModal(true);
  };

  const handleCloseCustomerForm = () => {
    setOpenCustomerFormModal(false);
  };

  const handleRemoveImportExcelData = (data) => {
    const _arr = importExcelArr.filter((x) => x !== data);
    setImportExcelArr(_arr);
  };

  const uploadExcel = async (file) => {
    if (!!file) {
      const arrayBuffer = await file.arrayBuffer();
      let workbook = new Excel.Workbook();

      await workbook.xlsx.load(arrayBuffer).then((wb) => {
        let worksheet = wb.worksheets[0];

        const arr = worksheet._rows.map((x) => x.values);
        const _arr = compact(flattenDeep(arr));
        setImportExcelArr(_arr);
      });
    }
  };

  const handleBulkCreateCustomer = async () => {
    const success = await bulkCreateCustomer(importExcelArr);
    if (success) {
      handleCloseImportCustomerModal();
    }
  };

  const handleSubmitCustomer = async () => {
    if (validateForm()) {
      const success = await submitCustomer({ ...formData });
      if (success) {
        handleCloseCustomerForm();
        setFormData({ mobile_number: "" });
      }
    } else {
      enqueueSnackbar(t("notice.recheck_required_fields"), {
        variant: "error",
      });
    }
  };

  const renderCustomerListAction = () => {
    return (
      <Stack direction="row" spacing={2} sx={{ justifySelf: "end" }}>
        <Button
          variant="contained"
          color="white"
          sx={{ width: "150px" }}
          onClick={handleOpenImportCustomerModal}
        >
          {t("button.import_customer")}
        </Button>
        <Button
          variant="contained"
          color="secondary"
          sx={{ width: "150px" }}
          onClick={handleOpenCustomerForm}
        >
          {t("button.add_customer")}
        </Button>
      </Stack>
    );
  };

  return (
    <Card variant="outlined">
      <CardHeader
        action={!matches && renderCustomerListAction()}
        title={t("header.customer_list", { count: rowCount })}
        actionWidth="50%"
      />
      <CardContent>
        {matches && renderCustomerListAction()}
        <GiftCampaignCustomerTable
          data={data}
          loading={loading}
          rowCount={rowCount}
          setSortModel={setSortModel}
          paginationModel={paginationModel}
          setPaginationModel={setPaginationModel}
          deliver={deliver}
          resendDelivery={resendDelivery}
          messageTemplate={messageTemplate}
          handleUpdate={updateGiftCampaignCustomer}
          digitalGiftPerRedemption={digitalGiftPerRedemption}
        />
      </CardContent>

      <Modal
        open={openImportCustomerFormModal}
        handleCloseModal={handleCloseImportCustomerModal}
        width="500px"
        title={t("header.import_customer")}
      >
        <Grid container spacing={2}>
          <Grid size={6}>
            <Upload
              type="xlsx"
              label={t("button.upload_file")}
              updateToParent={uploadExcel}
              variant="contained"
              customStyle={{
                width: "100%",
                height: "31px",
                marginTop: "3px",
              }}
              boxStyle={{ paddingTop: "0", width: "100%" }}
              buttonPaddingLeft="0"
            />
            {!!error.file && (
              <FormHelperText error sx={{ marginLeft: "16px" }}>
                {error.file}
              </FormHelperText>
            )}
          </Grid>
          <Grid size={12}>
            <Typography
              color="primary"
              sx={{ fontWeight: "bold", paddingLeft: "33px" }}
            >
              {t("form.customer_phone_number")}
            </Typography>
          </Grid>

          {importExcelArr.map((row, index) => (
            <Grid
              size={12}
              key={index}
              container
              sx={{ display: "flex", gap: 1 }}
            >
              <DeleteIcon
                color="error"
                size="small"
                onClick={() => handleRemoveImportExcelData(row)}
                sx={{ cursor: "pointer" }}
              />
              {row}
            </Grid>
          ))}

          <Grid size={{ xs: 12, sm: 6, md: 6 }}>
            <Button
              variant="outlined"
              color="grey"
              onClick={handleCloseImportCustomerModal}
            >
              {t("button.cancel")}
            </Button>
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 6 }}>
            <Button
              color="primary"
              variant="contained"
              loading={loadingButton}
              onClick={handleBulkCreateCustomer}
            >
              {t("button.save")}
            </Button>
          </Grid>
        </Grid>
      </Modal>

      <Modal
        open={openCustomerFormModal}
        handleCloseModal={handleCloseCustomerForm}
        width="500px"
        title={t("header.add_customer")}
      >
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 12, md: 12 }} container>
            <Grid size={{ xs: 12, sm: 12, md: 12 }}>
              <FormLabel required>
                {t("form.customer_phone_number")}
              </FormLabel>
            </Grid>
            <Grid size={{ xs: 12, sm: 12, md: 12 }}>
              <TextField
                helperText={error.mobile_number}
                error={!!error.mobile_number}
                value={formData.mobile_number || ""}
                onChange={(e) => onFormChange("mobile_number", e.target.value)}
              />
            </Grid>
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 6 }}>
            <Button
              variant="outlined"
              color="grey"
              onClick={handleCloseCustomerForm}
            >
              {t("button.cancel")}
            </Button>
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 6 }}>
            <Button
              color="primary"
              variant="contained"
              loading={loadingButton}
              onClick={handleSubmitCustomer}
            >
              {t("button.save")}
            </Button>
          </Grid>
        </Grid>
      </Modal>
    </Card>
  );
}
