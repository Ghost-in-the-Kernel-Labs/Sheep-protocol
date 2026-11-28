// The map page's script (SH-016): the states' outlines from the forum's own file and a mark for each site the page
// lists, each mark a link to its site's page. It asks no other host for anything and passes no HTML to Leaflet.
const map = L.map('map').setView([39.5, -98.35], 4);
fetch('/assets/states.geojson')
  .then((response) => response.json())
  .then((outlines) => L.geoJSON(outlines, { style: { color: '#555', weight: 1, fillOpacity: 0.05 } }).addTo(map));
for (const item of document.querySelectorAll('#sites li[data-latitude]')) {
  const link = item.querySelector('a');
  const point = [Number(item.dataset.latitude) / 1e6, Number(item.dataset.longitude) / 1e6];
  const mark = L.circleMarker(point, { radius: 6, color: '#2b6a3a' }).addTo(map);
  const label = document.createElement('span');
  label.textContent = link.textContent;
  mark.bindTooltip(label);
  mark.on('click', () => window.location.assign(link.getAttribute('href')));
}
