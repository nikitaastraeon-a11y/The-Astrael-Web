import type { AstroCartographyRequest, AstroCartographyResponse, BirthPayload, TransitRequest, TransitResponse, ACGFeature } from "./astraeonApi";
import { eclipticLongitudes, ascendantMc, lahiriAyanamsa, julianDate } from "./birthsky/astro";
import { resolveUtcOffsetHours } from "./birthsky/geocode";
import { SIGN_NAMES, PLANET_ORDER } from "./vedic";
import { DASHA_YEARS, YEAR_MS } from "./dasha";

const nakshatras = "Ashwini|Bharani|Krittika|Rohini|Mrigashira|Ardra|Punarvasu|Pushya|Ashlesha|Magha|Purva Phalguni|Uttara Phalguni|Hasta|Chitra|Swati|Vishakha|Anuradha|Jyeshtha|Mula|Purva Ashadha|Uttara Ashadha|Shravana|Dhanishta|Shatabhisha|Purva Bhadrapada|Uttara Bhadrapada|Revati".split("|");
const lords = Object.keys(DASHA_YEARS);
const norm = (angle:number) => ((angle % 360) + 360) % 360;
function instant(b: BirthPayload) {
  const wall = new Date(Date.UTC(b.year,b.month-1,b.day,b.hour,b.minute));
  const zone = b.tz_str && b.tz_str !== "AUTO" ? b.tz_str : "UTC";
  const offset = resolveUtcOffsetHours(wall.toISOString().slice(0,10),wall.toISOString().slice(11,16),zone);
  return new Date(wall.getTime()-offset*3600000);
}
function placement(name:string, longitude:number, asc:number, retrograde=false) {
  const sign_id = Math.floor(longitude/30)+1;
  const nak = Math.floor(longitude*27/360);
  return { name, longitude, sign_id, sign:SIGN_NAMES[sign_id], degree_in_sign:longitude%30, house:(sign_id-asc+12)%12+1, nakshatra:nakshatras[nak], nakshatra_lord:lords[nak%9], pada:Math.floor(longitude*108/360)%4+1, is_retrograde:retrograde };
}
export function demoChart(b: BirthPayload, division=1) {
  const date=instant(b);
  const offset=lahiriAyanamsa(date);
  const convert=(lon:number)=>norm((lon-offset)*division);
  const asc=convert(ascendantMc(date,b.lat,b.lng).asc);
  const ascendant=placement("Lagna",asc,Math.floor(asc/30)+1);
  const base=eclipticLongitudes(date);
  const next=eclipticLongitudes(new Date(date.getTime()+86400000));
  const node=norm(125.04-0.0529538*(julianDate(date)-2451545));
  const planets=PLANET_ORDER.map(name=>{
    const body=base.find(p=>p.name===name);
    const lon=body?.lon ?? (name==="Rahu"?node:node+180);
    const tomorrow=next.find(p=>p.name===name);
    return placement(name,convert(lon),ascendant.sign_id,tomorrow ? norm(tomorrow.lon-lon+180)<180 : true);
  });
  const houses=Array.from({length:12},(_,i)=>{
    const sign_id=(ascendant.sign_id-1+i)%12+1;
    return {house:i+1,sign_id,sign:SIGN_NAMES[sign_id]};
  });
  return {ascendant,planets,houses,ayanamsa:offset};
}
export function demoDasha(b:BirthPayload) {
  const moon=demoChart(b).planets.find(p=>p.name==="Moon")!;
  let start=instant(b).getTime();
  return Array.from({length:9},(_,i)=>{
    const lord=lords[(lords.indexOf(moon.nakshatra_lord)+i)%9];
    const years=DASHA_YEARS[lord]*(i===0 ? 1-(moon.longitude*27/360)%1 : 1);
    const end=start+years*YEAR_MS;
    const period={lord,years,start:new Date(start).toISOString(),end:new Date(end).toISOString()};
    start=end;
    return period;
  });
}
export function demoTransits(req:TransitRequest):TransitResponse {
  const at=(date:Date)=>demoChart({year:date.getUTCFullYear(),month:date.getUTCMonth()+1,day:date.getUTCDate(),hour:0,minute:0,lat:0,lng:0}).planets;
  const start=new Date(req.start), end=new Date(req.end);
  const positions=at(start);
  const events:TransitResponse["events"]=[];
  let previous=positions;
  for(let t=start.getTime()+86400000;t<=end.getTime() && t<=start.getTime()+366*86400000;t+=86400000){
    const day=new Date(t), current=at(day);
    current.forEach((p,i)=>{ if(p.sign_id!==previous[i].sign_id) events.push({type:"ingress",planet:p.name,date:day.toISOString(),detail:p.name+" enters "+p.sign,sign:p.sign,sign_id:p.sign_id}); });
    previous=current;
  }
  return {positions,events,count:events.length,range:{start:req.start,end:req.end},step_hours:24};
}
const colors=["#f5b967","#d1dfef","#ef7c73","#80d69c","#e9c97a","#eda2c4","#8daae6","#b49ade","#9ca8b0"];
export function demoMap(b:AstroCartographyRequest): AstroCartographyResponse {
  const planets=demoChart(b).planets;
  const angles=["MC","IC","ASC","DSC"] as const;
  const features:ACGFeature[]=planets.flatMap((p,i)=>angles.map((angle,j)=>{
    const coords:[number,number][]=Array.from({length:49},(_,k)=>{
      const lat=-84+k*3.5;
      const lon=norm(p.longitude+j*90+(j>1?30*Math.sin(lat*Math.PI/180):0)+180)-180;
      return [lon,lat];
    });
    return {type:"Feature",geometry:{type:"LineString",coordinates:coords},properties:{planet:p.name,angle,angle_label:angle,angle_meaning:"Sample angular line",keyword:"Reflection",theme:"Illustrative placement",color:colors[i],is_dasha_active:false}};
  }));
  return {type:"FeatureCollection",mode:"vedic",name:b.name||"Your map",birth:{...b,timezone:b.tz_str||"UTC"},gast:0,includes_outer_planets:false,dasha_overlay:{active_planets:[]},natal_positions:planets.map(p=>({...p,retrograde:p.is_retrograde})),features,parans:[],interpretations:Object.fromEntries(planets.map(p=>[p.name,{keyword:"Sample",theme:"Illustrative graha line"}])),angle_meta:{},planet_colors:Object.fromEntries(planets.map((p,i)=>[p.name,colors[i]]))};
}
