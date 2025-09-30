maptilersdk.config.apiKey = mapApi;

const map = new maptilersdk.Map({
    container: 'map',
    style: maptilersdk.MapStyle.STREETS,
    center: [
        listingData.geometry?.coordinates?.[0] || 81.53204,
        listingData.geometry?.coordinates?.[1] || 23.21494
    ],
    zoom: 12,
});

// Add a marker if coordinates exist
let marker;
if (listingData.geometry?.coordinates) {
    marker = new maptilersdk.Marker({ color: "red", draggable: false }) 
        .setLngLat(listingData.geometry.coordinates)
        .addTo(map);

    // Popup functionality like Airbnb
    const popup = new maptilersdk.Popup({ offset: 25 })
        .setHTML(`<h5>${listingData.title || "Your booking"}</h5><p>Exact location provided after booking!</p>`);
    marker.setPopup(popup).togglePopup(); 
}

// Optional: allow users to click to see other locations
map.on('click', (e) => {
    const coords = [e.lngLat.lng, e.lngLat.lat];
    
    //  show temporary marker and popup on click//
    const tempMarker = new maptilersdk.Marker({ color: "blue", draggable: true })
        .setLngLat(coords)
        .addTo(map);

    const tempPopup = new maptilersdk.Popup({ offset: 25 })
        .setHTML(`<p>Clicked Location</p>`);
    tempMarker.setPopup(tempPopup).togglePopup();

    console.log("Clicked Coordinates:", coords);
});




    