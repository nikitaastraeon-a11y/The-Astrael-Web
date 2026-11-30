import { etsyListings } from "@/data/etsySnapshot";
import { currentProfile, readDemo, writeDemo } from "./demoStore";

// Currency follows the visitor's location. Visitors cannot change it.
// Rates are fixed demo rates until the backend serves live ones (docs/BACKEND_NEEDS.md).
export const regions = {
  IN:{name:"India",currency:"INR",rate:85}, US:{name:"the United States",currency:"USD",rate:1},
  GB:{name:"the United Kingdom",currency:"GBP",rate:0.8}, CA:{name:"Canada",currency:"CAD",rate:1.4},
  AU:{name:"Australia",currency:"AUD",rate:1.55}, NZ:{name:"New Zealand",currency:"NZD",rate:1.7},
  AE:{name:"the UAE",currency:"AED",rate:3.67}, SG:{name:"Singapore",currency:"SGD",rate:1.35},
  EU:{name:"the euro area",currency:"EUR",rate:0.92}, OTHER:{name:"your country",currency:"USD",rate:1}
} as const;
export type Region = keyof typeof regions;
const EURO = new Set("AT BE CY DE EE ES FI FR GR HR IE IT LT LU LV MT NL PT SI SK".split(" "));
/** ISO country code (e.g. "IN", "DE") to the pricing region. */
export function regionForCountry(code:string|null|undefined):Region {
  const cc=(code||"").toUpperCase();
  if(cc in regions && cc!=="EU" && cc!=="OTHER") return cc as Region;
  return EURO.has(cc) ? "EU" : "OTHER";
}
const tzCountry:[RegExp,string][]=[
  [/^Asia\/(Kolkata|Calcutta)$/,"IN"],[/^Europe\/(London|Belfast)$/,"GB"],[/^Australia\//,"AU"],[/^Pacific\/Auckland$/,"NZ"],
  [/^Asia\/Dubai$/,"AE"],[/^Asia\/Singapore$/,"SG"],
  [/^America\/(Toronto|Vancouver|Edmonton|Winnipeg|Halifax|Regina|St_Johns|Montreal)$/,"CA"],
  [/^(America\/(New_York|Chicago|Denver|Los_Angeles|Phoenix|Anchorage|Detroit|Boise|Indiana\/.+|Kentucky\/.+)|Pacific\/Honolulu)$/,"US"],
  [/^Europe\/(Berlin|Paris|Madrid|Rome|Amsterdam|Brussels|Vienna|Dublin|Lisbon|Helsinki|Athens)$/,"DE"],
];
/** Fallback guess before (or without) the IP lookup: device timezone, then browser locale. */
export function browserRegion():Region {
  try {
    const tz=Intl.DateTimeFormat().resolvedOptions().timeZone||"";
    const hit=tzCountry.find(([re])=>re.test(tz));
    if(hit) return regionForCountry(hit[1]);
    return regionForCountry((navigator.languages?.[0]||navigator.language||"").split("-")[1]);
  } catch { return "OTHER"; }
}
interface GeoCache { region:Region; source:"ip"|"browser"; at:number }
const GEO_TTL=12*60*60*1000;
/** Region to price in right now (sync): the cached IP result, else the browser guess. */
export function initialRegion():Region {
  const forced=import.meta.env.VITE_MOCK_IP_COUNTRY as string|undefined;
  if(forced) return regionForCountry(forced);
  const geo=readDemo<GeoCache|null>("geo",null);
  return geo && geo.region in regions ? geo.region : browserRegion();
}
let lookup:Promise<Region>|null=null;
/**
 * Looks up the visitor's country from their IP address once per 12 hours.
 * Frontend-only stand-in: https://api.country.is (free, no key, returns {country}).
 * Swap for the backend's /geo endpoint (Vercel x-vercel-ip-country) when it exists.
 */
export function detectRegion():Promise<Region> {
  const geo=readDemo<GeoCache|null>("geo",null);
  if(import.meta.env.VITE_MOCK_IP_COUNTRY || (geo?.source==="ip" && Date.now()-geo.at<GEO_TTL)) return Promise.resolve(initialRegion());
  lookup ??= fetch("https://api.country.is/",{signal:AbortSignal.timeout(4000)})
    .then(r=>r.ok?r.json():Promise.reject(r.status))
    .then((d:{country?:string})=>{const region=regionForCountry(d.country);writeDemo<GeoCache>("geo",{region,source:"ip",at:Date.now()});return region;})
    .catch(()=>browserRegion())
    .finally(()=>{lookup=null;});
  return lookup;
}
export const formatPrice=(usd:number,country:Region)=>new Intl.NumberFormat(undefined,{style:"currency",currency:regions[country].currency}).format(Math.round(usd*regions[country].rate*100)/100);
export interface CartLine { id:string; quantity:number }
export interface Item {id:string; title:string; priceUsd:number}
/** The three Letters plans (from the old membership tiers). Buying any plan also unlocks "letters". */
export const letterPlans:Item[]=[
  {id:"letters-monthly",title:"Letters from The Astrael · The Monthly Letter, one month",priceUsd:11.99},
  {id:"letters-weekly",title:"Letters from The Astrael · Weekly Letters, one month",priceUsd:24.99},
  {id:"letters-nikita",title:"Letters from The Astrael · Letters + Nikita, one month",priceUsd:39.99},
];
export const letters:Item=letterPlans[0];
/** `item=letters` (older links) means the monthly plan. */
export const letterPlan=(id:string|null)=>id==="letters"?letterPlans[0]:letterPlans.find(p=>p.id===id);
export const rectification:Item={id:"rectification",title:"Birth time rectification",priceUsd:12};
export function cartItems(){
  const stored=readDemo<CartLine[]>("cart",[]);
  return stored.flatMap(line=>{
    const item=etsyListings.find(l=>l.id===line.id);
    return item && Number.isInteger(line.quantity) && line.quantity>0 ? [{...item,quantity:1}] : [];
  });
}
export function setQuantity(id:string,quantity:number) {
  const cart=cartItems().filter(l=>l.id!==id).map(l=>({id:l.id,quantity:l.quantity}));
  // A report is prepared for one person, so each report is in the cart at most once.
  if(quantity>0 && etsyListings.some(l=>l.id===id)) cart.push({id,quantity:1});
  writeDemo("cart",cart);
}
export const ownerKey=()=>currentProfile()?.id ?? "guest";
export const hasAccess=(id:string)=>readDemo<string[]>("unlocked."+ownerKey(),[]).includes(id);
export function grantAccess(ids:string[]){
  const key="unlocked."+ownerKey();
  writeDemo(key,[...new Set([...readDemo<string[]>(key,[]),...ids])]);
}
export interface ArtCheckout { item:Item; finish:(ok:boolean)=>void }
/** Opens the in-page checkout dialog (ArtworkCheckout) for one item. Resolves true once paid. */
export function requestPurchase(item:Item):Promise<boolean> {
  if(hasAccess(item.id)) return Promise.resolve(true);
  return new Promise(resolve=>window.dispatchEvent(new CustomEvent<ArtCheckout>("astrael:art-checkout",{detail:{item,finish:resolve}})));
}
export async function unlockArtwork(design:string):Promise<boolean> {
  const hash=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(design));
  const id="art."+Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,"0")).join("");
  return requestPurchase({id,title:"Museum artwork download",priceUsd:8});
}
