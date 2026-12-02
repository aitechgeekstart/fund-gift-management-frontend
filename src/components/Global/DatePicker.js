import ClearIcon from "@mui/icons-material/Clear";
import { Box, IconButton, InputAdornment } from "@mui/material";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { MobileDatePicker } from "@mui/x-date-pickers/MobileDatePicker";
import dayjs from "dayjs";
import PropTypes from "prop-types";
import { useState } from "react";

const CustomDatePicker = ({
  disabled,
  label,
  placeholder,
  error,
  onRemove,
  value,
  inputProps,
  isClearable = true,
  format = "DD MMM YYYY",
  ...others
}) => {
  const [open, setOpen] = useState(false);

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Box
        sx={{
          position: "relative",
          width: "100%",
        }}
      >
        <MobileDatePicker
          open={open}
          onOpen={() => setOpen(true)}
          onClose={() => setOpen(false)}
          value={value ? dayjs(value) : null}
          onChange={(newValue) => {
            others.onChange?.(
              newValue && newValue.isValid()
                ? newValue.format("YYYY-MM-DD")
                : null,
            );
          }}
          format={format}
          disabled={disabled}
          closeOnSelect
          slotProps={{
            field: {
              clearable: Boolean(value && onRemove),
              onClear: onRemove,
            },
            actionBar: {
              actions: [],
            },
            textField: {
              label,
              error: !!error,
              helperText: error,
              fullWidth: true,
              sx: {
                margin: 0,
                fontSize: "14px",

                "& .MuiPickersSectionList-root": {
                  fontSize: "14px",
                  padding: "9.5px 0",
                },

                // ซ่อน Date Section เมื่อยังไม่มีวันที่
                ...(!value && {
                  "& .MuiPickersSectionList-section": {
                    color: "transparent",
                  },
                  "& .MuiPickersSectionList-sectionContent": {
                    color: "transparent",
                  },
                }),

                // Label
                "& .MuiInputLabel-root": {
                  fontSize: "14px",
                },

                // Helper Text
                "& .MuiFormHelperText-root": {
                  fontSize: "12px",
                },
              },
              onClick: () => setOpen(true),
              InputProps: {
                endAdornment:
                  isClearable && value && onRemove ? (
                    <InputAdornment position="end">
                      <IconButton
                        size="small"
                        edge="end"
                        disabled={disabled}
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          onRemove();
                        }}
                      >
                        <ClearIcon fontSize="small" />
                      </IconButton>
                    </InputAdornment>
                  ) : undefined,
              },
              ...inputProps,
            },
          }}
          {...others}
        />

        {!value && placeholder && (
          <Box
            onClick={() => !disabled && setOpen(true)}
            sx={{
              position: "absolute",
              left: "14px",
              top: "50%",
              transform: "translateY(-50%)",
              color: "#757575",
              fontSize: "14px",
              pointerEvents: "none",
              whiteSpace: "nowrap",
              color: (theme) => theme.palette.grey.lightlow,
            }}
          >
            {placeholder}
          </Box>
        )}
      </Box>
    </LocalizationProvider>
  );
};

CustomDatePicker.propTypes = {
  disabled: PropTypes.bool,
  label: PropTypes.string,
  placeholder: PropTypes.string,
  error: PropTypes.string,
  value: PropTypes.any,
  onRemove: PropTypes.func,
  inputProps: PropTypes.object,
  isClearable: PropTypes.bool,
};

export default CustomDatePicker;
