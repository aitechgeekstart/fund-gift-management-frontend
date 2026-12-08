"use client";

import Button from "@/components/Global/Button";
import CancelIcon from "@mui/icons-material/Cancel";
import {
  Grid,
  IconButton,
  ImageList,
  ImageListItem,
  ImageListItemBar,
  Stack,
  Typography,
} from "@mui/material";
import Image from "next/image";
import { useRef } from "react";

export default function Upload(props) {
  const {
    multiple = false,
    loading = false,
    label,
    icon,
    type,
    fileList = "list",
    attachments,
    attachment,
    updateToParent,
    disabled,
    colorCancelIcon,
    buttonPaddingLeft,
    buttonColor = "primary",
    boxStyle,
    customStyle,
    variant = "outlined",
    minWidth,
    error,
    imgSize = { width: 150, height: 150, cols: 4 },
    removable = true,
  } = props;
  const fileInputRef = useRef(null);

  // Get files for display
  const filterUploadList = () => {
    if (multiple) {
      return (attachments || []).filter((item) => item?.action !== "delete");
    }

    return attachment;
  };

  // Convert File to Data URL
  const uploadFile = (file) => {
    return new Promise((resolve, reject) => {
      if (!file) {
        resolve(null);
        return;
      }

      const reader = new FileReader();

      reader.onload = () => {
        // Keep original File instance for FormData compatibility
        file.src = reader.result;
        resolve(file);
      };

      reader.onerror = () => {
        reject(reader.error);
      };

      reader.readAsDataURL(file);
    });
  };

  // Handle upload
  const handleUpload = async (fileList) => {
    if (!fileList?.length || disabled || loading) return;

    try {
      const uploadedFiles = (
        await Promise.all(Array.from(fileList).map(uploadFile))
      ).filter(Boolean);

      if (!uploadedFiles.length) return;

      if (multiple) {
        updateToParent([...(attachments || []), ...uploadedFiles]);
      } else {
        updateToParent(uploadedFiles[0]);
      }
    } catch (error) {
      console.error("Upload file error:", error);
    }
  };

  // Remove file
  const removeFile = (fileOrIndex) => {
    if (disabled || !removable) return;

    if (!multiple) {
      updateToParent(null);
      return;
    }

    const files = [...(attachments || [])];

    // Find original index to prevent index mismatch
    // when deleted files are hidden from the display
    const index =
      typeof fileOrIndex === "number"
        ? fileOrIndex
        : files.indexOf(fileOrIndex);

    if (index < 0 || !files[index]) return;

    const file = files[index];

    if (file.url) {
      // Existing file: mark for backend deletion
      files[index] = {
        ...file,
        action: "delete",
      };
    } else {
      // Newly uploaded file: remove from array
      files.splice(index, 1);
    }

    updateToParent(files);
  };

  // Get accepted MIME types
  const getContentType = (fileType) => {
    switch (fileType) {
      case "image":
        return "image/png,image/jpeg";

      case "xls":
        return "application/vnd.ms-excel";

      case "xlsx":
        return [
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
          "application/vnd.ms-excel",
          "text/csv",
        ].join(",");

      case "pdf":
        return "application/pdf";

      case "msword":
        return [
          "application/msword",
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        ].join(",");

      default:
        return [
          "image/png",
          "image/jpeg",
          "application/pdf",
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
          "application/vnd.ms-excel",
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
          "application/msword",
          "application/vnd.openxmlformats-officedocument.presentationml.slideshow",
          "application/vnd.openxmlformats-officedocument.presentationml.presentation",
          "application/vnd.ms-powerpoint",
        ].join(",");
    }
  };

  // Generate accept attribute
  const acceptedAttr = () => {
    const types = (type || "")
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

    return types.map(getContentType).join(",");
  };

  // Reset input value to allow selecting same file again
  const handleClick = (event) => {
    event.currentTarget.value = "";
  };

  // Get file preview
  const getImage = (item) => {
    const fileType = item?.type || item?.content_type || "";

    if (fileType.includes("image") || !!item.url) {
      return item.src || item.url;
    }

    if (fileType.includes("pdf")) {
      return "/images/pdf.png";
    }

    if (fileType.includes("excel") || fileType.includes("spreadsheetml")) {
      return "/images/excel.png";
    }

    if (fileType.includes("msword") || fileType.includes("wordprocessingml")) {
      return "/images/msword.png";
    }

    return "/images/document.png";
  };

  const canRemove = !disabled && removable;

  return (
    <Stack
      direction="row"
      spacing={2}
      sx={{
        display: "block",
        marginLeft: "0px !important",
        alignItems: "center",
        ...boxStyle,
      }}
    >
      {/* Upload Button */}
      <Grid
        size={{ xs: 12, sm: 12, md: 12, lg: 12 }}
        sx={{
          paddingLeft: buttonPaddingLeft ? buttonPaddingLeft : "0",
        }}
      >
        <Button
          disabled={disabled || loading}
          variant={variant}
          color={buttonColor}
          loading={loading}
          onClick={() => fileInputRef.current?.click()}
          sx={{
            minWidth: minWidth ? minWidth : "100%",
            ...(!!icon && {
              minHeight: "222px",
            }),
            flexDirection: minWidth ? "none" : "column",
            ...customStyle,
          }}
        >
          {icon}
          {label}
        </Button>

        <input
          ref={fileInputRef}
          hidden
          accept={acceptedAttr()}
          multiple={multiple}
          type="file"
          onChange={(e) => {
            handleUpload(e.target.files);
            e.target.value = "";
          }}
        />

        {!!error && (
          <Typography
            sx={{
              color: "#d32f2f",
              fontSize: "0.75rem",
              ml: "14px",
              mt: "3px",
            }}
          >
            {error}
          </Typography>
        )}
      </Grid>

      {/* Multiple Files */}
      {multiple && (
        <Grid size={{ xs: 12, sm: 12, md: 12, lg: 12 }}>
          {fileList === "image" ? (
            <ImageList cols={3}>
              {filterUploadList().map((item, index) => (
                <ImageListItem
                  key={item.id || item.name || `image_${index}`}
                  sx={{
                    width: "100px",
                    height: "100px",
                  }}
                >
                  {/* Remove Button */}
                  <ImageListItemBar
                    position="top"
                    actionPosition="right"
                    actionIcon={
                      canRemove && (
                        <IconButton
                          size="small"
                          sx={{
                            color: colorCancelIcon || "#ab9985",
                            cursor: "pointer",
                            paddingTop: 0,
                            ".MuiSvgIcon-root": {
                              fontSize: "16px",
                            },
                          }}
                          onClick={() => removeFile(item)}
                        >
                          <CancelIcon />
                        </IconButton>
                      )
                    }
                    sx={{
                      background: "transparent",
                      ".MuiImageListItemBar-titleWrap": {
                        padding: 0,
                      },
                    }}
                  />

                  {/* Image Preview */}
                  {(item.src || item.url) && (
                    <Image
                      src={getImage(item)}
                      alt={item.name || "uploaded file"}
                      width={90}
                      height={90}
                      priority
                      unoptimized
                      style={{
                        objectFit: "cover",
                      }}
                    />
                  )}

                  {/* File Name */}
                  <ImageListItemBar
                    position="bottom"
                    title={item.name}
                    sx={{
                      ".MuiImageListItemBar-titleWrap": {
                        padding: 0,
                      },
                      ".MuiImageListItemBar-title": {
                        fontSize: "10px",
                      },
                    }}
                  />
                </ImageListItem>
              ))}
            </ImageList>
          ) : (
            filterUploadList().map((item, index) => (
              <Stack
                key={item.id || item.name || index}
                direction="row"
                spacing={1}
                sx={{
                  my: 1,
                  alignItems: "center",
                }}
              >
                {canRemove && (
                  <CancelIcon
                    color={colorCancelIcon || "grey"}
                    onClick={() => removeFile(item)}
                    sx={{
                      cursor: "pointer",
                    }}
                  />
                )}

                <a
                  href={item.src || item.url}
                  download={item.name}
                  style={{
                    wordBreak: "break-all",
                  }}
                >
                  {item.name}
                </a>
              </Stack>
            ))
          )}
        </Grid>
      )}

      {/* Single File */}
      {!multiple && !!attachment && (
        <Grid size={{ xs: 12, sm: 12, md: 12, lg: 12 }}>
          {fileList === "image" ? (
            <ImageList
              cols={imgSize.cols || 4}
              sx={{
                width: "100%",
              }}
            >
              <ImageListItem
                sx={{
                  width: "100%",
                  height: "auto !important",
                }}
              >
                {/* Image Preview */}
                {(attachment.src || attachment.url) && (
                  <Image
                    src={getImage(attachment)}
                    alt={attachment.name || "uploaded file"}
                    width={imgSize.width}
                    height={imgSize.height}
                    priority
                    unoptimized
                    style={{
                      width: "100%",
                      height: "auto",
                      objectFit: "contain",
                    }}
                  />
                )}

                {/* File Name & Remove */}
                <ImageListItemBar
                  title={attachment.name}
                  actionIcon={
                    canRemove && (
                      <IconButton
                        sx={{
                          color: colorCancelIcon || "rgba(255, 255, 255, 0.54)",
                          cursor: "pointer",
                        }}
                        onClick={() => removeFile()}
                      >
                        <CancelIcon />
                      </IconButton>
                    )
                  }
                />
              </ImageListItem>
            </ImageList>
          ) : (
            <Stack
              direction="row"
              spacing={1}
              sx={{
                mt: 1,
                alignItems: "center",
              }}
            >
              {canRemove && (
                <CancelIcon
                  color={colorCancelIcon || "grey"}
                  onClick={() => removeFile()}
                  sx={{
                    cursor: "pointer",
                  }}
                />
              )}

              <a
                href={attachment.src || attachment.url}
                download={attachment.name}
                style={{
                  wordBreak: "break-all",
                }}
              >
                {attachment.name}
              </a>
            </Stack>
          )}
        </Grid>
      )}
    </Stack>
  );
}
