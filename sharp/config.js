/* =====================================================================
   SHARP SETTINGS — the only file you need to edit.
   Anything left blank stays switched off, and the site says so honestly.
   ===================================================================== */
window.NP_CONFIG = {

  /* Waitlist. Pick ONE provider and paste its ID.
     - "kit":        the number in your Kit form URL (app.kit.com/forms/1234567)
     - "formspree":  the code in https://formspree.io/f/xxxxxxx
     - "formsubmit": the random alias FormSubmit emails you after activation */
  /* Security: pages only allow connections to formsubmit.co. If you switch to Kit or Formspree,
     add app.kit.com or formspree.io to connect-src in index.html, pricing/index.html and trial/index.html. */
  WAITLIST: { provider: "formsubmit", id: "996f64300d619d189bccbba1113b1856" },

  /* Accounts (Supabase, free tier). From Supabase > Project Settings > API:
     the Project URL and the "anon public" key. NEVER paste the service_role key.
     Set google: true after enabling Google in Supabase > Authentication. */
  AUTH: { supabaseUrl: "", supabaseAnonKey: "", google: false },

  /* Payments: Stripe Payment Links (Stripe > Payment Links). */
  PAY: { learner: "", builder: "", founder: "" },
  /* Safety lock. Leave false until a TEST purchase (Stripe test mode) really unlocked each plan in someone's account.
     While false, the buy buttons say "Reserve" and nobody can pay, even if the links above are filled in. */
  PAY_READY: false,

  /* Contact email shown on the privacy, terms and refund pages.
     Use a business address, not a personal one. Blank = "listed here before launch". */
  CONTACT_EMAIL: "contact.yayabuilds@gmail.com",

  /* Sharp Basics Money Coach: the ElevenLabs voice coach (18+ for now).
     ElevenLabs' rules (elevenlabs.io/use-policy, checked 2026-12-22): "Apps, products, or experiences directed at individuals
     under 18 are prohibited unless we have assessed and approved them in writing." So only people who said they're 18+ get it;
     teens get Rome (below). Set teens: true ONLY after ElevenLabs approves Sharp in writing (they also ask for parental consent records).
     agentId "" switches the voice coach off for everyone. */
  /* widget = the owner's combined Type + Talk window (Cloudflare Worker "sharpbasics-coach"), set up by assets/coach.js:
     typing is answered by Sharp's own checked brain, and Talk follows the 18+ rule above. widget "" = the plain built-in panel. */
  COACH: { widget: "https://sharpbasics-coach.contact-yayabuilds.workers.dev/widget.js", agentId: "agent_2801maf00xp7fggb6g4jvmvb7661", teens: false },

  /* Rome's voice, for everyone who isn't 18+: the Talk side of the coach window. The owner's own widget (Cloudflare Worker
     "sharpbasics-rome-bot"), set up by assets/coach.js. It uses the browser's own speech tools; answers come from Sharp's own brain. */
  ROME: { widget: "https://sharpbasics-rome-bot.contact-yayabuilds.workers.dev/widget.js" },

  /* Educator & Pilot Guide: the owner's Cloudflare widget in the "For Teachers & Youth Programs" section of the home page.
     Its answers come from CHERRY_API + "/educator" (functions/_lib/educator.js), so they match the privacy policy. */
  EDUCATOR: { widget: "https://sharpbasics-educator.contact-yayabuilds.workers.dev/widget.js", agentId: "sb-educator-pilot-v1" },

  /* Rome's brain server (cherry-worker/ in the repo), for when the AI can't run on this site's own server.
     The address Cloudflare gives the "cherry" Worker. Blank = off. */
  CHERRY_API: "https://cherry.contact-yayabuilds.workers.dev/",

  /* Free trial: days of Founder access, counted from when the account was created. */
  TRIAL_DAYS: 3
};
