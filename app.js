// Initialize map with Bay Area center
const map = L.map('map').setView([37.65, -122.1], 10);

// Add OpenStreetMap tiles with improved styling
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
  maxZoom: 18,
  attribution: '© OpenStreetMap contributors',
  className: 'map-tiles'
}).addTo(map);

// Initialize marker cluster group
const clusters = L.markerClusterGroup({
  maxClusterRadius: 60,
  disableClusteringAtZoom: 16
});

// Fetch and process trails data
fetch("trails.json")
  .then(r => r.json())
  .then(trails => {
    
    // Render function to filter and display trails
    function render() {
      clusters.clearLayers();

      const maxDist = parseFloat(document.getElementById("distance").value);
      const maxElev = parseFloat(document.getElementById("elevation").value);
      const search = document.getElementById("search").value.toLowerCase();

      // Update displayed values
      document.getElementById("distance-value").textContent = maxDist;
      document.getElementById("elevation-value").textContent = maxElev;

      let visibleCount = 0;

      trails.forEach(t => {
        // Apply filters
        if (t.distance <= maxDist && t.elevation <= maxElev) {
          if (search && !t.name.toLowerCase().includes(search)) return;

          visibleCount++;

          // Create marker with custom icon
          const marker = L.marker([t.lat, t.lon], {
            title: t.name
          });

          // Create popup content with improved styling
          const popupContent = `
            <div class="trail-popup">
              <h3 class="trail-name">${escapeHtml(t.name)}</h3>
              <div class="trail-details">
                <div class="detail-item">
                  <span class="detail-icon">📏</span>
                  <span class="detail-label">Distance:</span>
                  <span class="detail-value">${t.distance} mi</span>
                </div>
                <div class="detail-item">
                  <span class="detail-icon">⛰️</span>
                  <span class="detail-label">Elevation:</span>
                  <span class="detail-value">${t.elevation} ft</span>
                </div>
                <div class="detail-item">
                  <span class="detail-icon">⭐</span>
                  <span class="detail-label">Kid Rating:</span>
                  <span class="detail-value">${t.kid}/5</span>
                </div>
              </div>
              <div class="trail-amenities">
                <div class="amenity">
                  <span class="amenity-icon">☕</span>
                  <span class="amenity-text">${escapeHtml(t.coffee)}</span>
                </div>
                <div class="amenity">
                  <span class="amenity-icon">🥙</span>
                  <span class="amenity-text">${escapeHtml(t.halal)}</span>
                </div>
              </div>
              <a href="${t.alltrails}" target="_blank" rel="noopener noreferrer" class="alltrails-link">
                View on AllTrails →
              </a>
            </div>
          `;

          marker.bindPopup(popupContent, {
            maxWidth: 280,
            className: 'custom-popup'
          });

          clusters.addLayer(marker);
        }
      });

      // Add cluster group to map
      map.addLayer(clusters);
    }

    // Initial render
    render();

    // Event listeners for filters
    document.getElementById("distance").addEventListener('input', render);
    document.getElementById("elevation").addEventListener('input', render);
    document.getElementById("search").addEventListener('input', render);

    // Mobile menu toggle functionality
    const mobileMenuToggle = document.getElementById("mobile-menu-toggle");
    const panel = document.querySelector(".panel");

    if (mobileMenuToggle) {
      mobileMenuToggle.addEventListener('click', () => {
        const isActive = panel.classList.toggle('active');
        mobileMenuToggle.setAttribute('aria-expanded', isActive);
      });

      // Close menu when clicking on filters (for better UX)
      const filterInputs = panel.querySelectorAll('input');
      filterInputs.forEach(input => {
        input.addEventListener('change', () => {
          if (window.innerWidth <= 768) {
            panel.classList.remove('active');
            mobileMenuToggle.setAttribute('aria-expanded', false);
          }
        });
      });

      // Close menu when clicking outside
      document.addEventListener('click', (e) => {
        if (!panel.contains(e.target) && !mobileMenuToggle.contains(e.target)) {
          if (window.innerWidth <= 768) {
            panel.classList.remove('active');
            mobileMenuToggle.setAttribute('aria-expanded', false);
          }
        }
      });
    }

    // Handle window resize
    window.addEventListener('resize', () => {
      if (window.innerWidth > 768) {
        panel.classList.remove('active');
        if (mobileMenuToggle) {
          mobileMenuToggle.setAttribute('aria-expanded', false);
        }
      }
    });
  })
  .catch(error => {
    console.error('Error loading trails data:', error);
    alert('Error loading trails data. Please refresh the page.');
  });

// Utility function to escape HTML and prevent XSS
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// Responsive map container handling
function handleMapResize() {
  map.invalidateSize();
}

// Debounce resize events
let resizeTimeout;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimeout);
  resizeTimeout = setTimeout(handleMapResize, 250);
});
