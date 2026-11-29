import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import QRCode from "qrcode";
import { cartItems, formatPrice, grantAccess, hasAccess, initialRegion, letters, rectification, regions, setQuantity, type Region, type ArtCheckout, type Item } from "@/lib/commerce";
import { ContactForm, PaperPage } from "@/components/PaperPage";
import { useAuth } from "@/contexts/AuthContext";
import { normalizeEmail, readDemo, writeDemo } from "@/lib/demoStore";

function Payment({special,onComplete}: {special?:Item;onComplete:()=>void}) {
  const [country,setCountry]=useState(initialRegion);
  const [items,setItems]=useState(cartItems);
  const [qr,setQr]=useState("");
  const {profile}=useAuth();
  const lines:(Item&{quantity:number})[]=special?[{...special,quantity:1}]:items;
  const amount=lines.reduce((sum,x)=>sum+x.priceUsd*x.quantity,0);
  useEffect(()=>{
    let active=true;
    setQr("");
    if(country==="IN" && amount) QRCode.toDataURL("THE ASTRAEL DEMO ONLY | "+formatPrice(amount,country)).then(src=>{if(active)setQr(src);});
    return ()=>{active=false;};
  },[country,amount]);
  function pay(e:FormEvent<HTMLFormElement>){
    e.preventDefault();
    if(!lines.length)return;
    const data=new FormData(e.currentTarget);
    const email=profile?.email ?? normalizeEmail(String(data.get("email")));
    const name=profile?.full_name ?? String(data.get("name")).trim();
    const order={id:crypto.randomUUID(),email,name,items:lines.map(x=>({id:x.id,quantity:x.quantity})),totalUsd:amount,country,currency:regions[country].currency,date:new Date().toISOString()};
    writeDemo("orders",[...readDemo<typeof order[]>("orders",[]),order]);
    if(special)grantAccess([special.id]);
    else writeDemo("cart",[]);
    onComplete();
  }
  if(!lines.length)return <p>Your cart is empty. <Link className="al-link" to="/shop">Explore the shop</Link></p>;
  return <form className="al-form" onSubmit={pay}><label>Checkout country<select value={country} onChange={e=>{const c=e.target.value as Region;setCountry(c);writeDemo("country",c);}}>{Object.entries(regions).map(([code,r])=><option key={code} value={code}>{r.name} · {r.currency}</option>)}</select></label>
    <small>Demo region and exchange rates. You can change the checkout country.</small>
    {lines.map(item=><div key={item.id} className="al-line"><div><strong>{item.title}</strong>{!special && <div className="al-qty"><button aria-label={"Decrease "+item.title} type="button" onClick={()=>{setQuantity(item.id,item.quantity-1);setItems(cartItems());}}>−</button><span>{item.quantity}</span><button aria-label={"Increase "+item.title} type="button" onClick={()=>{setQuantity(item.id,item.quantity+1);setItems(cartItems());}}>+</button><button type="button" onClick={()=>{setQuantity(item.id,0);setItems(cartItems());}}>Remove</button></div>}</div><span>{formatPrice(item.priceUsd*item.quantity,country)}</span></div>)}
    <div className="al-line"><strong>Total</strong><strong>{formatPrice(amount,country)}</strong></div>
    <ContactForm/>{country==="IN" && qr && <div className="al-qr"><img alt="Non-payable demo QR code" src={qr}/><span>India · UPI preview<br/><small>Sample QR only</small></span></div>}
    <p className="al-note">Demo checkout on this device. No money will be collected.</p><button className="al-btn">Complete demo payment</button>
  </form>;
}
export default function Checkout(){
  const [params]=useSearchParams();
  const [done,setDone]=useState(false);
  const id=params.get("item");
  const special=id==="letters"?letters:id==="rectification"?rectification:undefined;
  const paid=special && hasAccess(special.id);
  return <PaperPage title={done || paid ? "Order confirmed" : "Checkout"}>
    {done || paid ? <><p>Your demo purchase is saved in this browser.</p><Link className="al-btn" to={id==="rectification"?"/rectification":id==="letters"?"/letters":"/shop"}>{id==="rectification"?"Reveal birth time":id==="letters"?"Open your membership":"Return to shop"}</Link></> : <Payment special={special} onComplete={()=>setDone(true)}/>}
  </PaperPage>;
}
// Keep the studio mounted during checkout so the paid file matches the artwork on screen.
export function ArtworkCheckout(){
  const [request,setRequest]=useState<ArtCheckout|null>(null);
  const dialog=useRef<HTMLDialogElement>(null);
  const current=useRef<ArtCheckout|null>(null);
  const finish=(paid:boolean)=>{current.current?.finish(paid);current.current=null;dialog.current?.close();setRequest(null);};
  useEffect(()=>{
    const open=(event:Event)=>{const req=(event as CustomEvent<ArtCheckout>).detail;current.current?.finish(false);current.current=req;setRequest(req);};
    window.addEventListener("astrael:art-checkout",open);
    return ()=>{window.removeEventListener("astrael:art-checkout",open);current.current?.finish(false);};
  },[]);
  useEffect(()=>{if(request && !dialog.current?.open)dialog.current?.showModal();},[request]);
  return <dialog ref={dialog} className="al-dialog" onCancel={e=>{e.preventDefault();finish(false);}}>{request && <><button className="al-link" onClick={()=>finish(false)}>Back to artwork</button><h2>{request.item.title}</h2><Payment special={request.item} onComplete={()=>finish(true)}/></>}</dialog>;
}
