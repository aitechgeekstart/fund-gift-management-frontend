import { DataGrid, LoadingScreen } from "@/components/Global";
import { useAuth } from "@/hooks/use-auth";
import CancelIcon from "@mui/icons-material/Cancel";
import FiberManualRecordIcon from "@mui/icons-material/FiberManualRecord";
import { Box, Tooltip } from "@mui/material";
import IconButton from "@mui/material/IconButton";
import { isEmpty } from "lodash";
import { useTranslation } from "react-i18next";

export default function DigitalCodeTable(props) {
  const { t } = useTranslation();
  const {
    data,
    loading,
    rowCount,
    paginationModel,
    setPaginationModel,
    setSortModel,
    remove,
  } = props;
  const { can } = useAuth();

  if (loading && isEmpty(data)) {
    return <LoadingScreen height="20vh" />;
  }

  const columns = [
    {
      disableColumnMenu: true,
      sortable: false,
      field: "action",
      headerName: "",
      width: 60,
      renderCell: (params) => {
        return (
          <Tooltip title={t("table.remove")} placement="top">
            <IconButton
              aria-label={t("table.remove")}
              size="small"
              onClick={() => remove(params.id)}
            >
              <CancelIcon color="error" fontSize="small" />
            </IconButton>
          </Tooltip>
        );
      },
    },
    {
      disableColumnMenu: true,
      field: "code",
      headerName: t("table.gift_code"),
      align: "left",
      headerAlign: "left",
      minWidth: 150,
      renderCell: (params) => {
        return (
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              width: "100%",
              height: "100%",
            }}
          >
            <FiberManualRecordIcon
              size="small"
              color={params.row.assigned ? "success" : "error"}
              fontSize="10px"
              sx={{ mr: 1 }}
            />
            {params.row.code}
          </Box>
        );
      },
    },
    {
      disableColumnMenu: true,
      field: "name",
      headerName: t("table.claim_by"),
      flex: 1,
      minWidth: 160,
      valueGetter: (value, row) => {
        return row.name || "-";
      },
    },
  ];

  return (
    <>
      <Box>
        <DataGrid
          columns={columns}
          loading={loading}
          paginationModel={paginationModel}
          onPaginationModelChange={setPaginationModel}
          rowCount={rowCount}
          rows={data}
          setSortModel={setSortModel}
        />
      </Box>
    </>
  );
}
