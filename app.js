const map = L.map('map').setView([37.65,-122.1],10);

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{
maxZoom:18
}).addTo(map);

const clusters = L.markerClusterGroup();

fetch("trails.json")
.then(r=>r.json())
.then(trails=>{

function render(){

clusters.clearLayers()

let maxDist = document.getElementById("distance").value
let maxElev = document.getElementById("elevation").value
let search = document.getElementById("search").value.toLowerCase()

trails.forEach(t=>{

if(t.distance<=maxDist && t.elevation<=maxElev){

if(search && !t.name.toLowerCase().includes(search)) return

let marker = L.marker([t.lat,t.lon])

marker.bindPopup(
` <b>${t.name}</b><br>
Distance: ${t.distance} mi<br>
Elevation: ${t.elevation} ft<br>
Kid Rating: ⭐${t.kid}<br><br>

☕ Coffee: ${t.coffee}<br>
🥙 Halal: ${t.halal}<br><br>

<a href="${t.alltrails}" target="_blank">View on AllTrails</a>
`
)

clusters.addLayer(marker)

}

})

map.addLayer(clusters)

}

render()

document.getElementById("distance").onchange=render
document.getElementById("elevation").onchange=render
document.getElementById("search").oninput=render

})
