"use client";
import {
  Button,
  FormLabel,
  LanguageSwitcher,
  LegacyNextLink,
  TextField,
} from "@/components/Global";
import { useAuth } from "@/hooks/use-auth";
import LoginIcon from "@mui/icons-material/Login";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import {
  Alert,
  Box,
  Checkbox,
  FormControlLabel,
  Grid,
  IconButton,
  InputAdornment,
  Paper,
  Typography,
} from "@mui/material";
import NextImage from "next/image";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useImmer } from "use-immer";

const loginParams = {
  email: "",
  password: "",
  showPassword: false,
};

const defaultOtpData = {
  otp: "",
  jwt: "",
  otp_reference_code: "",
  redirect_to_otp: false,
  remember: false,
};

export default function Page() {
  const { t } = useTranslation();
  const auth = useAuth();
  const [otpData, setOtpData] = useImmer(defaultOtpData);
  const [loading, setLoading] = useState(false);
  const [loginForm, setLoginForm] = useImmer(loginParams);
  const [error, setError] = useImmer({
    email: "",
    password: "",
  });
  const [errorMessage, setErrorMessage] = useState("");

  if (auth.authStatus === "yes") {
    window.location = `/auth`;
    return <></>;
  }

  const handleClickShowPassword = () => {
    setLoginForm({
      ...loginForm,
      showPassword: !loginForm.showPassword,
    });
  };

  const handleMouseDownPassword = (event) => {
    event.preventDefault();
  };

  const onFormChange = (prop) => (e) => {
    setLoginForm((draft) => {
      draft[prop] = e.target.value;
    });
  };

  const onOtpDataChange = (key, value) => {
    setOtpData((draft) => {
      draft[key] = value;
    });
  };

  const validateForm = () => {
    const keys = [
      {
        value: "email",
        label: "form.email",
      },
      {
        value: "password",
        label: "form.password",
      },
    ];
    let formError = {};
    keys.forEach((k) => {
      if (!loginForm[k.value]) {
        formError[k.value] = t("error.cannot_be_blank", {
          field: t(k.label),
        });
      }
    });
    setError(formError);
    return Object.keys(formError).length < 1;
  };

  const backToSignIn = () => {
    setOtpData(defaultOtpData);
  };

  const handleLogin = async () => {
    setErrorMessage("");
    if (validateForm()) {
      setLoading(true);
      const token = localStorage.getItem("deviceToken") || "";
      const json = await auth.login(loginForm.email, loginForm.password, token);
      if (json?.response.status === 201) {
        if (json.redirect_to_otp) {
          setOtpData((draft) => {
            draft["jwt"] = json.otp_jwt;
            draft["otp_reference_code"] = json.otp_reference_code;
            draft["redirect_to_otp"] = json.redirect_to_otp;
          });
        } else {
          window.location = "/auth";
        }
      } else if (json.error) {
        setErrorMessage(json.error);
      } else if (json.error_code) {
        setErrorMessage(`${json.error_code} - ${json.error_message}`);
      }
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    setErrorMessage("");
    if (validateForm()) {
      setLoading(true);
      const json = await auth.verifyOtp(otpData.jwt, otpData.otp);
      if (json?.response.status === 201) {
        if (otpData.remember) {
          localStorage.setItem("deviceToken", json.device_jwt);
        }

        window.location = "/auth";
      } else if (json.error) {
        setErrorMessage(json.error);
      } else if (json.error_code) {
        setErrorMessage(`${json.error_code} - ${json.error_message}`);
      }
      setLoading(false);
    }
  };

  return (
    <Grid
      size={{ xs: 12, sm: 8, md: 5 }}
      component={Paper}
      elevation={6}
      square
    >
      <Box sx={{ display: "flex", justifyContent: "flex-end", pt: 1, pr: 2 }}>
        <LanguageSwitcher color="primary" />
      </Box>
      <Box
        sx={{
          my: 8,
          mx: 4,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <NextImage
          src={"/images/logo.png"}
          alt="Logo Image"
          height={160}
          width={160}
          objectFit="contain"
        />
        <br />
        {!otpData.redirect_to_otp ? (
          <>
            <Typography component="h2" variant="h6">
              {t("header.sign_in")}
            </Typography>
            <Box sx={{ mt: 1 }}>
              {errorMessage && <Alert severity="error">{errorMessage}</Alert>}
              <Grid container spacing={1}>
                <Grid size={12}>
                  <FormLabel required>{t("form.email")}</FormLabel>
                </Grid>
                <Grid size={12}>
                  <TextField
                    required
                    value={loginForm.email}
                    onChange={onFormChange("email")}
                    onKeyPress={(e) => {
                      if (e.code === "Enter" || e.code === "NumpadEnter") {
                        handleLogin(e);
                      }
                    }}
                    error={!!error.email}
                    helperText={error.email}
                    autoFocus
                    autoComplete="off"
                    placeholder={t("form.email")}
                  />
                </Grid>
                <Grid size={12}>
                  <FormLabel required>{t("form.password")}</FormLabel>
                </Grid>
                <Grid size={12}>
                  <TextField
                    required
                    value={loginForm.password}
                    onChange={onFormChange("password")}
                    onKeyPress={(e) => {
                      if (e.code === "Enter" || e.code === "NumpadEnter") {
                        handleLogin(e);
                      }
                    }}
                    type={loginForm.showPassword ? "text" : "password"}
                    error={!!error.password}
                    helperText={error.password}
                    autoComplete="off"
                    placeholder={t("form.password")}
                    InputProps={{
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            aria-label="toggle current password visibility"
                            onClick={handleClickShowPassword}
                            onMouseDown={handleMouseDownPassword}
                            edge="end"
                            sx={{ mr: 1 }}
                          >
                            {loginForm.showPassword ? (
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
                <Grid size={12}>
                  <Button
                    type="submit"
                    fullWidth
                    onClick={handleLogin}
                    disabled={
                      !(
                        loginForm.email.length > 0 &&
                        loginForm.password.length > 0
                      )
                    }
                    loading={loading}
                    loadingPosition="start"
                    startIcon={<LoginIcon />}
                    variant="contained"
                    sx={{ my: 1 }}
                  >
                    {t("button.sign_in")}
                  </Button>
                </Grid>

                {false && (
                  <Grid size={12} container sx={{ justifyContent: "end" }}>
                    <LegacyNextLink href="/forgot_password">
                      {t("button.forgot_password")}
                    </LegacyNextLink>
                  </Grid>
                )}
              </Grid>
            </Box>
          </>
        ) : (
          <>
            <Typography component="h2" variant="h6">
              {t("header.otp_login")}
            </Typography>
            <Box sx={{ mt: 1 }}>
              {errorMessage && <Alert severity="error">{errorMessage}</Alert>}
              <Grid container>
                <Grid size={12}>
                  <FormLabel required>{t("form.otp")}</FormLabel>
                </Grid>
                <Grid size={12}>
                  <Typography color="primary" variant="caption">
                    {t("info.ref", { code: otpData.otp_reference_code })}
                  </Typography>
                </Grid>
                <Grid size={12}>
                  <TextField
                    required
                    value={otpData.otp}
                    onChange={(e) => onOtpDataChange("otp", e.target.value)}
                    onKeyPress={(e) => {
                      if (e.code === "Enter" || e.code === "NumpadEnter") {
                        handleVerifyOtp(e);
                      }
                    }}
                    error={!!error.otp}
                    helperText={error.otp}
                    autoFocus
                    autoComplete="off"
                    placeholder={t("form.otp")}
                  />
                </Grid>
                <Grid size={12} pt={1}>
                  <FormControlLabel
                    sx={{
                      margin: 0,
                      alignItems: "flex-start",
                    }}
                    label={t("form.remember_30_days")}
                    control={
                      <Checkbox
                        sx={{ padding: 0 }}
                        checked={otpData.remember}
                        onChange={(checked) =>
                          onOtpDataChange("remember", checked.target.checked)
                        }
                      />
                    }
                  />
                </Grid>
              </Grid>

              <Button
                type="submit"
                fullWidth
                onClick={handleVerifyOtp}
                disabled={!(otpData.otp.length > 0)}
                loading={loading}
                loadingPosition="start"
                startIcon={<LoginIcon />}
                variant="contained"
                sx={{ my: 1 }}
              >
                {t("button.verify")}
              </Button>

              <Grid container sx={{ justifyContent: "end" }}>
                <LegacyNextLink href="#" onClick={backToSignIn}>
                  {t("button.back_to_sign_in")}
                </LegacyNextLink>
              </Grid>
            </Box>
          </>
        )}
      </Box>
    </Grid>
  );
}
