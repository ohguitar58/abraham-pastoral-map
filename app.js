var fmt = new ol.format.GeoJSON();
var proj = {dataProjection: 'EPSG:4326', featureProjection: 'EPSG:3857'};
var COLORS = ['rgba(254,240,170,0.38)','rgba(253,208,120,0.42)','rgba(244,160,80,0.46)','rgba(214,100,50,0.5)','rgba(150,50,40,0.55)'];
var CLS_LABEL = ['1-10','10-30','30-80','80-150','150+'];
var BLUE = 'rgba(37,99,235,1)', ORANGE = 'rgba(217,119,6,1)', GREEN = 'rgba(21,94,60,1)';

var lyr_Density = new ol.layer.Vector({
  source: new ol.source.Vector({features: fmt.readFeatures(json_Glw4Density, proj)}),
  style: function (f) { return new ol.style.Style({fill: new ol.style.Fill({color: COLORS[f.get('cls')]})}); },
  interactive: false
});
var all = fmt.readFeatures(json_Features, proj);
function kind(k) { return all.filter(function (f) { return f.get('kind') === k; }); }
function textStyle(txt, color, off, size, offx) {
  return new ol.style.Text({text: txt, font: (size || 13) + "px 'Noto Sans KR','Noto Sans CJK KR',sans-serif", fill: new ol.style.Fill({color: color || '#172033'}),
    stroke: new ol.style.Stroke({color: '#fff', width: 3.5}), offsetY: off || 0, offsetX: offx || 0, textAlign: 'center', overflow: true});
}
var lyr_Regions = new ol.layer.Vector({
  source: new ol.source.Vector({features: kind('region')}),
  style: function (f) { return new ol.style.Style({
    stroke: new ol.style.Stroke({color: GREEN, width: 2.5, lineDash: [8, 6]}),
    fill: new ol.style.Fill({color: 'rgba(21,94,60,0.06)'}), text: textStyle(f.get('label'), GREEN, f.get('name').indexOf('요르단') === 0 ? -40 : (f.get('name').indexOf('네게브') === 0 ? 34 : 0), 13, f.get('name').indexOf('요르단') === 0 ? 135 : 0)}); }
});
var lyr_Lot = new ol.layer.Vector({
  source: new ol.source.Vector({features: kind('lot_region').concat(kind('sodom'))}),
  style: function (f) {
    var sod = f.get('kind') === 'sodom';
    return new ol.style.Style({
      stroke: new ol.style.Stroke({color: ORANGE, width: sod ? 2 : 2.5, lineDash: sod ? [2, 7] : [8, 5], lineCap: 'round'}),
      fill: new ol.style.Fill({color: sod ? 'rgba(217,119,6,0.10)' : 'rgba(217,119,6,0.16)'}),
      text: textStyle(f.get('label'), '#9a4f00', sod ? 70 : 0, 12, sod ? 0 : 110)});
  }
});
var lyr_Line = new ol.layer.Vector({
  source: new ol.source.Vector({features: kind('line')}),
  style: function (f) { return new ol.style.Style({
    stroke: new ol.style.Stroke({color: '#475569', width: 3, lineDash: [10, 7]}),
    text: new ol.style.Text({text: f.get('label'), placement: 'line', font: "12.5px 'Noto Sans KR','Noto Sans CJK KR',sans-serif", fill: new ol.style.Fill({color: '#334155'}), stroke: new ol.style.Stroke({color: '#fff', width: 3.5}), overflow: true, textBaseline: 'bottom', offsetY: -2, maxAngle: 0.6})}); }
});
var pointSrc = new ol.source.Vector({features: kind('abraham')});
var lyr_Points = new ol.layer.Vector({source: pointSrc, style: function (f) {
  return new ol.style.Style({image: new ol.style.Circle({radius: 8, fill: new ol.style.Fill({color: BLUE}), stroke: new ol.style.Stroke({color: '#fff', width: 2})})});
}});
var lyr_PointLabels = new ol.layer.Vector({source: pointSrc, declutter: true, interactive: false, style: function (f) {
  var n = f.get('name'), t = textStyle(f.get('label'), '#172033', -20, 14);
  if (n.indexOf('브엘세바') === 0) t.setOffsetY(22);
  if (n.indexOf('마므레') === 0) { t.setTextAlign('left'); t.setOffsetX(12); t.setOffsetY(-6); }
  if (n.indexOf('그랄') === 0) { t.setTextAlign('right'); t.setOffsetX(-12); t.setOffsetY(-14); }
  if (n.indexOf('헤브론') === 0) { t.setTextAlign('right'); t.setOffsetX(-12); t.setOffsetY(8); }
  return new ol.style.Style({text: t});
}});

var DATA_EXT = ol.proj.transformExtent([33.8, 29.4, 37.6, 33.6], 'EPSG:4326', 'EPSG:3857');
var view = new ol.View({center: ol.proj.fromLonLat([35.2, 31.95]), zoom: 8});
var map = new ol.Map({target: 'map', layers: [lyr_Base, lyr_Density, lyr_Regions, lyr_Lot, lyr_Line, lyr_Points, lyr_PointLabels], view: view,
  controls: ol.control.defaults.defaults({attribution: false})});
var EXTENT = ol.proj.transformExtent([34.0, 30.4, 36.5, 33.55], 'EPSG:4326', 'EPSG:3857');
function fit() { view.fit(EXTENT, {size: map.getSize()}); }
fit();

// legend
var lg = '<div class="t">장소 / Places</div>' +
 '<div class="i"><span class="dot" style="background:' + BLUE + '"></span>아브라함 Abraham</div>' +
 '<div class="i"><span class="sw" style="background:rgba(217,119,6,.18);border:2px dashed ' + ORANGE + '"></span>롯 Lot</div>' +
 '<div class="i"><span class="sw" style="background:rgba(21,94,60,.08);border:2px dashed ' + GREEN + '"></span>오늘 목축이 이어지는 곳 / Herding today</div>' +
 '<div class="i"><span class="ln" style="border-top:3px dashed #475569"></span>설교에 나온 부분 / Part in the sermon</div>' +
 '<div class="t"><label><input type="checkbox" id="chkDensity" checked> 양과 염소 밀도(모델 추정) / Sheep and goat density (model estimate)</label></div>';
for (var i = 0; i < 5; i++) lg += '<div class="i"><span class="sw" style="background:' + COLORS[i] + '"></span>' + CLS_LABEL[i] + ' /km²</div>';
lg += '<div><small>방목지 경계가 아닙니다. 상업 농장의 양과 염소도 포함합니다. / Not grazing boundaries; includes commercial farms. 약 10 km 격자 / ~10 km grid.</small></div>';
document.getElementById('legend-body').innerHTML = lg;
if (window.matchMedia('(max-width:650px)').matches) document.getElementById('legend').removeAttribute('open');
document.getElementById('chkDensity').addEventListener('change', function (e) { lyr_Density.setVisible(e.target.checked); });

// popup
var pop = document.getElementById('popup'), popc = document.getElementById('popup-content');
var overlay = new ol.Overlay({element: pop, autoPan: {animation: {duration: 0}, margin: 20}, positioning: 'bottom-center', offset: [0, -14]});
pop.style.left = '0'; pop.style.display = 'block'; overlay.setElement(pop);
map.addOverlay(overlay);
pop.style.left = '-120px';
function show(f, coord) {
  popc.innerHTML = '<h3>' + f.get('name') + '</h3>' + f.get('html');
  overlay.setPosition(coord);
}
map.on('singleclick', function (e) {
  var hit = null;
  map.forEachFeatureAtPixel(e.pixel, function (f, l) { if (!hit && l && l !== lyr_PointLabels) hit = f; }, {layerFilter: function (l) { return l !== lyr_Density && l !== lyr_PointLabels && l !== lyr_Base; }, hitTolerance: 6});
  if (!hit) { overlay.setPosition(undefined); return; }
  show(hit, hit.getGeometry().getType() === 'Point' ? hit.getGeometry().getCoordinates() : e.coordinate);
});
document.getElementById('popup-closer').addEventListener('click', function (e) { e.preventDefault(); overlay.setPosition(undefined); });
map.on('pointermove', function (e) { map.getTargetElement().style.cursor = map.hasFeatureAtPixel(e.pixel, {layerFilter: function (l) { return l !== lyr_Density && l !== lyr_PointLabels && l !== lyr_Base; }}) ? 'pointer' : ''; });

window.addEventListener('load', function () { map.updateSize(); fit(); });
// ?open=<name prefix> opens that popup (for testing and for deep links)
(function () {
  var m = /[?&]open=([^&]+)/.exec(location.search);
  if (!m) return;
  var q = decodeURIComponent(m[1]);
  var z = /[?&]zoom=([\d.]+)/.exec(location.search);
  all.forEach(function (f) {
    if (f.get('name').indexOf(q) === 0) {
      var c = f.getGeometry().getType() === 'Point' ? f.getGeometry().getCoordinates() : ol.extent.getCenter(f.getGeometry().getExtent());
      if (z) { view.setCenter(c); view.setZoom(parseFloat(z[1])); }
      show(f, c);
    }
  });
})();
