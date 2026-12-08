"use client";
import TemplateForm from "@/components/Forms/TemplateForm";
import { Button, CardHeader, Modal } from "@/components/Global";
import TabContext from "@mui/lab/TabContext";
import TabList from "@mui/lab/TabList";
import TabPanel from "@mui/lab/TabPanel";
import { Box, Card, CardContent, Grid, Stack, Tab } from "@mui/material";
import { styled, useTheme } from "@mui/material/styles";
import useMediaQuery from "@mui/material/useMediaQuery";
import { useState } from "react";
import { useTranslation } from "react-i18next";

const StyledTabPanel = styled(TabPanel)(() => ({
  padding: "15px 0 0 0",
}));

export default function PostMessageInfo(props) {
  const { t } = useTranslation();
  const {
    canEdit,
    subject,
    body,
    deliveryLineText,
    redeemLineText,
    submitMessage,
    messageTemplate,
    loading,
  } = props;
  const theme = useTheme();
  const matches = useMediaQuery(theme.breakpoints.down("sm"));
  const [currentTab, setCurrentTab] = useState("customer");
  const [openPhysicalMessageModal, setOpenPhysicalMessageModal] =
    useState(false);

  const handleTabChange = (value) => {
    setCurrentTab(value);
  };

  const handleOpenPhysicalMessage = () => {
    setOpenPhysicalMessageModal(true);
  };

  const handleClosePhysicalMessage = () => {
    setOpenPhysicalMessageModal(false);
  };

  const handleSubmitMessage = async (_params) => {
    const success = await submitMessage({
      message_templates: { ...messageTemplate, ..._params },
    });
    if (success) {
      handleClosePhysicalMessage();
    }
  };

  const renderPostMessageAction = () => {
    return (
      <Stack direction="row" spacing={2} sx={{ justifySelf: "end" }}>
        <Button
          canShow={canEdit}
          variant="contained"
          color="secondary"
          sx={{ width: "150px" }}
          onClick={handleOpenPhysicalMessage}
        >
          {t("button.update_message")}
        </Button>
      </Stack>
    );
  };

  return (
    <Card variant="outlined" sx={{ height: "stretch" }}>
      <CardHeader
        action={!matches && renderPostMessageAction()}
        title={t("header.auto_message_post")}
        actionWidth="50%"
      />
      <CardContent>
        {matches && renderPostMessageAction()}
        <Box sx={{ width: "100%" }}>
          <TabContext value={currentTab}>
            <Box sx={{ borderBottom: 1, borderColor: "divider" }}>
              <TabList
                onChange={(e, value) => handleTabChange(value)}
                sx={{
                  "& .MuiTab-root": {
                    fontSize: "14px",
                    padding: "12px 16px",
                    minHeight: "48px",
                    textTransform: "none",
                    color: (theme) => theme.palette.primary.main,
                  },
                  "& .Mui-selected": {
                    color: (theme) => theme.palette.primary.main,
                    fontWeight: 600,
                  },
                  "& .MuiTabs-indicator": {
                    height: 2,
                  },
                }}
              >
                <Tab label={t("form.after_customer_claim")} value="customer" />
                <Tab label={t("form.message_from_admin")} value="admin" />
                <Tab label={t("form.email_after_claim")} value="email" />
              </TabList>
            </Box>
            <StyledTabPanel value="customer">
              <Box sx={{ whiteSpace: "pre" }}>{redeemLineText}</Box>
            </StyledTabPanel>
            <StyledTabPanel value="admin">
              <Box sx={{ whiteSpace: "pre" }}>{deliveryLineText}</Box>
            </StyledTabPanel>
            <StyledTabPanel value="email">
              <Grid container spacing={1}>
                <Grid size={12} sx={{ fontWeight: "bold" }}>
                  {subject}
                </Grid>
                <Grid size={12} sx={{ whiteSpace: "pre" }}>
                  {body}
                </Grid>
              </Grid>
            </StyledTabPanel>
          </TabContext>
        </Box>
      </CardContent>

      <Modal
        open={openPhysicalMessageModal}
        handleCloseModal={handleClosePhysicalMessage}
        width="500px"
        title={t("header.update_message_post")}
      >
        <TemplateForm
          type="physical"
          routerBack={handleClosePhysicalMessage}
          submit={handleSubmitMessage}
          loading={loading}
          initialData={messageTemplate}
        />
      </Modal>
    </Card>
  );
}
