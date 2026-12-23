class ImageSanitizer {
  downloadCleanImage(imageSrc, originalFileName) {
    if (!imageSrc || !originalFileName) return;
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      ctx.drawImage(img, 0, 0);

      const cleanDataUrl = canvas.toDataURL('image/jpeg', 0.92);
      const link = document.createElement('a');
      link.href = cleanDataUrl;
      link.download = `CLEAN_${originalFileName.replace(/\.[^/.]+$/, '')}.jpg`;
      link.click();
    };
    img.src = imageSrc;
  }
}