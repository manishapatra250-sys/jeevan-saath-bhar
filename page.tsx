 "use client";
import { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);
type Profile = {id:string; display_name:string; age:number; city:string; bio:string|null; interests:string[]|null};
export default function Home() {
  const [user,setUser] = useState<any>(null);
  const [profiles,setProfiles] = useState<Profile[]>([]);
  const [notice,setNotice] = useState("");
  const [mode,setMode] = useState<"signup"|"login">("signup");
  const [email,setEmail] = useState(""); const [password,setPassword] = useState("");
  const [name,setName] = useState(""); const [age,setAge] = useState("18");
  const [city,setCity] = useState(""); const [bio,setBio] = useState("");
  useEffect(()=>{supabase.auth.getUser().then(({data})=>setUser(data.user)); const {data:{subscription}}=supabase.auth.onAuthStateChange((_e,s)=>setUser(s?.user??null)); return ()=>subscription.unsubscribe();},[]);
  useEffect(()=>{if(user) loadProfiles();},[user]);
  async function loadProfiles(){const {data,error}=await supabase.from("profiles").select("id,display_name,age,city,bio,interests").eq("is_active",true).neq("id",user.id).limit(30); if(error)setNotice(error.message); else setProfiles(data??[]);}
  async function auth(e:React.FormEvent){e.preventDefault();setNotice("");
    if(mode==="signup" && Number(age)<18){setNotice("You must be at least 18 to join.");return;}
    const result=mode==="signup"?await supabase.auth.signUp({email,password}):await supabase.auth.signInWithPassword({email,password});
    if(result.error){setNotice(result.error.message);return;}
    if(mode==="signup" && result.data.user){setUser(result.data.user);setNotice("Account created. Please complete your profile.");}
    else setUser(result.data.user);
  }
  async function saveProfile(e:React.FormEvent){e.preventDefault();if(Number(age)<18){setNotice("You must be at least 18.");return;}
    const {error}=await supabase.from("profiles").upsert({id:user.id,display_name:name,age:Number(age),city,bio,is_active:true});
    setNotice(error?error.message:"Profile saved. Welcome to Jeevan Saath Bhar!");loadProfiles();
  }
  async function like(id:string){const {error}=await supabase.from("likes").insert({from_user:user.id,to_user:id});setNotice(error?"Could not send interest.": "Interest sent! If they like you back, you'll match.");}
  async function logout(){await supabase.auth.signOut();setUser(null);setProfiles([]);}
  return <main>
    <nav><a className="brand" href="#">♡ Jeevan Saath Bhar</a><span className="tag">FIND YOUR FOREVER</span>{user&&<button className="ghost" onClick={logout}>Log out</button>}</nav>
    <section className="hero"><p className="eyebrow">A BEAUTIFUL BEGINNING</p><h1>Your story.<br/><i>Your soulmate.</i></h1><p className="intro">Meet genuine people, build meaningful friendships and discover a love that lasts.</p><a className="cta" href="#join">Create your profile ♡</a><p className="smallgold">Made for meaningful connections</p></section>
    <section className="features"><p className="eyebrow">MORE THAN JUST SWIPES</p><h2>Love begins with a connection.</h2><div className="featuregrid"><article><b>♡ Meaningful matches</b><p>Discover people who share your interests.</p></article><article><b>✧ Genuine profiles</b><p>Build a profile that tells your story.</p></article><article><b>♡ Safer conversations</b><p>Block and report inappropriate behaviour.</p></article><article><b>♕ Premium access</b><p>Explore additional membership benefits.</p></article></div></section>
    <section className="join" id="join"><p className="eyebrow">YOUR NEXT CHAPTER STARTS HERE</p><h2>{user?"Complete your profile":"Join Jeevan Saath Bhar"}</h2>
      {!user?<form onSubmit={auth} className="form"><div className="tabs"><button type="button" onClick={()=>setMode("signup")} className={mode==="signup"?"selected":""}>Create account</button><button type="button" onClick={()=>setMode("login")} className={mode==="login"?"selected":""}>Log in</button></div>
        <label>Email<input type="email" required value={email} onChange={e=>setEmail(e.target.value)} /></label><label>Password<input type="password" minLength={8} required value={password} onChange={e=>setPassword(e.target.value)} /></label>
        {mode==="signup"&&<><label>Age (18+)<input type="number" min="18" max="100" value={age} onChange={e=>setAge(e.target.value)} required/></label><label className="check"><input type="checkbox" required/> I confirm I am 18 or older and accept the Terms and Privacy Policy.</label></>}
        <button className="submit">{mode==="signup"?"Create account":"Log in"} ♡</button></form>
      :<form onSubmit={saveProfile} className="form"><label>Your display name<input required value={name} onChange={e=>setName(e.target.value)}/></label><label>Age (18+)<input type="number" min="18" max="100" required value={age} onChange={e=>setAge(e.target.value)}/></label><label>City<input required value={city} onChange={e=>setCity(e.target.value)}/></label><label>About you<textarea value={bio} onChange={e=>setBio(e.target.value)} maxLength={500}/></label><button className="submit">Save profile ♡</button></form>}
      {notice&&<p className="notice" role="status">{notice}</p>}
    </section>
    {user&&<section className="discover"><p className="eyebrow">DISCOVER CONNECTIONS</p><h2>People you could meet</h2><div className="cards">{profiles.map(p=><article className="person" key={p.id}><div className="avatar">♡</div><h3>{p.display_name}, {p.age}</h3><p>{p.city}</p><p>{p.bio}</p><button className="submit" onClick={()=>like(p.id)}>Send interest ♡</button></article>)}</div>{profiles.length===0&&<p>No profiles to show yet. Check back soon.</p>}</section>}
    <section className="pricing"><p className="eyebrow">SIMPLE MEMBERSHIP</p><h2>Choose your experience</h2><article><h3>Premium</h3><p className="price">₹599 <small>/ month</small></p><p>Enhanced discovery · Premium benefits</p><p className="fine">Payment integration will be enabled after merchant and compliance setup.</p></article></section>
    <footer><h2>♡ Jeevan Saath Bhar</h2><p>Find your person. Write your story.</p><p>About · Safety · Privacy · Terms · Contact</p><small>© 2026 Jeevan Saath Bhar</small></footer>
  </main>;
}