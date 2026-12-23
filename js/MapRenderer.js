class MapRenderer {
  constructor(elementId) {
    this.mapDiv = document.getElementById(elementId);
    this.mapInstance = null;
    this.markerInstance = null;
  }

  show(lat, lon) {
    this.mapDiv.style.display = 'block';
    setTimeout(() => {
      if (!this.mapInstance) {
        this.mapInstance = L.map(this.mapDiv.id).setView([lat, lon], 15);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '&copy; OpenStreetMap'
        }).addTo(this.mapInstance);
      } else {
        this.mapInstance.setView([lat, lon], 15);
      }

      if (this.markerInstance) {
        this.mapInstance.removeLayer(this.markerInstance);
      }
      this.markerInstance = L.marker([lat, lon])
        .addTo(this.mapInstance)
        .bindPopup('Lokasi Pengambilan Foto')
        .openPopup();

      this.mapInstance.invalidateSize();
    }, 150);
  }

  hide() {
    this.mapDiv.style.display = 'none';
  }
}