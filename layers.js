/* Basemap: Esri Charted Territory (public style, no API key), used UNPATCHED - the same style
   and tiles as his jezreel3-map (Necho march map). Jonathan's decision (2026-12-03, Slack C0CH86QMSGK):
   show the basemap with country borders and names like that map. Note: this labels the whole area
   incl. the West Bank as ISRAEL, shows the Gaza Strip label, admin names, graticule and country tints. */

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
    return olms.applyStyle(lyr_Base, style, 'esri');
  })
  .then(function () {
    var s = lyr_Base.getSource();
    if (s && s.setAttributions) s.setAttributions('Powered by Esri &middot; &copy; Esri and its data providers');
  });
