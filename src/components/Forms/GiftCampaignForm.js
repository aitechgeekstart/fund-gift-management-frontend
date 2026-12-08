import {
  Button,
  DatePicker,
  FormLabel,
  NumberField,
  TextField,
  Upload,
} from "@/components/Global";
import { dayjs, urlToFile } from "@/helpers";
import {
  Box,
  Grid,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";
import { isArray } from "lodash";
import { useSnackbar } from "notistack";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useImmer } from "use-immer";

const buttonStyle = {
  flex: 1,
  border: "none !important",
  borderRadius: "5px !important",
  bgcolor: "#D5D0C3",
  color: (theme) => theme.palette.primary.main,
  // fontSize: 24,
  fontWeight: "bold",
  textTransform: "none",
  "&.Mui-selected": {
    bgcolor: (theme) => theme.palette.primary.main,
    color: (theme) => theme.palette.primary.contrastText,
  },
  "&.Mui-selected:hover": {
    bgcolor: (theme) => theme.palette.primary.dark,
  },
  "&:hover": {
    bgcolor: "#C8C3B6",
  },
};

function CustomToggleButton({ value, options, onChange }) {
  return (
    <ToggleButtonGroup
      exclusive
      value={value}
      onChange={(_, newValue) => {
        if (newValue !== null) {
          onChange(newValue);
        }
      }}
      sx={{
        display: "flex",
        width: "100%",
        gap: 1.5,
        "& .MuiToggleButtonGroup-grouped": {
          margin: 0,
        },
      }}
    >
      {options.map((option) => (
        <ToggleButton key={option.value} value={option.value} sx={buttonStyle}>
          {option.label}
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  );
}

const defaultParams = {
  name: "",
  description: "",
  gift_valid_from: "",
  gift_valid_until: "",
  digital_enabled: true,
  physical_enabled: true,
  digital_stock_mode: "limit",
  digital_stock_limit: "",
  digital_gifts_per_redemption: 1,
  physical_stock_mode: "limit",
  physical_stock_limit: "",
  image: "",
};

export default function GiftCampaignForm(props) {
  const { t } = useTranslation();
  const { enqueueSnackbar } = useSnackbar();
  const { initialData, handleSubmit, routerBack, loading } = props;
  const [formData, setFormData] = useImmer(
    !!initialData?.id
      ? {
          ...defaultParams,
          ...initialData,
          image: initialData.images[0],
        }
      : { ...defaultParams },
  );
  const [error, setError] = useState({});

  const validateForm = () => {
    const keys = [
      {
        value: "name",
        label: "form.gift_name",
        required: true,
      },
      {
        value: "gift_valid_from",
        label: "form.start_date",
        required: true,
      },
      {
        value: "gift_valid_until",
        label: "form.end_date",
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

  useEffect(() => {
    if (Object.entries(error).length > 0) {
      validateForm();
    }
  }, [formData]);

  const onFormChange = (key, value) => {
    setFormData((draft) => {
      draft[key] = value;
    });
    if (Object.entries(error).length > 0) {
      validateForm();
    }
  };

  const onMultipleFormChange = (obj) => {
    setFormData((draft) => {
      Object.entries(obj).forEach(([key, value]) => {
        draft[key] = value;
      });
    });
    if (Object.entries(error).length > 0) {
      validateForm();
    }
  };

  const onDigitalTypeChange = (value) => {
    if (value === "unlimited") {
      onMultipleFormChange({
        digital_enabled: false,
        digital_stock_mode: value,
        digital_stock_limit: "",
        digital_gifts_per_redemption: "",
      });
    } else {
      onMultipleFormChange({
        digital_enabled: true,
        digital_stock_mode: value,
        digital_gifts_per_redemption:
          formData.digital_gifts_per_redemption === ""
            ? 1
            : formData.digital_gifts_per_redemption,
      });
    }
  };

  const onPhysicalTypeChange = (value) => {
    if (value === "unlimited") {
      onMultipleFormChange({
        physical_enabled: false,
        physical_stock_mode: value,
        physical_stock_limit: "",
      });
    } else {
      onMultipleFormChange({
        physical_enabled: true,
        physical_stock_mode: value,
      });
    }
  };

  const _handleSubmit = async () => {
    if (validateForm()) {
      // reformat data
      let _params = {
        name: formData.name,
        description: formData.description,
        starts_at: dayjs(formData.gift_valid_from).format("YYYY-MM-DD"),
        ends_at: dayjs(formData.gift_valid_until).format("YYYY-MM-DD"),
        gift_valid_from: dayjs(formData.gift_valid_from).format("YYYY-MM-DD"),
        gift_valid_until: dayjs(formData.gift_valid_until).format("YYYY-MM-DD"),
        digital_stock_mode: formData.digital_stock_mode,
        physical_stock_mode: formData.physical_stock_mode,
        digital_enabled: formData.digital_enabled,
        physical_enabled: formData.physical_enabled,
      };
      if (!!formData.image) {
        _params["images"] = [formData.image];
      } else if (!!formData.images && !!formData.images[0]?.url) {
        const file = await urlToFile(
          formData.images[0].url,
          formData.images[0].name,
          formData.images[0].content_type,
        );
        _params["images"] = file;
      }
      if (formData.digital_enabled) {
        _params = {
          ..._params,
          digital_stock_limit: formData.digital_stock_limit,
          digital_gifts_per_redemption: formData.digital_gifts_per_redemption,
        };
      }
      if (formData.physical_enabled) {
        _params["physical_stock_limit"] = formData.physical_stock_limit;
      }
      if (!!formData.id) {
        _params["id"] = formData.id;
      }
      handleSubmit(_params);
    } else {
      enqueueSnackbar(t("notice.recheck_required_fields"), {
        variant: "error",
      });
    }
  };

  return (
    <>
      <Grid
        container
        spacing={3}
        direction="row"
        sx={{ justifyContent: "space-between" }}
      >
        <Grid size={{ xs: 12, sm: 12, md: 12 }} container>
          <Grid size={{ xs: 12, sm: 12, md: 12 }}>
            <FormLabel required>{t("form.gift_name")}</FormLabel>
          </Grid>
          <Grid size={{ xs: 12, sm: 12, md: 12 }}>
            <TextField
              helperText={error.name}
              error={!!error.name}
              value={formData.name || ""}
              onChange={(e) => onFormChange("name", e.target.value)}
            />
          </Grid>
        </Grid>

        <Grid size={12}>
          <Typography variant="h6" color="primary" sx={{ fontWeight: "bold" }}>
            {t("form.allow_gift_type")}
          </Typography>
        </Grid>

        <Grid size={12} container spacing={10} sx={{ alignItems: "baseline" }}>
          <Grid size={{ xs: 12, sm: 12, md: 6 }} container spacing={1}>
            <Grid size={{ xs: 12, sm: 12, md: 12 }}>
              <FormLabel>{t("form.digital")}</FormLabel>
            </Grid>
            <Grid size={{ xs: 12, sm: 12, md: 12 }}>
              <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
                <CustomToggleButton
                  value={formData.digital_stock_mode}
                  onChange={onDigitalTypeChange}
                  options={[
                    {
                      value: "unlimited",
                      label: t("form.digital_stock_mode.unlimited"),
                    },
                    {
                      value: "limit",
                      label: t("form.digital_stock_mode.limit"),
                    },
                    {
                      value: "code_pool",
                      label: t("form.digital_stock_mode.code_pool"),
                    },
                  ]}
                />
              </Box>
            </Grid>

            <Grid
              size={{ xs: 12, sm: 12, md: 12 }}
              container
              sx={{ alignItems: "center" }}
            >
              <Grid size={{ xs: 4, sm: 2, md: 2 }}>
                <FormLabel>{t("form.limit")}</FormLabel>
              </Grid>
              <Grid size={{ xs: 8, sm: 10, md: 10 }}>
                <NumberField
                  helperText={error.digital_stock_limit}
                  error={!!error.digital_stock_limit}
                  value={formData.digital_stock_limit}
                  allowNegative={false}
                  disabled={formData.digital_stock_mode === "no"}
                  onValueChange={(e) =>
                    onFormChange("digital_stock_limit", e.value)
                  }
                />
              </Grid>
            </Grid>

            <Grid
              size={{ xs: 12, sm: 12, md: 12 }}
              container
              sx={{ alignItems: "center" }}
            >
              <Grid size={{ xs: 4, sm: 2, md: 2 }}>
                <FormLabel>{t("form.usage")}</FormLabel>
              </Grid>
              <Grid size={{ xs: 8, sm: 10, md: 10 }}>
                <NumberField
                  helperText={error.digital_gifts_per_redemption}
                  error={!!error.digital_gifts_per_redemption}
                  value={formData.digital_gifts_per_redemption}
                  allowNegative={false}
                  disabled={formData.digital_stock_mode === "no"}
                  onValueChange={(e) =>
                    onFormChange("digital_gifts_per_redemption", e.value)
                  }
                />
              </Grid>
            </Grid>
          </Grid>

          <Grid size={{ xs: 12, sm: 12, md: 6 }} container spacing={1}>
            <Grid size={{ xs: 12, sm: 12, md: 12 }}>
              <FormLabel>{t("form.post")}</FormLabel>
            </Grid>
            <Grid size={{ xs: 12, sm: 12, md: 12 }}>
              <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
                <CustomToggleButton
                  value={formData.physical_stock_mode}
                  onChange={onPhysicalTypeChange}
                  options={[
                    {
                      value: "unlimited",
                      label: t("form.physical_stock_mode.unlimited"),
                    },
                    {
                      value: "limit",
                      label: t("form.physical_stock_mode.limit"),
                    },
                  ]}
                />
              </Box>
            </Grid>

            <Grid
              size={{ xs: 12, sm: 12, md: 12 }}
              container
              sx={{ alignItems: "center" }}
            >
              <Grid size={{ xs: 4, sm: 2, md: 2 }}>
                <FormLabel>{t("form.limit")}</FormLabel>
              </Grid>
              <Grid size={{ xs: 8, sm: 10, md: 10 }}>
                <NumberField
                  helperText={error.physical_stock_limit}
                  error={!!error.physical_stock_limit}
                  value={formData.physical_stock_limit}
                  allowNegative={false}
                  disabled={formData.digital_stock_mode === "not_allow"}
                  onValueChange={(e) =>
                    onFormChange("physical_stock_limit", e.value)
                  }
                />
              </Grid>
            </Grid>
          </Grid>
        </Grid>

        <Grid
          size={{ xs: 12, sm: 12, md: 12 }}
          container
          sx={{ alignItems: "center" }}
        >
          <Grid size={{ xs: 12, sm: 12, md: 12 }}>
            <FormLabel>{t("form.gift_photo")}</FormLabel>
          </Grid>
          <Grid size={{ xs: 12, sm: 12, md: 12 }}>
            <Upload
              fileList="image"
              label={t("button.update_gift_photo")}
              variant="contained"
              attachment={formData.image || ""}
              error={error.image}
              imgSize={{ width: 150, height: 150, cols: 2 }}
              boxStyle={{ marginLeft: 0 }}
              updateToParent={(image) => {
                onFormChange("image", image);
              }}
            />
          </Grid>
        </Grid>

        <Grid size={{ xs: 12, sm: 12, md: 12 }} container>
          <Grid size={{ xs: 12, sm: 12, md: 12 }}>
            <FormLabel>{t("form.gift_detail")}</FormLabel>
          </Grid>
          <Grid size={{ xs: 12, sm: 12, md: 12 }}>
            <TextField
              multiline
              rows={3}
              helperText={error.description}
              error={!!error.description}
              value={formData.description || ""}
              onChange={(e) => onFormChange("description", e.target.value)}
            />
          </Grid>
        </Grid>
        <Grid size={{ xs: 12, sm: 12, md: 12 }} container>
          <Grid size={{ xs: 12, sm: 12, md: 12 }}>
            <FormLabel required>{t("form.gift_period_date")}</FormLabel>
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 6 }}>
            <DatePicker
              type="date"
              helperText={error.gift_valid_from}
              error={!!error.gift_valid_from}
              value={formData.gift_valid_from}
              placeholder={t("form.start_date")}
              onChange={(e) => onFormChange("gift_valid_from", e)}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 6 }}>
            <DatePicker
              type="date"
              helperText={error.gift_valid_until}
              error={!!error.gift_valid_until}
              value={formData.gift_valid_until}
              placeholder={t("form.end_date")}
              onChange={(e) => onFormChange("gift_valid_until", e)}
            />
          </Grid>
        </Grid>
      </Grid>
      <br />

      <Grid container spacing={2} sx={{ justifyContent: "center" }}>
        <Grid size={{ xs: 12, sm: 6, md: 6 }}>
          <Button variant="outlined" color="grey" onClick={() => routerBack()}>
            {t("button.cancel")}
          </Button>
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 6 }}>
          <Button
            color="primary"
            variant="contained"
            loading={loading}
            onClick={() => _handleSubmit()}
          >
            {!!initialData?.id
              ? t("button.save_gift")
              : t("button.create_gift")}
          </Button>
        </Grid>
      </Grid>
    </>
  );
}
