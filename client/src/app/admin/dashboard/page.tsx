"use client";
import { useCallback, useEffect, useState } from "react";
import { Activity, BadgeCheck, Banknote, ClipboardList, Recycle, Truck, Users, UserRoundCog, Leaf, Settings2, MapPinned, RefreshCw } from "lucide-react";
import { getApiBearerToken } from "@/lib/api-token";
import dynamic from "next/dynamic";
const AdminCharts = dynamic(() => import("@/components/dashboard/AnalyticsCharts").then((m) => m.AdminCharts), {
  ssr: false,
  loading: () => <div className="mt-4 h-64 animate-pulse rounded-2xl bg-slate-100" aria-label="Loading charts" />,
});
import { DashboardDataSkeleton } from "@/components/ui/skeleton";
import { DashboardActionCard, DashboardHero, DashboardLoadError, DashboardSectionTitle, MetricCard, dashboardButton } from "@/components/dashboard/DashboardUI";
const API=(process.env.NEXT_PUBLIC_API_URL??"http://localhost:5000/api").replace(/\/+$/,"");
type Data={summary:Record<string,number>;charts:Record<string,Record<string,string|number|undefined>[]>};
const money=(n:number)=>`৳${new Intl.NumberFormat("en-BD",{maximumFractionDigits:0}).format(n??0)}`;
export default function AdminDashboardPage(){
 const [data,setData]=useState<Data|null>(null);const [error,setError]=useState("");const [loading,setLoading]=useState(true);
 const load=useCallback(async()=>{setLoading(true);try{setError("");const token=await getApiBearerToken();const r=await fetch(`${API}/analytics/admin`,{headers:{Authorization:`Bearer ${token}`},cache:"no-store"});const d=await r.json();if(!r.ok)throw new Error(d.message??"Could not load dashboard analytics.");setData(d);}catch(e){setError(e instanceof Error?e.message:"Could not load dashboard analytics.");}finally{setLoading(false);}},[]);
 useEffect(()=>{void load()},[load]);
 const s=data?.summary??{};
 const cards=[
  {label:"Total Customers",value:s.totalCustomers??0,icon:Users,hint:"Registered customer accounts",tone:"green" as const},
  {label:"Total Operators",value:s.totalOperators??0,icon:UserRoundCog,hint:"Collection team members",tone:"blue" as const},
  {label:"Total Collection Requests",value:s.totalRequests??0,icon:ClipboardList,hint:"All submitted requests",tone:"violet" as const},
  {label:"Pending Requests",value:s.pendingRequests??0,icon:Activity,hint:"Waiting for admin action",tone:"amber" as const},
  {label:"Scheduled Pickups",value:s.scheduledRequests??0,icon:Truck,hint:"Pickups on the calendar",tone:"blue" as const},
  {label:"Completed Requests",value:s.completedRequests??0,icon:BadgeCheck,hint:"Successfully completed",tone:"green" as const},
  {label:"Total Waste Collected",value:`${(s.totalWasteCollected??0).toLocaleString()} kg`,icon:Recycle,hint:"Actual recorded collection",tone:"lime" as const},
  {label:"Total Recycled Waste",value:`${(s.totalRecycledWaste??0).toLocaleString()} kg`,icon:Leaf,hint:"Recorded recyclable volume",tone:"green" as const},
  {label:"Total Revenue",value:money(s.totalRevenue??0),icon:Banknote,hint:"Verified payment records",tone:"amber" as const},
 ];
 const links=[{href:"/admin/requests",title:"Collection requests",description:"Review incoming pickups, approve, reject and assign operators.",icon:ClipboardList},{href:"/admin/categories",title:"Waste categories",description:"Manage category descriptions, rates and images.",icon:Recycle},{href:"/admin/areas",title:"Collection areas",description:"Manage service locations and availability.",icon:MapPinned},{href:"/admin/operators",title:"Operators",description:"Create operator accounts and manage access.",icon:UserRoundCog},{href:"/admin/dashboard/recycling-centers",title:"Recycling centers",description:"Manage active centers and accepted waste categories.",icon:Leaf},{href:"/admin/dashboard/profile",title:"Profile settings",description:"Update your admin name, profile picture and contact information.",icon:Settings2}];
 return <main className="min-h-screen bg-[#f5f8f6] px-3 py-5 sm:px-6 sm:py-7 lg:px-8"><div className="mx-auto max-w-[1440px]">
  <DashboardHero eyebrow="EcoCollect · Control room" title="Welcome back, Admin." description="A clear view of collection activity, recycling impact and platform performance — all in one place." actions={<button onClick={()=>void load()} className={dashboardButton}><RefreshCw size={14}/> Refresh data</button>} aside={<span className="hidden rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-[11px] text-emerald-50/80 sm:inline-flex">Live platform overview</span>}/>
  {error&&data&&<div role="alert" className="mt-5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
  {loading?<div className="mt-7"><DashboardDataSkeleton/></div>:!data?<DashboardLoadError title="Admin analytics could not be loaded" description={error || "The dashboard did not return usable analytics data."} onRetry={()=>void load()}/>:<>
   <section className="mt-7"><DashboardSectionTitle title="Platform at a glance" description="Key operational indicators from your platform database."/><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5">{cards.map(c=><MetricCard key={c.label} {...c}/>)}</div></section>
   <section className="mt-9"><DashboardSectionTitle title="Performance analytics" description="Real collection, revenue and recycling statistics from recorded platform activity."/><AdminCharts charts={data?.charts??{}}/></section>
  </>}
  <section className="mt-10 pb-8"><DashboardSectionTitle title="Manage your platform" description="Quick access to the tools that keep your collection network running."/><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6">{links.map(item=><DashboardActionCard key={item.href} {...item}/>)}</div></section>
 </div></main>;
}
