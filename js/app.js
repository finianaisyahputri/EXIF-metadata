class ExifAnalyzerApp {
  constructor() {
    this.parser = new ExifParser();
    this.analyzer = new PrivacyRiskAnalyzer();
    this.mapRenderer = new MapRenderer('map');
    this.sanitizer = new ImageSanitizer();

    this.currentFile = null;
    this.dom = {
      fileInput: document.getElementById('fileInput'),
      loadingStatus: document.getElementById('loadingStatus'),
      resultSection: document.getElementById('resultSection'),
      previewImg: document.getElementById('previewImg'),
      fileInfoBody: document.getElementById('fileInfoBody'),
      riskBox: document.getElementById('riskBox'),
      summaryExifBody: document.getElementById('summaryExifBody'),
      allExifContainer: document.getElementById('allExifContainer'),
      downloadCleanBtn: document.getElementById('downloadCleanBtn')
    };

    this.initEvents();
  }

  initEvents() {
    this.dom.fileInput.addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      await this.processFile(file);
    });

    this.dom.downloadCleanBtn.addEventListener('click', () => {
      if (!this.currentFile || !this.dom.previewImg.src) return;
      this.sanitizer.downloadCleanImage(this.dom.previewImg.src, this.currentFile.name);
    });
  }

  async processFile(file) {
    this.currentFile = file;
    this.setLoading(true, 'Memproses foto dan mengekstrak metadata EXIF...');
    this.dom.resultSection.classList.add('hidden');

    const exifData = await this.parser.parse(file);
    const displayBlob = await this.parser.preparePreviewBlob(file, (msg) => {
      this.dom.loadingStatus.textContent = msg;
    });
    this.dom.previewImg.src = URL.createObjectURL(displayBlob);

    this.renderFileInfo(file);
    const result = this.analyzer.analyze(exifData);
    this.renderRiskAnalysis(result);
    this.renderAllExif(exifData);

    this.setLoading(false);
    this.dom.resultSection.classList.remove('hidden');
  }

  setLoading(isLoading, message = '') {
    if (isLoading) {
      this.dom.loadingStatus.textContent = message;
      this.dom.loadingStatus.classList.remove('hidden');
    } else {
      this.dom.loadingStatus.classList.add('hidden');
    }
  }

  renderFileInfo(file) {
    const isHeic = this.parser.isHeicFile(file);
    this.dom.fileInfoBody.innerHTML = `
      <tr><th>Nama File</th><td>${file.name}</td></tr>
      <tr><th>Tipe MIME</th><td>${file.type || (isHeic ? 'image/heic' : 'Tidak diketahui')}</td></tr>
      <tr><th>Ukuran File</th><td>${(file.size / 1024).toFixed(2)} KB</td></tr>
    `;
  }

  renderRiskAnalysis({ score, level, cssClass, findings, summary }) {
    this.dom.riskBox.className = `risk-box ${cssClass}`;
    this.dom.riskBox.innerHTML = `
      <div class="risk-title">Tingkat Risiko Privasi: ${level} (Skor: ${score}/100)</div>
      ${findings.length > 0
        ? `<ul class="risk-list">${findings.map((f) => `<li>${f}</li>`).join('')}</ul>`
        : `<p style="font-size:0.86rem;">Tidak ditemukan metadata sensitif.</p>`
      }
    `;

    const gpsCell = summary.gps
      ? `${summary.gps.lat.toFixed(6)}, ${summary.gps.lon.toFixed(6)}`
      : `<span class="empty-msg">Tidak ditemukan</span>`;

    if (summary.gps) {
      this.mapRenderer.show(summary.gps.lat, summary.gps.lon);
    } else {
      this.mapRenderer.hide();
    }

    this.dom.summaryExifBody.innerHTML = `
      <tr><th>Lokasi GPS</th><td>${gpsCell}</td></tr>
      <tr><th>Perangkat / Kamera</th><td>${summary.device || '<span class="empty-msg">Tidak ditemukan</span>'}</td></tr>
      <tr><th>Tanggal & Waktu</th><td>${summary.date || '<span class="empty-msg">Tidak ditemukan</span>'}</td></tr>
      <tr><th>Software / OS</th><td>${summary.software || '<span class="empty-msg">Tidak ditemukan</span>'}</td></tr>
    `;
  }

  renderAllExif(data) {
    if (!data || Object.keys(data).length === 0) {
      this.dom.allExifContainer.innerHTML = '<p class="empty-msg">Tidak ada metadata EXIF yang tersimpan pada gambar ini.</p>';
      return;
    }

    const rows = Object.entries(data)
      .filter(([_, val]) => val !== undefined && val !== null && typeof val !== 'object')
      .map(([key, val]) => `<tr><th>${key}</th><td>${String(val)}</td></tr>`)
      .join('');

    this.dom.allExifContainer.innerHTML = `<table class="data-table"><tbody>${rows || '<tr><td colspan="2" class="empty-msg">Tidak ada tag teks yang dapat ditampilkan.</td></tr>'}</tbody></table>`;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new ExifAnalyzerApp();
});