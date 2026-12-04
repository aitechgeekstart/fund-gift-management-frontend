"use client";
import { Button, FormLabel, OTPInput } from "@/components/Global";
import { useAuth } from "@/hooks/forgot_password/use-auth";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import {
  Alert,
  Box,
  Grid,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { styled } from "@mui/system";
import { isArray } from "lodash";
import NextImage from "next/image";
import { useRouter } from "next/navigation";
import { useSnackbar } from "notistack";
import { useState } from "react";
import { useImmer } from "use-immer";
import { useTranslation } from "react-i18next";

const defaultData = {
  email: "",
  otp: "",
  ref: "",
};

const CustomTextField = styled((props) => (
  <TextField autoComplete="off" fullWidth size="small" {...props} />
))(({ theme }) => ({
  margin: 0,
  fontSize: "14px",
  textarea: {
    color: theme.palette.contrastText.default,
    padding: "3px 8px !important",
  },
  input: {
    color: theme.palette.contrastText.default,
    padding: "5px 10px !important",
  },
  ".Mui-disabled": {
    backgroundColor: "white",
    borderColor: "white",
  },
  ".MuiTextField": {
    "& .MuiFormHelperText-root": {
      backgroundColor: "unset",
    },
  },
  ".MuiInputBase-root": {
    padding: 0,
  },
}));

export default function Page() {
  const { t } = useTranslation();
  const router = useRouter();
  const { fetcherWithToken } = useAuth(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useImmer(defaultData);
  const [hasOtp, setHasOtp] = useState(false);
  const [error, setError] = useState({});
  const [errorMessage, setErrorMessage] = useState("");
  const { enqueueSnackbar } = useSnackbar();

  const onFormChange = (value, key) => {
    setFormData((draft) => {
      draft[key] = value;
    });
  };

  const [countdown, setCountdown] = useState(0);

  const startCountdown = () => {
    setCountdown(60);
    const interval = setInterval(() => {
      setCountdown((prevCount) => prevCount - 1);
    }, 1000);

    setTimeout(() => {
      clearInterval(interval);
      setCountdown(0);
    }, 60000);
  };

  // useEffect(() => {
  //   if (countdown === 0) {
  //     setHasOtp(false); // ปิดการกรอก OTP เมื่อนับถอยหลังเสร็จสิ้น
  //   }
  // }, [countdown]);

  const validateForm = () => {
    const keys = [
      {
        value: "email",
        label: "form.email",
        required: !hasOtp,
      },
      {
        value: "otp",
        label: "form.otp",
        required: hasOtp,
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
    if (hasOtp && formData.otp.length !== 6) {
      setErrorMessage(t("error.please_input_otp"));
      formError["otp"] = t("error.please_input_otp");
    }
    setError(formError);
    return Object.keys(formError).length < 1;
  };

  const forgotPassword = async () => {
    setLoading(true);
    if (countdown === 0) {
      if (validateForm()) {
        startCountdown();
        const allParams = JSON.stringify({ user: { email: formData.email } });
        const response = await fetcherWithToken(
          "api/v1/user/sessions/forgot_password",
          {
            method: "POST",
            body: allParams,
          },
        );

        if (response && response.success) {
          onFormChange(response.ref, "ref");
          setHasOtp(true);
          setLoading(false);
        } else {
          setErrorMessage(response.error);
          setLoading(false);
        }
      } else {
        enqueueSnackbar(t("notice.recheck_required_fields"), {
          variant: "error",
        });
        setLoading(false);
      }
    } else {
      setErrorMessage(t("error.please_wait_seconds", { countdown }));
      setLoading(false);
    }
  };

  const verifyOtp = async () => {
    setLoading(true);
    if (validateForm()) {
      const allParams = JSON.stringify({
        user: { email: formData.email },
        otp: formData.otp,
      });
      const response = await fetcherWithToken(
        "api/v1/user/sessions/verify_otp",
        {
          method: "POST",
          body: allParams,
        },
      );

      if (response && response.success) {
        router.push(`/reset_password?token=${response.token}`);
      } else {
        setErrorMessage(response.error);
        setLoading(false);
      }
    } else {
      enqueueSnackbar(t("notice.recheck_required_fields"), {
        variant: "error",
      });
      setLoading(false);
    }
  };

  const routerBack = () => {
    router.push("/login");
  };

  return (
    <Grid
      size={{ xs: 12, sm: 12, md: 7, lg: 5 }}
      component={Paper}
      elevation={0}
      square={false}
      sx={{
        borderRadius: 2,
        border: "1px solid #e0e0e0",
        display: "flex",
        justifyContent: "center",
        minHeight: "100dvh",
        width: "100%",
        maxWidth: 800,
        mx: "auto",
        boxSizing: "border-box",
      }}
    >
      {hasOtp ? (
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
            {t("header.verify_otp")}
          </Typography>
          <Typography
            variant="body2"
            color="grey"
            sx={{
              alignSelf: "flex-start",
              fontWeight: 400,
            }}
          >
            {t("info.verify_otp_description")}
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
              <Grid size={6}>
                <Typography color="primary" sx={{ fontSize: "0.075rem" }}>
                  {t("info.email_value", { email: formData.email })}
                </Typography>
              </Grid>
              <Grid size={6} sx={{ textAlign: "right" }}>
                <Typography color="primary" sx={{ fontSize: "0.075rem" }}>
                  {t("info.otp_ref", { ref: formData.ref })}
                </Typography>
              </Grid>
              <Grid size={12}>
                <OTPInput onChange={(value) => onFormChange(value, "otp")} />
              </Grid>
            </Grid>
          </Box>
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
              fullWidth
              color="primary"
              variant="contained"
              startIcon={<ArrowForwardIcon />}
              onClick={() => verifyOtp()}
              loading={loading}
            >
              {t("button.submit")}
            </Button>

            <Button
              fullWidth
              color="primary"
              variant="outlined"
              disabled={countdown > 0}
              onClick={() => forgotPassword()}
            >
              {countdown === 0
                ? t("button.resend")
                : t("button.resend_countdown", { countdown })}
            </Button>

            <Button
              fullWidth
              variant="text"
              color="grey"
              onClick={() => routerBack()}
            >
              {t("button.back_to_login")}
            </Button>
          </Stack>
        </Box>
      ) : (
        <Box
          sx={{
            my: 8,
            mx: { xs: 3, sm: 6, md: 10 },
            width: "100%",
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
            {t("header.forgot_password")}
          </Typography>
          <Typography
            variant="body2"
            color="grey"
            sx={{
              alignSelf: "flex-start",
              fontWeight: 400,
            }}
          >
            {t("info.forgot_password_description")}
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
                <FormLabel required>{t("form.email")}</FormLabel>
              </Grid>
              <Grid size={12}>
                <CustomTextField
                  disabled={hasOtp}
                  helperText={error.email}
                  error={!!error.email}
                  value={formData.email || ""}
                  onChange={(e) => onFormChange(e.target.value, "email")}
                  autoFocus
                  placeholder={t("form.email")}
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
                fullWidth
                color="primary"
                variant="contained"
                startIcon={<ArrowForwardIcon />}
                loading={loading}
                disabled={countdown > 0}
                onClick={() => forgotPassword()}
              >
                {countdown === 0
                  ? t("button.submit")
                  : t("button.submit_countdown", { countdown })}
              </Button>

              <Button
                fullWidth
                variant="text"
                color="grey"
                onClick={() => routerBack()}
              >
                {t("button.back_to_login")}
              </Button>
            </Stack>
          </Box>
        </Box>
      )}
    </Grid>
  );
}
