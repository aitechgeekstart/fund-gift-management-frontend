import Typography from "@mui/material/Typography";
import { useTranslation } from "react-i18next";
export default function AppCopyright(props) {
  const { t } = useTranslation();
  return (
    <Typography
      variant="body2"
      color="text.secondary"
      align="center"
      {...props}
    >
      {`${new Date().getFullYear()} © `}
      {t("info.copyright")}
    </Typography>
  );
}
