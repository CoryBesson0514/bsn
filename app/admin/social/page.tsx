import { auth } from "../../../auth";
import { createClient } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import Link from "next/link";
import styles from "./social.module.css";

export const dynamic = "force-dynamic";

// =========================================
// BSN — ADMIN AUTHENTICATION
// =========================================

async function admin() {
  const session = await auth();
  const adminEmail = process.env.ADMIN_EMAIL;

  if (
    !adminEmail ||
    !session?.user?.email ||
    session.user.email.trim().toLowerCase() !==
      adminEmail.trim().toLowerCase()
  ) {
    redirect("/login");
  }

  const url =
    process.env.SUPABASE_URL ||
    process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    throw new Error("Missing Supabase environment variables");
  }

  return createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

async function changeMode(form:FormData) {
  'use server';
  const db=await admin(); const mode=String(form.get('mode'));
  if(!['paused','preview','live'].includes(mode)) throw new Error('Invalid mode');
  if(mode==='live' && form.get('confirm')!=='yes') throw new Error('Confirmation required');
  const {error}=await db.from('bsn_publisher_settings').update({mode}).eq('id',1); if(error) throw new Error(error.message);
  revalidatePath('/admin/social');
}
async function changeHours(form:FormData) {
  'use server';
  const db=await admin(); const a=Number(form.get('first')); const b=Number(form.get('second'));
  if(!Number.isInteger(a)||!Number.isInteger(b)||a<0||b>23||b-a<2)throw new Error('Choose two different hours at least 2 hours apart');
  const {error}=await db.from('bsn_publisher_settings').update({hours:[a,b]}).eq('id',1); if(error)throw new Error(error.message);
  revalidatePath('/admin/social');
}
async function changeCaption(form:FormData){
  'use server'; const db=await admin(); const id=String(form.get('id')); const caption=String(form.get('caption')).trim();
  const tags=caption.match(/#[\p{L}\p{N}_]+/gu)||[];
  if(!caption||caption.length>2200||tags.length!==5||new Set(tags.map(t=>t.toLowerCase())).size!==5||!tags.some(t=>t.toLowerCase()==='#bsn'))throw new Error('Caption must have 5 unique hashtags including #BSN');
  const {error}=await db.from('bsn_publications').update({caption,updated_at:new Date().toISOString()}).eq('id',id).eq('status','queued'); if(error)throw new Error(error.message); revalidatePath('/admin/social');
}
export default async function SocialPage(){
  const db=await admin();
  const [settings, jobs,...counts]=await Promise.all([db.from('bsn_publisher_settings').select('*').eq('id',1).single(),db.from('bsn_publications').select('*').order('captured_at',{ascending:true}).limit(100),...['queued','published','needs_review','failed'].map(status=>db.from('bsn_publications').select('id',{count:'exact',head:true}).eq('status',status))]);
 if (
  settings.error ||
  jobs.error ||
  counts.some((c) => c.error)
) {
  console.error(
    "[BSN SOCIAL] DATABASE ERROR:",
    JSON.stringify(
      {
        settingsError: settings.error,
        publicationsError: jobs.error,
        countsErrors: counts.map((c, i) => ({
          status: [
            "queued",
            "published",
            "needs_review",
            "failed",
          ][i],
          error: c.error,
        })),
      },
      null,
      2
    )
  );

  throw new Error("Publisher database unavailable");
}
  const cfg=settings.data; const items=await Promise.all((jobs.data||[]).map(async job=>{const r=await db.storage.from('bsn-instagram').createSignedUrl(job.paths[0],900);return {...job,preview:r.data?.signedUrl};}));
  return <main className={styles.page}>
    <Link href="/admin" className={styles.back}>← Back to dashboard</Link>
    <p className={styles.kicker}>BSN / MANAGEMENT / SOCIAL</p><h1>Social Publisher<span>.</span></h1>
    <p>Instagram automation · Europe/Paris · {cfg.mode.toUpperCase()}</p>
    <section className={styles.metrics}>{['Queued','Published','Review','Failed'].map((name,i)=><div key={name}><small>{name}</small><strong>{counts[i].count??0}</strong></div>)}</section>
    <section className={styles.panel}><h2>Publication control</h2><p>Preview generates captions only. Live sends real Instagram posts. Pause does not cancel a request already sent to Meta.</p>
      <form action={changeMode} className={styles.controls}><button name="mode" value="paused">Pause</button><button name="mode" value="preview">Generate previews</button><label><input type="checkbox" name="confirm" value="yes"/> I authorize real Instagram publications</label><button name="mode" value="live">Go live</button></form>
      <form action={changeHours} className={styles.controls}><label>First hour <input type="number" name="first" min="0" max="23" defaultValue={cfg.hours[0]}/></label><label>Second hour <input type="number" name="second" min="0" max="23" defaultValue={cfg.hours[1]}/></label><button>Save schedule</button></form>
    </section>
    <section><h2>Publication queue</h2><p>Showing up to 100 entries. Refresh to see new uploads.</p>{items.map(job=><article key={job.id} className={styles.job}>
      {job.preview && <img src={job.preview} alt="Publication preview"/>}<div><small>{job.status.toUpperCase()} · {job.paths.length} image(s)</small><h3>{job.title}</h3><p>{new Date(job.captured_at).toLocaleString('fr-FR',{timeZone:'Europe/Paris'})}</p>
      {job.status==='queued'?<form action={changeCaption}><input type="hidden" name="id" value={job.id}/><textarea name="caption" rows={4} defaultValue={job.caption||''} placeholder="Awaiting AI preview…"/><button>Save caption</button></form>:<p>{job.caption}</p>}
      {job.error&&<p className={styles.error}>{job.error}</p>}{job.instagram_id&&<small>Instagram ID: {job.instagram_id}</small>}{job.container_id&&<small> · Container: {job.container_id}</small>}
      </div></article>)}</section>
  </main>;
}
