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

  return decode(file).then((source) => {
    try {
      return drawScaled(source.image, source.width, source.height, 0);
    } finally {
      source.release();
    }
  });
}

/** Turns a stored photo a quarter turn clockwise. */
export function rotateDataUrl(dataUrl: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => {
      try {
        resolve(drawScaled(image, image.naturalWidth, image.naturalHeight, 90));
      } catch (error) {
        reject(error);
      }
    };
    image.onerror = () => reject(new Error("Couldn't turn that photo. Try again."));
    image.src = dataUrl;
  });
}

type Decoded = {
  image: CanvasImageSource;
  width: number;
  height: number;
  release: () => void;
};

// Phone photos store their rotation in EXIF. createImageBitmap with
// imageOrientation "from-image" applies it, so the garment stands upright.
async function decode(file: File): Promise<Decoded> {
  if (typeof createImageBitmap === "function") {
    try {
      const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
      return {
        image: bitmap,
        width: bitmap.width,
        height: bitmap.height,
        release: () => bitmap.close(),
      };
    } catch {
      // Fall back to an <img>, which also follows EXIF in current browsers.
    }
  }
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.style.imageOrientation = "from-image";
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve({
        image,
        width: image.naturalWidth,
        height: image.naturalHeight,
        release: () => {},
      });
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Couldn't open that photo. Try a JPEG or PNG."));
    };
    image.src = url;
  });
}

function drawScaled(
  image: CanvasImageSource,
  sourceWidth: number,
  sourceHeight: number,
  turn: 0 | 90,
): string {
  if (sourceWidth < 2 || sourceHeight < 2) {
    throw new Error("That photo is too small to read. Try another one.");
  }
  if (sourceWidth * sourceHeight > MAX_PIXELS) {
    throw new Error("That photo is too large. Try a smaller one.");
  }
  const scale = Math.min(1, MAX_EDGE / Math.max(sourceWidth, sourceHeight));
  const width = Math.max(1, Math.round(sourceWidth * scale));
  const height = Math.max(1, Math.round(sourceHeight * scale));
  const canvas = document.createElement("canvas");
  canvas.width = turn === 90 ? height : width;
  canvas.height = turn === 90 ? width : height;
  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error("This browser couldn't read that photo.");
  }
  let dataUrl = "";
  try {
    if (turn === 90) {
      context.translate(height, 0);
      context.rotate(Math.PI / 2);
    }
    context.drawImage(image, 0, 0, width, height);
    dataUrl = canvas.toDataURL("image/jpeg", JPEG_QUALITY);
  } catch {
    throw new Error("That photo is too large. Try a smaller one.");
  }
  if (!dataUrl.startsWith("data:image/jpeg") || dataUrl.length > MAX_DATA_URL_CHARS) {
    throw new Error("That photo is too large. Try a smaller one.");
  }
  return dataUrl;
}
