"use client";
import { Button, CardHeader } from "@/components/Global";
import TabContext from "@mui/lab/TabContext";
import TabList from "@mui/lab/TabList";
import TabPanel from "@mui/lab/TabPanel";
import { Box, Card, CardContent, Grid, Stack, Tab } from "@mui/material";
import { styled, useTheme } from "@mui/material/styles";
import useMediaQuery from "@mui/material/useMediaQuery";
import { useState } from "react";

const StyledTabPanel = styled(TabPanel)(() => ({
  padding: "15px 0 0 0",
}));

export default function DigitalMessageInfo(props) {
  const {
    canEdit,
    subject,
    body,
    deliveryLineText,
    redeemLineText,
    openMessageModal,
  } = props;
  const theme = useTheme();
  const matches = useMediaQuery(theme.breakpoints.down("sm"));
  const [currentTab, setCurrentTab] = useState("customer");

  const handleTabChange = (value) => {
    setCurrentTab(value);
  };

  const renderDigitalMessageAction = () => {
    return (
      <Stack direction="row" spacing={2} sx={{ justifySelf: "end" }}>
        <Button
          canShow={canEdit}
          variant="contained"
          color="secondary"
          sx={{ width: "150px" }}
          onClick={openMessageModal}
        >
          Update Message
        </Button>
      </Stack>
    );
  };

  return (
    <Card variant="outlined">
      <CardHeader
        action={!matches && renderDigitalMessageAction()}
        title="Auto Message(Digital)"
        actionWidth="50%"
      />
      <CardContent>
        {matches && renderDigitalMessageAction()}
        <Box sx={{ width: "100%", typography: "body" }}>
          <TabContext value={currentTab}>
            <Box sx={{ borderBottom: 1, borderColor: "divider" }}>
              <TabList onChange={(e, value) => handleTabChange(value)}>
                <Tab label="After Customer Claim" value="customer" />
                <Tab label="Message From Admin" value="admin" />
                <Tab label="Email After Claim" value="email" />
              </TabList>
            </Box>
            <StyledTabPanel value="customer">{redeemLineText}</StyledTabPanel>
            <StyledTabPanel value="admin">{deliveryLineText}</StyledTabPanel>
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
    </Card>
  );
}
