/* Basemap: Esri Charted Territory (public style, no API key), patched like the Hosea map.
   Neutral-labeling patch (this map): boundary lines, country/province labels and disputed
   labels and the Colormap tint (colors differ by country) are removed from the style so no borders or state names are drawn. */
var HIDE_SOURCE_LAYERS = ['Boundary line','Admin0 point','Admin1 area/label','Admin2 area/label','Disputed label point','Continent','Graticule','Graticule/label','Colormap'];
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
