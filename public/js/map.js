const map = L.map("map").setView(
    [coordinates[1], coordinates[0]],
    12
);

L.tileLayer(
    "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
    {
        attribution:
            '&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a> contributors &copy; CARTO',
    }
).addTo(map);
const marker = L.marker([
    coordinates[1],
    coordinates[0]
]).addTo(map);

marker.bindPopup(`
<b>${listingTitle}</b><br>
${listingLocation}
`).openPopup();