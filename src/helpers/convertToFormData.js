const isFile = (value) => typeof File !== "undefined" && value instanceof File;

const isPlainObject = (value) =>
  value !== null &&
  typeof value === "object" &&
  !isFile(value) &&
  !Array.isArray(value) &&
  !(value instanceof Date);

// Append nested values
const appendValue = (formData, key, value) => {
  if (isFile(value)) {
    formData.append(key, value);
    return;
  }

  if (value === null || value === undefined) {
    formData.append(key, "");
    return;
  }

  if (Array.isArray(value)) {
    value.forEach((item) => {
      const arrayKey = `${key}[]`;

      if (isPlainObject(item) || Array.isArray(item)) {
        appendValue(formData, arrayKey, item);
      } else {
        appendValue(formData, arrayKey, item);
      }
    });
    return;
  }

  if (isPlainObject(value)) {
    Object.entries(value).forEach(([childKey, childValue]) => {
      appendValue(formData, `${key}[${childKey}]`, childValue);
    });
    return;
  }

  if (value instanceof Date) {
    formData.append(key, value.toISOString());
    return;
  }

  formData.append(key, value);
};

// Append file fields
const appendFileValue = (formData, key, value) => {
  if (Array.isArray(value)) {
    value.forEach((file) => {
      if (isFile(file)) {
        formData.append(`${key}[][file]`, file);
        formData.append(`${key}[][action]`, "upload");
        return;
      }

      if (isPlainObject(file)) {
        const newFile = {
          ...file,
          action: file.action || "upload",
        };

        Object.entries(newFile).forEach(([fileKey, fileValue]) => {
          if (fileKey === "src") return;

          appendValue(formData, `${key}[][${fileKey}]`, fileValue);
        });
      }
    });

    return;
  }

  if (isFile(value)) {
    formData.append(key, value);
    return;
  }

  if (isPlainObject(value)) {
    Object.entries(value).forEach(([fileKey, fileValue]) => {
      if (fileKey === "src") return;

      appendValue(formData, `${key}[${fileKey}]`, fileValue);
    });

    return;
  }

  appendValue(formData, key, value);
};

export const convertToFormData = (
  dataJson = {},
  dataKey = null,
  fileKeys = [],
) => {
  const formData = new FormData();

  Object.entries(dataJson || {}).forEach(([key, value]) => {
    const formDataKey = dataKey ? `${dataKey}[${key}]` : key;

    if (fileKeys.includes(key)) {
      appendFileValue(formData, formDataKey, value);
    } else {
      appendValue(formData, formDataKey, value);
    }
  });

  return formData;
};
