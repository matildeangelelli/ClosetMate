const MAX_EDGE = 1280;
const JPEG_QUALITY = 0.82;
const MAX_FILE_BYTES = 20 * 1024 * 1024;
const MAX_PIXELS = 24_000_000;
const MAX_DATA_URL_CHARS = 5_500_000;

export function compressImage(file: File): Promise<string> {
  if (!file || file.size === 0) {
    return Promise.reject(new Error("Choose a photo first."));
  }
  if (file.type && !file.type.startsWith("image/")) {
    return Promise.reject(
      new Error("Choose a photo, not another kind of file."),
    );
  }
  if (file.size > MAX_FILE_BYTES) {
    return Promise.reject(
      new Error("That photo is over 20 MB. Pick a smaller one."),
    );
  }

  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();

    image.onload = () => {
      URL.revokeObjectURL(url);
      if (image.width < 2 || image.height < 2) {
        reject(new Error("That photo is too small to read. Try another one."));
        return;
      }
      if (image.width * image.height > MAX_PIXELS) {
        reject(new Error("That photo is too large. Try a smaller one."));
        return;
      }
      const scale = Math.min(1, MAX_EDGE / Math.max(image.width, image.height));
      const width = Math.max(1, Math.round(image.width * scale));
      const height = Math.max(1, Math.round(image.height * scale));
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext("2d");
      if (!context) {
        reject(new Error("This browser couldn't read that photo."));
        return;
      }
      let dataUrl = "";
      try {
        context.drawImage(image, 0, 0, width, height);
        dataUrl = canvas.toDataURL("image/jpeg", JPEG_QUALITY);
      } catch {
        reject(new Error("That photo is too large. Try a smaller one."));
        return;
      }
      if (!dataUrl.startsWith("data:image/jpeg") || dataUrl.length > MAX_DATA_URL_CHARS) {
        reject(new Error("That photo is too large. Try a smaller one."));
        return;
      }
      resolve(dataUrl);
    };

    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Couldn't open that photo. Try a JPEG or PNG."));
    };

    image.src = url;
  });
}
