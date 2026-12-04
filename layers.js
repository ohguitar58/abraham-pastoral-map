/* Basemap: Esri Charted Territory (public style, no API key), patched like the Hosea map.
   Neutral-labeling patch (this map): boundary lines, country/province labels and disputed
   labels and the Colormap tint (colors differ by country) are removed from the style so no borders or state names are drawn. */
var HIDE_SOURCE_LAYERS = ['Boundary line','Admin0 point','Admin1 area/label','Admin2 area/label','Disputed label point','Continent','Graticule','Graticule/label','Colormap'];

/* Optional satellite basemap (Esri World Imagery, raster, free with attribution) +
   labels-only overlay built from the same neutral-filtered vector style:
   only symbol layers with text, still excluding boundary/admin/disputed layers. */
var lyr_Imagery = new ol.layer.Tile({
  source: new ol.source.XYZ({
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    maxZoom: 19,
    attributions: 'Imagery: Powered by Esri &middot; &copy; Esri, Maxar, Earthstar Geographics and the GIS User Community'
  }),
  visible: false, title: 'Satellite (Esri World Imagery)'
});
/* Hybrid reference overlay for the satellite view: country boundaries + place names (his choice).
   Esri World Boundaries and Places reference service, free with the same Esri attribution. */
var lyr_Hybrid = new ol.layer.Tile({
  source: new ol.source.XYZ({
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',
    attributions: 'Reference: Esri &middot; World Boundaries and Places'
  }),
  visible: false, title: 'Hybrid reference (borders + places)'
});
var lyr_Base = new ol.layer.VectorTile({declutter: true, title: 'Charted Territory (Esri)'});
var basemapReady = fetch('https://www.arcgis.com/sharing/rest/content/items/1c365daf37a744fbad748b67aa69dac8/resources/styles/root.json')
  .then(function (r) { return r.json(); })
  .then(function (style) {
    Object.keys(style.sources || {}).forEach(function (k) {
      var src = style.sources[k];
      delete src.url;
      src.tiles = ['https://basemaps.arcgis.com/arcgis/rest/services/World_Basemap_v2/VectorTileServer/tile/{z}/{y}/{x}.pbf'];
    });
    style.layers = style.layers.filter(function (l) { return HIDE_SOURCE_LAYERS.indexOf(l['source-layer']) < 0; });
    return olms.applyStyle(lyr_Base, style, 'esri');
  })
  .then(function () {
    var s = lyr_Base.getSource();
    if (s && s.setAttributions) s.setAttributions('Powered by Esri &middot; &copy; Esri and its data providers');
  });
