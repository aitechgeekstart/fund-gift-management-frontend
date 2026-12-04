import Chip from "@mui/material/Chip";
import Stack from "@mui/material/Stack";
import { styled } from "@mui/material/styles";
import { upperCase } from "lodash";
import { useTranslation } from "react-i18next";

const StyledChip = styled((props) => <Chip {...props} />)((props) => ({
  ...(props.fullwidth === "true" && {
    width: "100%",
    textAlign: "center",
  }),
  "& .MuiChip-label": {
    fontSize: "12px",
  },
}));

export default function StatusLabel(props) {
  const { t } = useTranslation();
  const {
    label,
    color,
    text,
    justifyContent = "center",
    fullWidth = false,
    ...others
  } = props;
  const statusText = () => {
    if (!!text) {
      return text;
    } else {
      return label
        ? t(`status.${label.toLowerCase()}`, { defaultValue: upperCase(label) })
        : "";
    }
  };
  const statusColor = () => {
    switch (label?.toLowerCase()) {
      case "published":
      case "redeemed":
        return "success";
      case "revoked":
        return "warning";
      case "completed":
        return "primary";
      case "inactive":
      case "deleted":
      case "cancelled":
      case "rejected":
        return "error";
      default:
        return color;
    }
  };
  return (
    <Stack
      direction="row"
      spacing={1}
      sx={{
        ...(fullWidth && {
          width: "100%",
          textAlign: "center",
          justifyContent: justifyContent,
        }),
      }}
    >
      <StyledChip
        label={statusText()}
        color={statusColor()}
        size="small"
        fullwidth={fullWidth.toString()}
        {...others}
      />
    </Stack>
  );
}
