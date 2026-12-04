"use client";
import { languageLabels } from "@/helpers/languages";
import { useLanguage } from "@/hooks/use-language";
import TranslateIcon from "@mui/icons-material/Translate";
import { Button, Menu, MenuItem } from "@mui/material";
import { upperCase } from "lodash";
import { useState } from "react";
import { useTranslation } from "react-i18next";

export default function LanguageSwitcher(props) {
  const { color = "white", sx } = props;
  const { t } = useTranslation();
  const { language, changeLanguage } = useLanguage();
  const [anchorEl, setAnchorEl] = useState(null);
  const open = Boolean(anchorEl);

  const handleSelect = (lng) => {
    changeLanguage(lng);
    setAnchorEl(null);
  };

  return (
    <>
      <Button
        color={color}
        size="large"
        aria-label={t("menu.language")}
        aria-controls={open ? "language-menu" : undefined}
        aria-haspopup="true"
        aria-expanded={open ? "true" : undefined}
        startIcon={<TranslateIcon />}
        onClick={(e) => setAnchorEl(e.currentTarget)}
        sx={sx}
      >
        {upperCase(language)}
      </Button>
      <Menu
        id="language-menu"
        anchorEl={anchorEl}
        open={open}
        onClose={() => setAnchorEl(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
      >
        {Object.entries(languageLabels).map(([lng, label]) => (
          <MenuItem
            key={lng}
            selected={lng === language}
            onClick={() => handleSelect(lng)}
          >
            {label}
          </MenuItem>
        ))}
      </Menu>
    </>
  );
}
