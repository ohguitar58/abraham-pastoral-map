var fmt = new ol.format.GeoJSON();
var proj = {dataProjection: 'EPSG:4326', featureProjection: 'EPSG:3857'};
var COLORS = ['rgba(230,230,230,0.25)','rgba(190,190,190,0.30)','rgba(150,150,150,0.36)','rgba(105,105,105,0.42)','rgba(60,60,60,0.48)'];
var CLS_LABEL = ['1-10','10-30','30-80','80-150','150+'];
var RED = 'rgba(220,38,38,1)', BLACK = 'rgba(17,24,39,1)', ORANGE = 'rgba(217,119,6,1)', LOT_BORDER = 'rgba(180,83,9,1)', GREEN = 'rgba(21,94,60,1)';

var lyr_Density = new ol.layer.Vector({
  source: new ol.source.Vector({features: fmt.readFeatures(json_Glw4Density, proj)}),
  style: function (f) { return new ol.style.Style({fill: new ol.style.Fill({color: COLORS[Math.min(f.get('cls'), 4)]})}); },
  interactive: false
});
var all = fmt.readFeatures(json_Features, proj);
function kind(k) { return all.filter(function (f) { return f.get('kind') === k; }); }
function textStyle(txt, color, off, size, offx) {
  return new ol.style.Text({text: txt, font: (size || 13) + "px 'Noto Sans KR','Noto Sans CJK KR',sans-serif", fill: new ol.style.Fill({color: color || '#172033'}),
    stroke: new ol.style.Stroke({color: '#fff', width: 3.5}), offsetY: off || 0, offsetX: offx || 0, textAlign: 'center', overflow: true});
}
/* Lot's Jordan plain and Sodom: identical styling; only the border differs (Lot solid, Sodom dashed). */
var lyr_Lot = new ol.layer.Vector({
  source: new ol.source.Vector({features: kind('lot_region').concat(kind('sodom'))}),
  style: function (f) {
    var sod = f.get('kind') === 'sodom';
    return new ol.style.Style({
      stroke: new ol.style.Stroke({color: LOT_BORDER, width: 3.5, lineDash: sod ? [12, 6] : null, lineCap: 'round'}),
      fill: new ol.style.Fill({color: 'rgba(217,119,6,0.34)'}),
      text: textStyle(f.get('label'), '#92400e', sod ? 70 : 0, 13.5, sod ? 0 : 110)});
  }
});
var lyr_Line = new ol.layer.Vector({
  source: new ol.source.Vector({features: kind('line')}),
  style: function (f) {
    var st = arrowStyles(f, '#475569', '#334155', 3, [10, 7]);
    st[0].setText(new ol.style.Text({text: f.get('label'), placement: 'line', font: "12.5px 'Noto Sans KR','Noto Sans CJK KR',sans-serif", fill: new ol.style.Fill({color: '#334155'}), stroke: new ol.style.Stroke({color: '#fff', width: 3.5}), overflow: true, textBaseline: 'bottom', offsetY: -2, maxAngle: 0.6}));
    return st; }
});
/* Arrow style matched to the Necho march map (jezreel3-map): triangle RegularShape,
   same color as the line with a darker edge, one mid-segment plus one near the end of the last leg. */
function triArrow(pt, ang, color, edge, r) {
  return new ol.style.Style({geometry: new ol.geom.Point(pt),
    image: new ol.style.RegularShape({points: 3, radius: r || 9, rotation: Math.PI / 2 - ang,
      fill: new ol.style.Fill({color: color}), stroke: new ol.style.Stroke({color: edge, width: 1.2})})});
}
function arrowStyles(f, color, edge, width, dash) {
  var styles = [new ol.style.Style({stroke: new ol.style.Stroke({color: color, width: width, lineDash: dash})})];
  var g = f.getGeometry();
  var geoms = g.getType() === 'MultiLineString' ? g.getLineStrings() : [g];
  geoms.forEach(function (ls) {
    var c = ls.getCoordinates();
    for (var i = 1; i < c.length; i++) {
      var a = c[i - 1], b = c[i];
      var dx = b[0] - a[0], dy = b[1] - a[1];
      var len = Math.sqrt(dx * dx + dy * dy);
      if (len < 22000) continue;
      var ang = Math.atan2(dy, dx);
      var mid = (i === c.length - 1) ? [b[0] - dx * 0.1, b[1] - dy * 0.1] : [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      styles.push(triArrow(mid, ang, color, edge, 9));
    }
  });
  return styles;
}
var ROUTE_COLOR = 'rgba(185,28,28,0.97)', ROUTE_EDGE = 'rgba(127,29,29,1)';
var lyr_Route = new ol.layer.Vector({
  source: new ol.source.Vector({features: kind('route')}),
  style: function (f) { return [new ol.style.Style({stroke: new ol.style.Stroke({color: 'rgba(255,255,255,0.85)', width: 6.5})})].concat(arrowStyles(f, ROUTE_COLOR, ROUTE_EDGE, 3.5, [12, 9])); },
  interactive: false
});
var pointSrc = new ol.source.Vector({features: kind('herd').concat(kind('journey'))});
var lyr_Points = new ol.layer.Vector({source: pointSrc, style: function (f) {
  var herd = f.get('kind') === 'herd';
  var circle = new ol.style.Style({image: new ol.style.Circle({radius: 10, fill: new ol.style.Fill({color: herd ? RED : BLACK}), stroke: new ol.style.Stroke({color: herd ? '#7f1d1d' : '#000', width: 2.5})})});
  var num = new ol.style.Style({text: new ol.style.Text({text: String(f.get('n') || ''), font: "bold 11px 'Noto Sans KR','Noto Sans CJK KR',sans-serif", fill: new ol.style.Fill({color: '#fff'}), offsetY: 1})});
  return [circle, num];
}});
var lyr_PointLabels = new ol.layer.Vector({source: pointSrc, declutter: true, interactive: false, style: function (f) {
  var n = f.get('name'), t = textStyle(f.get('label'), '#172033', -24, 14);
  if (n.indexOf('브엘세바') === 0) t.setOffsetY(24);
  if (n.indexOf('마므레') === 0) { t.setTextAlign('left'); t.setOffsetX(12); t.setOffsetY(-6); }
  if (n.indexOf('그랄') === 0) { t.setTextAlign('right'); t.setOffsetX(-12); t.setOffsetY(-14); }
  if (n.indexOf('헤브론') === 0) { t.setTextAlign('right'); t.setOffsetX(-12); t.setOffsetY(8); }
  if (n.indexOf('우르') === 0) { t.setTextAlign('left'); t.setOffsetX(14); t.setOffsetY(6); }
  if (n.indexOf('하란') === 0) { t.setTextAlign('left'); t.setOffsetX(14); t.setOffsetY(4); }
  if (n.indexOf('애굽') === 0) { t.setOffsetY(18); }
  if (n.indexOf('살렘') === 0) { t.setTextAlign('left'); t.setOffsetX(14); t.setOffsetY(10); }
  if (n.indexOf('단') === 0) { t.setTextAlign('left'); t.setOffsetX(14); t.setOffsetY(-4); }
  return new ol.style.Style({text: t});
}});

var view = new ol.View({center: ol.proj.fromLonLat([35.2, 31.95]), zoom: 8});
var map = new ol.Map({target: 'map', layers: [lyr_Imagery, lyr_Base, lyr_Hybrid, lyr_Density, lyr_Lot, lyr_Route, lyr_Line, lyr_Points, lyr_PointLabels], view: view,
  controls: ol.control.defaults.defaults({attribution: false})});
var EXTENT = ol.proj.transformExtent([33.9, 30.3, 36.8, 33.75], 'EPSG:4326', 'EPSG:3857');
function fit() { var mob = window.matchMedia('(max-width:650px)').matches; view.fit(EXTENT, {size: map.getSize(), padding: mob ? [24, 16, 24, 16] : [30, 60, 40, 420]}); }
fit();

// legend
var lg = '<div class="t">장소 / Places</div>' +
 '<div class="i"><span class="dot" style="background:' + RED + '"></span>목축 지점(번호는 창세기 순서) / Herding stops (Genesis order)</div>' +
 '<div class="i"><span class="dot" style="background:' + BLACK + '"></span>다른 행보 지점 / Other journey stops</div>' +
 '<div class="i"><span class="ln" style="border-top:3px dashed rgba(185,28,28,.97)"></span>아브라함 이동 경로 / Abraham\'s journey route</div>' +
 '<div class="i"><span class="sw" style="background:rgba(217,119,6,.34);border:2.5px solid ' + LOT_BORDER + '"></span>롯이 택한 요단 지역 / Lot\'s Jordan plain</div>' +
 '<div class="i"><span class="sw" style="background:rgba(217,119,6,.34);border:2.5px dashed ' + LOT_BORDER + '"></span>소돔(위치 미확정) / Sodom (location uncertain)</div>' +
 '<div class="i"><span class="ln" style="border-top:3px dashed #475569"></span>설교에 나온 부분 / Part in the sermon</div>' +
 '<div class="t" style="display:flex;align-items:flex-start;gap:6px"><label style="flex:1"><input type="checkbox" id="chkDensity" checked> 양과 염소 밀도(모델 추정) / Sheep and goat density (model estimate)</label>' +
 '<button type="button" id="denToggle" aria-expanded="true" style="flex:none;border:1px solid #1d4ed8;background:#2563eb;color:#fff;font-weight:bold;border-radius:5px;padding:1px 9px;font-size:12px;cursor:pointer;line-height:20px;box-shadow:0 1px 2px rgba(0,0,0,.3)">▾ 접기</button></div>' +
 '<div id="denBody">';
for (var i = 0; i < 5; i++) lg += '<div class="i"><span class="sw" style="background:' + COLORS[i] + '"></span>' + CLS_LABEL[i] + ' /km²</div>';
lg += '<div><small>방목지 경계가 아닙니다. 상업 농장의 양과 염소도 포함합니다. / Not grazing boundaries; includes commercial farms. 약 10 km 격자 / ~10 km grid.</small></div>';
lg += '<div><small><b>현대 모델 추정치로 아브라함 시대와 다를 수 있습니다. / Modern model estimate; conditions in Abraham\'s time may have differed.</b></small></div>';
lg += '</div>';
lg += '<div class="t"><label><input type="checkbox" id="chkSat"> 위성 사진으로 보기 / Satellite imagery</label></div>';
document.getElementById('legend-body').innerHTML = lg;
if (window.matchMedia('(max-width:650px)').matches) document.getElementById('legend').removeAttribute('open');
document.getElementById('denToggle').addEventListener('click', function () {
  var body = document.getElementById('denBody'), hide = body.style.display !== 'none';
  body.style.display = hide ? 'none' : ''; this.textContent = hide ? '▸ 펼치기' : '▾ 접기'; this.setAttribute('aria-expanded', hide ? 'false' : 'true');
});
document.getElementById('chkDensity').addEventListener('change', function (e) { lyr_Density.setVisible(e.target.checked); });
function setSat(on) { lyr_Imagery.setVisible(on); lyr_Hybrid.setVisible(on); lyr_Base.setVisible(!on);
  document.getElementById('esri').innerHTML = on ? 'Powered by Esri &middot; Imagery &copy; Esri, Maxar, Earthstar Geographics and the GIS User Community' : 'Powered by Esri &middot; &copy; Esri and its data providers'; }
document.getElementById('chkSat').addEventListener('change', function (e) { setSat(e.target.checked); });
if (/[?&]sat=1/.test(location.search)) { document.getElementById('chkSat').checked = true; setSat(true); }

// popup
var pop = document.getElementById('popup'), popc = document.getElementById('popup-content');
var overlay = new ol.Overlay({element: pop, autoPan: {animation: {duration: 0}, margin: 20}, positioning: 'bottom-center', offset: [0, -14]});
pop.style.left = '0'; pop.style.display = 'block'; overlay.setElement(pop);
map.addOverlay(overlay);
pop.style.left = '-120px';
function show(f, coord) {
  var num = f.get('n'); var gmFramed = true; try { gmFramed = window.self !== window.top; } catch (e) { gmFramed = true; }
  var ph = f.get('html');
  if (gmFramed) { ph = ph.replace(/<p class="gm">[\s\S]*?<\/p>/g, '<p class="gm"><span class="pp-ref">전체 화면에서 열면 구글 지도로 볼 수 있습니다.<br>Open the map in a new tab to see this place on Google Maps.</span><br><a href="https://ohguitar58.github.io/abraham-pastoral-map/" target="_blank" rel="noopener">전체 화면으로 열기 / Open full screen</a></p>'); }
  popc.innerHTML = '<h3>' + (num ? num + '. ' : '') + f.get('name') + '</h3>' + ph;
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

window.addEventListener('load', function () { map.updateSize(); if (!/[?&]open=/.test(location.search)) fit(); });
if (!/[?&]open=/.test(location.search)) [800, 2000, 4000].forEach(function (ms) { setTimeout(function () { map.updateSize(); fit(); }, ms); });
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
