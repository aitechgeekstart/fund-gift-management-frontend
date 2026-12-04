"use client";
import { Button, FormLabel, TextField } from "@/components/Global";
import { useAuth } from "@/hooks/forgot_password/use-auth";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import {
  Alert,
  Box,
  Grid,
  IconButton,
  InputAdornment,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import { isArray } from "lodash";
import NextImage from "next/image";
import { useRouter } from "next/navigation";
import { useSnackbar } from "notistack";
import { useState } from "react";
import { useImmer } from "use-immer";
import { useTranslation } from "react-i18next";

const defaultData = {
  password: "",
  password_confirmation: "",
};

export default function Page() {
  const { t } = useTranslation();
  const router = useRouter();
  const { enqueueSnackbar } = useSnackbar();
  const { fetcherWithToken } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState({});
  const [formData, setFormData] = useImmer(defaultData);
  const [errorMessage, setErrorMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordConfirmation, setShowPasswordConfirmation] =
    useState(false);

  if (router.isFallback) {
    return <div>{t("info.loading")}</div>;
  }

  const handleClickShowPassword = () => setShowPassword((show) => !show);

  const handleClickShowPasswordConfirmation = () =>
    setShowPasswordConfirmation((show) => !show);

  const onFormChange = (value, key) => {
    setFormData((draft) => {
      draft[key] = value;
    });
  };

  const validateForm = () => {
    const keys = [
      {
        value: "password",
        label: "form.password",
        required: true,
      },
      {
        value: "password_confirmation",
        label: "form.password_confirmation",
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

  const handleSubmit = async () => {
    setLoading(true);
    if (validateForm()) {
      const searchParams = new URLSearchParams(window.location.search);
      const token = searchParams.get("token");
      const allParams = JSON.stringify({
        password: formData.password,
        password_confirmation: formData.password_confirmation,
        token: token,
      });
      const response = await fetcherWithToken(
        "api/v1/user/sessions/set_password",
        {
          method: "POST",
          body: allParams,
        },
      );

      if (response && response.success) {
        routerBack();
      } else {
        setErrorMessage(response.error);
      }
    } else {
      enqueueSnackbar(t("notice.recheck_required_fields"), {
        variant: "error",
      });
    }

    setLoading(false);
  };

  const routerBack = () => {
    window.location = "/login";
  };

  return (
    <Grid
      size={{ xs: 12, sm: 10, md: 7, lg: 5 }}
      component={Paper}
      elevation={0}
      square={false}
      sx={{
        borderRadius: 2,
        border: "1px solid #e0e0e0",
      }}
    >
      <Box
        sx={{
          my: 8,
          mx: 10,
          display: "flex",
          flexDirection: "column",
          alignItems: "stretch",
        }}
      >
        <NextImage
          src={"/images/logo.png"}
          alt="Logo Image"
          height={160}
          width={160}
          style={{
            objectFit: "contain",
            alignSelf: "center",
          }}
        />
        <Typography
          variant="h4"
          sx={{
            alignSelf: "flex-start",
            mt: 2,
          }}
        >
          {t("header.set_password")}
        </Typography>
        <Typography
          variant="body2"
          color="grey"
          sx={{
            alignSelf: "flex-start",
            fontWeight: 400,
          }}
        >
          {t("info.set_password_description")}
        </Typography>
        <Box sx={{ mt: 4 }}>
          {errorMessage && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {errorMessage}
            </Alert>
          )}
          <Grid
            container
            spacing={1}
            direction="row"
            sx={{ justifyContent: "space-between" }}
          >
            <Grid size={12}>
              <FormLabel required>{t("form.password")}</FormLabel>
            </Grid>
            <Grid size={12}>
              <TextField
                autoComplete="disabled"
                name="password"
                helperText={error.password}
                error={!!error.password}
                value={formData.password || ""}
                onChange={(e) => onFormChange(e.target.value, "password")}
                placeholder={t("form.password")}
                type={showPassword ? "text" : "password"}
                autoFocus
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={handleClickShowPassword}
                        edge="end"
                        sx={{ mr: 1 }}
                      >
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>

            <Grid size={12} sx={{ mt: 1, mb: 1 }}>
              <Typography variant="body2" color="grey" sx={{ fontWeight: 400 }}>
                {t("info.password_rules")}
                <ul style={{ margin: 0, padding: "0 23px" }}>
                  <li>{t("info.password_rule_lowercase")}</li>
                  <li>{t("info.password_rule_uppercase")}</li>
                  <li>{t("info.password_rule_special")}</li>
                  <li>{t("info.password_rule_length")}</li>
                </ul>
              </Typography>
            </Grid>

            <Grid size={12}>
              <FormLabel required>{t("form.confirm_password")}</FormLabel>
            </Grid>
            <Grid size={12}>
              <TextField
                autoComplete="disabled"
                name="password_confirmation"
                helperText={error.password_confirmation}
                error={!!error.password_confirmation}
                value={formData.password_confirmation || ""}
                onChange={(e) =>
                  onFormChange(e.target.value, "password_confirmation")
                }
                placeholder={t("form.password_confirmation")}
                type={showPasswordConfirmation ? "text" : "password"}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={handleClickShowPasswordConfirmation}
                        sx={{ mr: 1 }}
                      >
                        {showPasswordConfirmation ? (
                          <VisibilityOff />
                        ) : (
                          <Visibility />
                        )}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
          </Grid>
          <Stack
            direction="column"
            spacing={2}
            sx={{
              mt: "30px",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Button
              color="primary"
              variant="contained"
              loadingPosition="start"
              startIcon={<ArrowForwardIcon />}
              loading={loading}
              onClick={() => handleSubmit()}
            >
              {t("button.confirm_password")}
            </Button>
          </Stack>
        </Box>
      </Box>
    </Grid>
  );
}
