import { useState } from "react";
import { MonitorExperience, CustomerMonitorExperience } from "./MonitorExperience";
import { useAuth } from "../../auth";
import { supabase } from "../../supabaseClient";
import { useNav } from "../../nav";
import "./customer-monitor.css";

export function MonitorScreen() {
  const { session, loading, configured } = useAuth();
  const nav = useNav();
  return <div className="screen desun-monitor-embedded">
    {loading ? <div className="dm"><main className="dm-main"><p role="status">Checking your account…</p></main></div> :
      <MonitorMode key={session?.user.id ?? "guest"} owner={session?.user.id} configured={configured}
        openAccount={() => nav.navigate({name:"account"})} />}
  </div>;
}
function MonitorMode({owner,configured,openAccount}:{owner?:string;configured:boolean;openAccount:()=>void}) {
  const [demo,setDemo] = useState(!owner);
  return <>
    {demo || !owner || !supabase ? <>
      <div className="dm"><div className="dm-main cm-demo-banner"><button className="secondary" onClick={owner && supabase ? ()=>setDemo(false) : openAccount}>{owner ? "My solar systems" : "Sign in / My solar systems"}</button><span>{configured ? "Public demo · simulated data" : "Public demo · account unavailable"}</span></div></div>
      <MonitorExperience initialPage="Overview" showDock={false}/>
    </> : <CustomerMonitorExperience client={supabase} owner={owner} onDemo={()=>setDemo(true)} onAccount={openAccount}/>}
  </>;
}
