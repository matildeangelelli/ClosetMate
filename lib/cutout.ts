export async function cutoutToDataUrl(source: string): Promise<string> {
  try {
    const { removeBackground } = await import("@imgly/background-removal");
    const blob = await withTimeout(
      removeBackground(source, {
        model: "isnet_quint8",
        device: "cpu",
        output: { format: "image/png", quality: 0.8 },
      }),
      30000,
    );
    const url = await blobToDataUrl(blob);
    return url.startsWith("data:image/") ? url : source;
  } catch {
    return source;
  }
}

function withTimeout<T>(work: Promise<T>, ms: number) {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("timeout")), ms);
    work.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error: unknown) => {
        clearTimeout(timer);
        reject(error);
      },
    );
  });
}

function blobToDataUrl(blob: Blob) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}
