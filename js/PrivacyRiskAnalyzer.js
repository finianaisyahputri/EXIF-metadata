class PrivacyRiskAnalyzer {
  constructor() {
    this.weights = {
      gps: 50,
      device: 20,
      date: 15,
      software: 15
    };
  }

  analyze(data) {
    let score = 0;
    const findings = [];
    const summary = {
      gps: null,
      device: null,
      date: null,
      software: null
    };

    const hasGPS = data &&
      typeof data.latitude === 'number' && !Number.isNaN(data.latitude) &&
      typeof data.longitude === 'number' && !Number.isNaN(data.longitude);

    const hasDevice = data && (data.Make || data.Model);
    const hasDate = data && (data.DateTimeOriginal || data.CreateDate || data.ModifyDate);
    const hasSoftware = data && data.Software;

    if (hasGPS) {
      score += this.weights.gps;
      summary.gps = { lat: data.latitude, lon: data.longitude };
      findings.push('Koordinat GPS terdeteksi — berisiko membocorkan lokasi pengambilan foto.');
    }

    if (hasDevice) {
      score += this.weights.device;
      summary.device = `${data.Make || ''} ${data.Model || ''}`.trim();
      findings.push(`Identitas perangkat terdeteksi (${summary.device}).`);
    }

    if (hasDate) {
      score += this.weights.date;
      summary.date = String(data.DateTimeOriginal || data.CreateDate || data.ModifyDate);
      findings.push('Waktu pengambilan/modifikasi foto terdeteksi.');
    }

    if (hasSoftware) {
      score += this.weights.software;
      summary.software = String(data.Software);
      findings.push(`Software/OS terdeteksi (${summary.software}).`);
    }

    let level = 'RENDAH';
    let cssClass = 'risk-low';
    if (score >= 50) {
      level = 'TINGGI';
      cssClass = 'risk-high';
    } else if (score >= 20) {
      level = 'SEDANG';
      cssClass = 'risk-med';
    }

    return { score, level, cssClass, findings, summary };
  }
}