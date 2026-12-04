import { Button, FormLabel, TextField } from "@/components/Global";
import { Grid, Typography } from "@mui/material";
import { useState } from "react";
import { useImmer } from "use-immer";
import { useTranslation } from "react-i18next";

export default function TemplateForm(props) {
  const { t } = useTranslation();
  const { type, routerBack, submit, loading, initialData } = props;
  const [error, setError] = useState({});
  const [formData, setFormData] = useImmer({
    [`${type}_redeem`]: { ...initialData[`${type}_redeem`] },
    [`${type}_delivery`]: { ...initialData[`${type}_delivery`] },
  });

  const onFormChange = (objKey, key, value) => {
    setFormData((draft) => {
      draft[objKey][key] = value;
    });
  };

  const _handleSubmit = () => {
    submit(formData);
  };

  return (
    <Grid container spacing={2}>
      <Grid size={12}>
        <Typography variant="body" color="primary">
          {t("form.template_hint")}
        </Typography>
      </Grid>
      <Grid size={12} container>
        <Grid size={12}>
          <FormLabel>{t("form.after_customer_claim")}</FormLabel>
        </Grid>
        <Grid size={12}>
          <TextField
            multiline
            rows={4}
            helperText={error[`${type}_redeem_line_text`]}
            error={!!error[`${type}_redeem_line_text`]}
            value={formData[`${type}_redeem`].line_text || ""}
            onChange={(e) =>
              onFormChange(`${type}_redeem`, "line_text", e.target.value)
            }
          />
        </Grid>
      </Grid>
      <Grid size={12} container>
        <Grid size={12}>
          <FormLabel>{t("form.message_from_admin")}</FormLabel>
        </Grid>
        <Grid size={12}>
          <TextField
            multiline
            rows={4}
            helperText={error[`${type}_delivery_line_text`]}
            error={!!error[`${type}_delivery_line_text`]}
            value={formData[`${type}_delivery`].line_text || ""}
            onChange={(e) =>
              onFormChange(`${type}_delivery`, "line_text", e.target.value)
            }
          />
        </Grid>
      </Grid>
      <Grid size={12} container>
        <Grid size={12}>
          <FormLabel>{t("form.email_after_claim")}</FormLabel>
        </Grid>
        <Grid size={12}>
          <TextField
            helperText={error[`${type}_delivery_email_subject`]}
            error={!!error[`${type}_delivery_email_subject`]}
            value={formData[`${type}_delivery`].email_subject || ""}
            placeholder={t("form.email_subject_placeholder")}
            onChange={(e) =>
              onFormChange(`${type}_delivery`, "email_subject", e.target.value)
            }
          />
        </Grid>
        <Grid size={12}>
          <TextField
            multiline
            rows={4}
            helperText={error[`${type}_delivery_email_body`]}
            error={!!error[`${type}_delivery_email_body`]}
            value={formData[`${type}_delivery`].email_body || ""}
            placeholder={t("form.email_body_placeholder")}
            onChange={(e) =>
              onFormChange(`${type}_delivery`, "email_body", e.target.value)
            }
          />
        </Grid>
      </Grid>

      <Grid size={12} container spacing={2} sx={{ justifyContent: "center" }}>
        <Grid size={{ xs: 12, sm: 6, md: 6 }}>
          <Button variant="outlined" color="primary" onClick={routerBack}>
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
            {t("button.save")}
          </Button>
        </Grid>
      </Grid>
    </Grid>
  );
}
