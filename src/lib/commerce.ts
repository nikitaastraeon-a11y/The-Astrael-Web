import { findProduct, type Product } from "./catalog";
import { currentProfile, readDemo, writeDemo } from "./demoStore";

// Currency follows the visitor's location. Visitors cannot change it.
// Rates are fixed demo rates until the backend serves live ones (docs/BACKEND_NEEDS.md).
export const regions = {
  IN:{name:"India",currency:"INR",rate:85}, US:{name:"the United States",currency:"USD",rate:1},
  GB:{name:"the United Kingdom",currency:"GBP",rate:0.8}, CA:{name:"Canada",currency:"CAD",rate:1.4},
  AU:{name:"Australia",currency:"AUD",rate:1.55}, NZ:{name:"New Zealand",currency:"NZD",rate:1.7},
  AE:{name:"the UAE",currency:"AED",rate:3.67}, SG:{name:"Singapore",currency:"SGD",rate:1.35},
  JP:{name:"Japan",currency:"JPY",rate:150}, CH:{name:"Switzerland",currency:"CHF",rate:0.89},
  MY:{name:"Malaysia",currency:"MYR",rate:4.43}, ZA:{name:"South Africa",currency:"ZAR",rate:18.3},
  EU:{name:"the euro area",currency:"EUR",rate:0.92}, OTHER:{name:"your country",currency:"USD",rate:1}
} as const;
export type Region = keyof typeof regions;
const EURO = new Set("AT BE BG CY DE EE ES FI FR GR HR IE IT LT LU LV MT NL PT SI SK".split(" "));
/** ISO country code (e.g. "IN", "DE") to the pricing region. */
export function regionForCountry(code:string|null|undefined):Region {
  const cc=(code||"").toUpperCase();
  if(Object.prototype.hasOwnProperty.call(regions, cc) && cc!=="EU" && cc!=="OTHER") return cc as Region;
  return EURO.has(cc) ? "EU" : "OTHER";
}
const tzCountry:[RegExp,string][]=[
  [/^Asia\/(Kolkata|Calcutta)$/,"IN"],[/^Europe\/(London|Belfast)$/,"GB"],[/^Australia\//,"AU"],[/^Pacific\/Auckland$/,"NZ"],
  [/^Asia\/Tokyo$/,"JP"],[/^Europe\/Zurich$/,"CH"],[/^Asia\/Kuala_Lumpur$/,"MY"],[/^Africa\/Johannesburg$/,"ZA"],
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
    return regionForCountry(new Intl.Locale(navigator.languages?.[0] || navigator.language).region);
  } catch { return "OTHER"; }
}
/** A future edge host may inject an IP country into the initial HTML. The demo uses
 * NEXT_PUBLIC_MOCK_IP_COUNTRY or the device region without sending an IP to a third party. */
export function initialRegion(): Region {
  const country = process.env.NEXT_PUBLIC_MOCK_IP_COUNTRY ||
    (typeof document !== "undefined" && document.querySelector<HTMLMetaElement>('meta[name="astrael-country"]')?.content);
  return country ? regionForCountry(country) : browserRegion();
}

const fractionDigits = (region: Region) =>
  new Intl.NumberFormat("en", { style: "currency", currency: regions[region].currency }).resolvedOptions().maximumFractionDigits ?? 2;

/** Convert each catalog price once, rounding to the displayed currency's smallest unit. */
export function priceMinorUnits(usd: number, region: Region): number {
  const cents = Math.round(usd * 100);
  const rateHundredths = Math.round(regions[region].rate * 100);
  return Math.round(cents * rateHundredths * 10 ** fractionDigits(region) / 10000);
}

// Prices render on the server in a fixed locale, and in the visitor's own once the page has hydrated
// (useRegion switches it on); otherwise the server HTML and the first browser render would differ.
let numberLocale: string | undefined = "en-US";
/** From now on, prices are formatted for the visitor's own locale. Not a hook: it only flips a flag. */
export function useLocalNumberFormat() { numberLocale = undefined; }

export function formatMinorUnits(amount: number, region: Region): string {
  return new Intl.NumberFormat(numberLocale, { style: "currency", currency: regions[region].currency })
    .format(amount / 10 ** fractionDigits(region));
}

export const formatPrice = (usd: number, region: Region) => formatMinorUnits(priceMinorUnits(usd, region), region);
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
/** A cart line in the shape checkout uses: the product plus its slug as `id`. */
export type CartItem = Product & { id: string; imageUrl: string; quantity: number };
/**
 * The cart is stored by product slug. Carts saved before slugs hold Etsy listing ids:
 * map them to slugs on load and save the cart back in the new form.
 */
export function cartItems(): CartItem[] {
  const stored=readDemo<CartLine[]>("cart",[]);
  const seen=new Set<string>();
  const items=stored.flatMap(line=>{
    const product=findProduct(line.id);
    if(!product || !Number.isInteger(line.quantity) || line.quantity<=0 || seen.has(product.slug)) return [];
    seen.add(product.slug);
    return [{...product,id:product.slug,imageUrl:product.images[0]?.url ?? "/logo.svg",quantity:1}];
  });
  if(items.length!==stored.length || items.some((item,i)=>stored[i].id!==item.id)) writeDemo("cart",items.map(i=>({id:i.id,quantity:1})));
  return items;
}
/** `id` is a product slug (an Etsy id still works). */
export function setQuantity(id:string,quantity:number) {
  const product=findProduct(id);
  const cart=cartItems().filter(l=>l.id!==product?.slug && l.id!==id).map(l=>({id:l.id,quantity:l.quantity}));
  // A report is prepared for one person, so each report is in the cart at most once.
  if(quantity>0 && product) cart.push({id:product.slug,quantity:1});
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
