"use client";
import { CardHeader, Upload } from "@/components/Global";
import DigitalCodeTable from "@/components/Tables/DigitalCodeTable";
import { Card, CardContent, Stack } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import useMediaQuery from "@mui/material/useMediaQuery";
import Excel from "exceljs";
import { compact, flattenDeep } from "lodash";
import { useState } from "react";
import { useTranslation } from "react-i18next";

export default function DigitalCodeInfo(props) {
  const { t } = useTranslation();
  const {
    data,
    loading,
    bulkCreate,
    removeData,
    rowCount,
    setSortModel,
    paginationModel,
    setPaginationModel,
  } = props;
  const theme = useTheme();
  const matches = useMediaQuery(theme.breakpoints.down("sm"));
  const [importExcelArr, setImportExcelArr] = useState([]);

  const handleRemoveImportExcelData = (data) => {
    const _arr = importExcelArr.filter((x) => x !== data);
    setImportExcelArr(_arr);
  };

  const uploadExcel = async (file) => {
    if (!!file) {
      const arrayBuffer = await file.arrayBuffer();
      let workbook = new Excel.Workbook();

      await workbook.xlsx.load(arrayBuffer).then((wb) => {
        let worksheet = wb.worksheets[0];

        const arr = worksheet._rows.map((x) => x.values);
        const _arr = compact(flattenDeep(arr));
        bulkCreate(_arr);
      });
    }
  };

  const renderAction = () => {
    return (
      <Stack direction="row" spacing={2} sx={{ justifySelf: "end" }}>
        <Upload
          type="xlsx"
          label={t("button.import_gift_code")}
          updateToParent={uploadExcel}
          variant="contained"
          buttonColor="secondary"
          customStyle={{ padding: "0 25px" }}
          buttonPaddingLeft="0"
        />
      </Stack>
    );
  };

  return (
    <Card variant="outlined" sx={{ height: "stretch" }}>
      <CardHeader
        action={!matches && renderAction()}
        title={t("header.digital_code")}
        actionWidth="50%"
      />
      <CardContent>
        {matches && renderAction()}
        <DigitalCodeTable
          data={data}
          loading={loading}
          rowCount={rowCount}
          setSortModel={setSortModel}
          paginationModel={paginationModel}
          setPaginationModel={setPaginationModel}
          remove={removeData}
        />
      </CardContent>
    </Card>
  );
}
