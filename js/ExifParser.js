class ExifParser {
  isHeicFile(file) {
    return /\.heic$|\.heif$/i.test(file.name) ||
           file.type === 'image/heic' ||
           file.type === 'image/heif';
  }

  async parse(file) {
    try {
      return await exifr.parse(file, {
        tiff: true,
        exif: true,
        gps: true,
        xmp: true
      });
    } catch (err) {
      console.error('Gagal membaca EXIF:', err);
      return null;
    }
  }

  async preparePreviewBlob(file, onStatus) {
    if (!this.isHeicFile(file)) return file;
    if (onStatus) onStatus('Mengonversi preview HEIC ke JPG di browser...');
    try {
      const converted = await heic2any({
        blob: file,
        toType: 'image/jpeg',
        quality: 0.9
      });
      return Array.isArray(converted) ? converted[0] : converted;
    } catch (err) {
      console.error('Gagal konversi preview HEIC:', err);
      return file;
    }
  }
}