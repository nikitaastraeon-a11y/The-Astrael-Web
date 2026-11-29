import { etsyListings } from "@/data/etsySnapshot";
import { currentProfile, readDemo, writeDemo } from "./demoStore";

export const regions = {
  IN:{name:"India",currency:"INR",rate:85}, US:{name:"United States",currency:"USD",rate:1},
  GB:{name:"United Kingdom",currency:"GBP",rate:0.8}, CA:{name:"Canada",currency:"CAD",rate:1.4},
  AU:{name:"Australia",currency:"AUD",rate:1.55}, DE:{name:"Germany",currency:"EUR",rate:0.92},
  FR:{name:"France",currency:"EUR",rate:0.92}, OTHER:{name:"Other country",currency:"USD",rate:1}
} as const;
export type Region = keyof typeof regions;
export function initialRegion():Region {
  const saved=readDemo<Region|null>("country",null);
  if(saved && saved in regions) return saved;
  // Until the backend returns the IP-derived country (see docs/BACKEND_NEEDS.md),
  // VITE_MOCK_IP_COUNTRY can force one; otherwise guess from the browser.
  const forced=(import.meta.env.VITE_MOCK_IP_COUNTRY || "").toUpperCase();
  if(forced) return forced in regions ? forced as Region : "OTHER";
  return browserRegion();
}
const tzRegion:[RegExp,Region][]=[
  [/^Asia\/(Kolkata|Calcutta)$/,"IN"],[/^Europe\/(London|Belfast)$/,"GB"],[/^Europe\/Berlin$/,"DE"],[/^Europe\/Paris$/,"FR"],
  [/^Australia\//,"AU"],[/^America\/(Toronto|Vancouver|Edmonton|Winnipeg|Halifax|Regina|St_Johns|Montreal)$/,"CA"],
  [/^(America\/(New_York|Chicago|Denver|Los_Angeles|Phoenix|Anchorage|Detroit|Boise|Indiana\/.+|Kentucky\/.+)|Pacific\/Honolulu)$/,"US"],
];
/** Device timezone first (travel-proof for most people), then the browser locale's region. */
export function browserRegion():Region {
  try {
    const tz=Intl.DateTimeFormat().resolvedOptions().timeZone||"";
    const hit=tzRegion.find(([re])=>re.test(tz));
    if(hit) return hit[1];
    const loc=(navigator.languages?.[0]||navigator.language||"").split("-")[1]?.toUpperCase();
    if(loc && loc in regions) return loc as Region;
  } catch { /* fall through */ }
  return "OTHER";
}
export const formatPrice=(usd:number,country:Region)=>new Intl.NumberFormat(undefined,{style:"currency",currency:regions[country].currency}).format(Math.round(usd*regions[country].rate*100)/100);
export interface CartLine { id:string; quantity:number }
export interface Item {id:string; title:string; priceUsd:number}
export const letters:Item={id:"letters",title:"Letters from The Astrael · one month",priceUsd:4};
export const rectification:Item={id:"rectification",title:"Birth time rectification",priceUsd:12};
export function cartItems(){
  const stored=readDemo<CartLine[]>("cart",[]);
  return stored.flatMap(line=>{
    const item=etsyListings.find(l=>l.id===line.id);
    return item && Number.isInteger(line.quantity) && line.quantity>0 ? [{...item,quantity:line.quantity}] : [];
  });
}
export function setQuantity(id:string,quantity:number) {
  const cart=cartItems().filter(l=>l.id!==id).map(l=>({id:l.id,quantity:l.quantity}));
  if(quantity>0 && etsyListings.some(l=>l.id===id)) cart.push({id,quantity:Math.min(99,quantity)});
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
