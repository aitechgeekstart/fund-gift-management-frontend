import {
  Autocomplete,
  Button,
  FormLabel,
  TextField,
} from "@/components/Global";
import { Grid } from "@mui/material";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useImmer } from "use-immer";

const defaultData = {
  no: "",
  room_no: "",
  floor: "",
  building: "",
  road: "",
  moo: "",
  soi: "",
  province: "",
  district: "",
  subdistrict: "",
  postal_code: "",
};

export default function AddressForm(props) {
  const {
    initialData,
    provinceOptions,
    loadingAddresses,
    loading,
    submit,
    routerBack,
  } = props;
  const { t } = useTranslation();
  const [error, setError] = useState({});
  const [formData, setFormData] = useImmer(
    !!initialData ? { ...initialData, ...defaultData } : defaultData,
  );
  const [addressOptions, setAddressOptions] = useImmer({
    districts: [],
    subdistricts: [],
  });

  const onFormChange = (key, value) => {
    setFormData((draft) => {
      draft[key] = value;
    });
  };

  const onMultipleChange = (obj) => {
    setFormData((draft) => {
      Object.entries(obj).forEach(([key, value]) => {
        draft[key] = value;
      });
    });
  };

  const handleSetDistrictOptions = (value) => {
    if (!value) return;
    const options = Object.values(value.districts).map((x) => {
      return { id: x.th, label: x.th, value: x };
    });
    setAddressOptions((draft) => {
      draft["districts"] = options;
    });
  };

  const handleSetSubDistrictOptions = (value) => {
    if (!value) return;
    const options = Object.values(value.subdistricts).map((x) => {
      return { id: x.th, label: x.th, value: x };
    });
    setAddressOptions((draft) => {
      draft["subdistricts"] = options;
    });
  };

  const handleSubmit = () => {
    submit(formData);
  };

  return (
    <Grid size={12} container spacing={1}>
      <Grid size={{ xs: 12, sm: 12, md: 12 }} container spacing={0.5}>
        <Grid size={{ xs: 12, sm: 12, md: 12 }}>
          <FormLabel>No</FormLabel>
        </Grid>
        <Grid size={{ xs: 12, sm: 12, md: 12 }}>
          <TextField
            value={formData.no}
            helperText={error.no}
            error={!!error.no}
            onChange={(e) => onFormChange("no", e.target.value)}
          />
        </Grid>
      </Grid>
      <Grid size={{ xs: 6, sm: 6, md: 6 }} container spacing={0.5}>
        <Grid size={{ xs: 12, sm: 12, md: 12 }}>
          <FormLabel>Room No</FormLabel>
        </Grid>
        <Grid size={{ xs: 12, sm: 12, md: 12 }}>
          <TextField
            value={formData.room_no}
            helperText={error.room_no}
            error={!!error.room_no}
            onChange={(e) => onFormChange("room_no", e.target.value)}
          />
        </Grid>
      </Grid>
      <Grid size={{ xs: 6, sm: 6, md: 6 }} container spacing={0.5}>
        <Grid size={{ xs: 12, sm: 12, md: 12 }}>
          <FormLabel>Floor</FormLabel>
        </Grid>
        <Grid size={{ xs: 12, sm: 12, md: 12 }}>
          <TextField
            value={formData.floor}
            helperText={error.floor}
            error={!!error.floor}
            onChange={(e) => onFormChange("floor", e.target.value)}
          />
        </Grid>
      </Grid>
      <Grid size={{ xs: 6, sm: 6, md: 6 }} container spacing={0.5}>
        <Grid size={{ xs: 12, sm: 12, md: 12 }}>
          <FormLabel>Building</FormLabel>
        </Grid>
        <Grid size={{ xs: 12, sm: 12, md: 12 }}>
          <TextField
            value={formData.building}
            helperText={error.building}
            error={!!error.building}
            onChange={(e) => onFormChange("building", e.target.value)}
          />
        </Grid>
      </Grid>
      <Grid size={{ xs: 6, sm: 6, md: 6 }} container spacing={0.5}>
        <Grid size={{ xs: 12, sm: 12, md: 12 }}>
          <FormLabel>Road</FormLabel>
        </Grid>
        <Grid size={{ xs: 12, sm: 12, md: 12 }}>
          <TextField
            value={formData.road}
            helperText={error.road}
            error={!!error.road}
            onChange={(e) => onFormChange("road", e.target.value)}
          />
        </Grid>
      </Grid>
      <Grid size={{ xs: 6, sm: 6, md: 6 }} container spacing={0.5}>
        <Grid size={{ xs: 12, sm: 12, md: 12 }}>
          <FormLabel>Moo</FormLabel>
        </Grid>
        <Grid size={{ xs: 12, sm: 12, md: 12 }}>
          <TextField
            value={formData.moo}
            helperText={error.moo}
            error={!!error.moo}
            onChange={(e) => onFormChange("moo", e.target.value)}
          />
        </Grid>
      </Grid>
      <Grid size={{ xs: 6, sm: 6, md: 6 }} container spacing={0.5}>
        <Grid size={{ xs: 12, sm: 12, md: 12 }}>
          <FormLabel>Soi</FormLabel>
        </Grid>
        <Grid size={{ xs: 12, sm: 12, md: 12 }}>
          <TextField
            value={formData.soi}
            helperText={error.soi}
            error={!!error.soi}
            onChange={(e) => onFormChange("soi", e.target.value)}
          />
        </Grid>
      </Grid>
      <Grid size={{ xs: 12, sm: 12, md: 12 }} container spacing={0.5}>
        <Grid size={{ xs: 12, sm: 12, md: 12 }}>
          <FormLabel>Province</FormLabel>
        </Grid>
        <Grid size={{ xs: 12, sm: 12, md: 12 }}>
          <Autocomplete
            value={formData.province}
            options={provinceOptions}
            loading={loadingAddresses}
            renderInput={(params) => (
              <TextField
                placeholder=""
                error={!!error.province}
                helperText={error.province}
                {...params}
              />
            )}
            onChange={(e, value) => {
              onFormChange("province", value?.id);
              if (!!value?.id) {
                handleSetDistrictOptions(value.value);
              }
              onMultipleChange({
                district: "",
                subdistrict: "",
                postal_code: "",
              });
            }}
          />
        </Grid>
      </Grid>
      <Grid size={{ xs: 6, sm: 6, md: 6 }} container spacing={0.5}>
        <Grid size={{ xs: 12, sm: 12, md: 12 }}>
          <FormLabel>District</FormLabel>
        </Grid>
        <Grid size={{ xs: 12, sm: 12, md: 12 }}>
          <Autocomplete
            value={formData.district}
            options={addressOptions.districts}
            loading={loadingAddresses}
            renderInput={(params) => (
              <TextField
                placeholder=""
                error={!!error.district}
                helperText={error.district}
                {...params}
              />
            )}
            onChange={(e, value) => {
              onFormChange("district", value?.id);
              if (!!value?.id) {
                handleSetSubDistrictOptions(value.value);
              }
              onMultipleChange({
                subdistrict: "",
                postal_code: "",
              });
            }}
          />
        </Grid>
      </Grid>
      <Grid size={{ xs: 6, sm: 6, md: 6 }} container spacing={0.5}>
        <Grid size={{ xs: 12, sm: 12, md: 12 }}>
          <FormLabel>Sub-District</FormLabel>
        </Grid>
        <Grid size={{ xs: 12, sm: 12, md: 12 }}>
          <Autocomplete
            value={formData.subdistrict}
            options={addressOptions.subdistricts}
            loading={loadingAddresses}
            renderInput={(params) => (
              <TextField
                placeholder=""
                error={!!error.subdistrict}
                helperText={error.subdistrict}
                {...params}
              />
            )}
            onChange={(e, value) => {
              onFormChange("subdistrict", value?.id);
              if (!!value?.id) {
                onFormChange("postal_code", value.value.postal_code);
              }
            }}
          />
        </Grid>
      </Grid>
      <Grid size={{ xs: 12, sm: 12, md: 12 }} container spacing={0.5}>
        <Grid size={{ xs: 12, sm: 12, md: 12 }}>
          <FormLabel>Postal Code</FormLabel>
        </Grid>
        <Grid size={{ xs: 12, sm: 12, md: 12 }}>
          <TextField
            value={formData.postal_code}
            helperText={error.postal_code}
            error={!!error.postal_code}
            onChange={(e) => onFormChange("postal_code", e.target.value)}
          />
        </Grid>
      </Grid>

      <Grid size={6} sx={{ mt: 2, mb: 1 }}>
        <Button variant="outlined" color="primary" onClick={routerBack}>
          {t("button.cancel")}
        </Button>
      </Grid>
      <Grid size={6} sx={{ mt: 2, mb: 1 }}>
        <Button loading={loading} onClick={handleSubmit}>
          {t("button.confirm")}
        </Button>
      </Grid>
    </Grid>
  );
}
