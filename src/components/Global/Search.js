import { Button } from "@/components/Global";
import TextField from "@/components/Global/TextField";
import SearchOutlinedIcon from "@mui/icons-material/SearchOutlined";
import { Grid, InputAdornment } from "@mui/material";
import { styled } from "@mui/material/styles";
import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

const SearchTextField = styled((props) => (
  <TextField
    placeholder="Search"
    autoComplete="off"
    fullWidth
    size="small"
    InputProps={{
      startAdornment: (
        <InputAdornment position="start" sx={{ pl: 1 }}>
          <SearchOutlinedIcon />
        </InputAdornment>
      ),
    }}
    {...props}
  />
))(({ theme }) => ({
  "& input": {
    fontSize: "14px",
    padding: "5px",
    minHeight: "23px",
  },

  "& .MuiInputBase-root": {
    marginBottom: "5px",
    paddingLeft: "8px",
  },

  "& .MuiSvgIcon-root": {
    fontSize: "18px",
    color: theme.palette.grey.main,
  },

  "& .MuiOutlinedInput-root": {
    backgroundColor: "white",
  },
}));

export default function Search(props) {
  const { t } = useTranslation();
  const {
    initialData,
    setSearchTerm,
    xs,
    sm,
    md,
    containerMD,
    action,
    setPaginationModel,
    pageSize,
    apply,
    ...others
  } = props;

  const [formSearch, setFormSearch] = useState("");

  // Search handler
  const onSearch = useCallback(
    (searchValue = formSearch) => {
      if (setPaginationModel) {
        setPaginationModel({
          pageSize,
          page: 0,
        });
      }

      setSearchTerm(searchValue);
    },
    [formSearch, setSearchTerm, setPaginationModel, pageSize],
  );

  // Reset search
  useEffect(() => {
    if (!initialData) {
      setFormSearch("");
    }
  }, [initialData]);

  // Debounce search
  useEffect(() => {
    if (apply) return;

    const timer = setTimeout(() => {
      onSearch();
    }, 500);

    return () => clearTimeout(timer);
  }, [formSearch, apply, onSearch]);

  return (
    <Grid
      container
      direction="row"
      spacing={1}
      sx={{ alignItems: "flex-start", width: "100%" }}
    >
      {!!action && (
        <Grid container size={{ xs: 12, sm: 12, md: 6 }}>
          {action}
        </Grid>
      )}

      <Grid container size={{ xs: 12, sm: 12, md: containerMD || 12 }}>
        <Grid
          container
          direction="row"
          spacing={1}
          sx={{
            width: "100%",
            alignItems: "center",
            justifyContent: "flex-end",
          }}
        >
          <Grid
            container
            direction="row"
            size={{
              xs: xs || 12,
              sm: sm || 12,
              md: md || 4,
            }}
            sx={{
              alignItems: "center",
              justifyContent: "flex-end",
            }}
          >
            <SearchTextField
              value={formSearch}
              placeholder={props.placeholder || t("form.search")}
              onChange={(e) => setFormSearch(e.target.value)}
              {...others}
            />
          </Grid>

          {apply && (
            <Grid
              container
              direction="row"
              size={{
                xs: xs || 12,
                sm: sm || 12,
                md: md || 4,
              }}
              sx={{
                alignItems: "center",
                pb: 0.5,
              }}
            >
              <Button variant="contained" onClick={() => onSearch()}>
                {t("button.search")}
              </Button>
            </Grid>
          )}
        </Grid>
      </Grid>
    </Grid>
  );
}
