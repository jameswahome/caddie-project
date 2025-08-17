export const removeNullValues = (obj: any) => {
  for (const key in obj) {
    const value = replaceNullValues(obj[key]);
    if (obj.hasOwnProperty(key) && value === null) {
      delete obj[key];
    }
  }
  return obj;
};

export const hasNonNullValue = (obj: any) => {
  for (const key in obj) {
    if (obj.hasOwnProperty(key) && obj[key] !== null) {
      return true; // Found a non-null value
    }
  }
  return false; // No non-null value found
};

export const replaceNullValues = (keyValue: string) => {
  let key = null;
  if (
    keyValue &&
    keyValue !== null &&
    keyValue !== undefined &&
    keyValue?.toString().toLowerCase().trim() !== "null" &&
    keyValue.toString().toLowerCase().trim() !== "undefined" &&
    keyValue?.toString().toLowerCase().trim().length > 0
  ) {
    key = keyValue.toString().trim();
  }
  return key;
};
