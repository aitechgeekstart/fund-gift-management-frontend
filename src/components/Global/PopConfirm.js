import Button from "@/components/Global/Button";
import {
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
} from "@mui/material";
import { useTranslation } from "react-i18next";

export default function PopConfirm(props) {
  const { t } = useTranslation();
  const {
    open,
    title,
    content,
    handleClose,
    handleApproveFunction,
    buttonColorConfirm,
    buttonTextConfirm,
    buttonTextCancel,
    width,
    loading,
  } = props;

  const styleDialogContent = {
    width: {
      xs: "200px",
      sm: "200px",
      md: "300px",
    },
  };

  return (
    <Dialog open={open} onClose={handleClose}>
      {title && <DialogTitle>{title}</DialogTitle>}
      <DialogContent sx={styleDialogContent}>
        <DialogContentText
          component="div"
          sx={{
            textAlign: "center",
            width: width || "auto",
          }}
        >
          {content}
        </DialogContentText>
      </DialogContent>
      <DialogActions sx={{ justifyContent: "center" }}>
        <Button onClick={handleClose} variant="outlined" sx={{ width: "50%" }}>
          {buttonTextCancel || t("button.no")}
        </Button>
        <Button
          variant="contained"
          loading={loading}
          disabled={loading}
          color={buttonColorConfirm || "primary"}
          autoFocus
          onClick={handleApproveFunction}
          sx={{ width: "50%" }}
        >
          {buttonTextConfirm || t("button.yes")}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
