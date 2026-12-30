# Jeevan Saath Bhar — MVP starter

This is a developer handoff starter for an India-first dating platform. It is **not yet a deployed live service**.

## Included
- Maroon-and-gold public landing page
- Supabase email/password sign-up and login
- 18+ age field and profile creation
- Basic profile discovery and send-interest action
- Database schema for likes, mutual matches, messages, blocks and reports
- Premium pricing presentation (₹599/month; payment is not connected)

## Run locally
1. Install Node.js 20+.
2. Create a Supabase project at https://supabase.com.
3. In Supabase SQL Editor, run `supabase/schema.sql`.
4. Copy `.env.example` to `.env.local` and fill in the Supabase project URL and anon key.
5. In Supabase Authentication settings, configure the site URL and allowed redirect URLs.
6. Run `npm install`, then `npm run dev`.
7. Open http://localhost:3000.

## Before public launch
- Buy/verify ownership of `jeevansaathbhar.com` through a domain registrar and connect DNS to hosting.
- Configure production email, password reset, CAPTCHA, rate limits and abuse monitoring.
- Add profile-photo upload with image moderation, admin review tools, report/block flows in the UI, and block-aware discovery.
- Build the actual match inbox and real-time chat UI; database tables are provided but chat is not yet wired into this starter.
- Integrate a payment provider only after merchant onboarding and compliance review; never collect card/UPI credentials directly.
- Add Terms, Privacy Policy, community guidelines, grievance contact, consent flows, account deletion and data retention.
- Obtain India-specific legal review for the Digital Personal Data Protection framework and applicable IT/intermediary requirements.
- Test RLS and security with separate test accounts before production. Do not expose service-role keys in browser code.
- Have an independent security review before accepting public users.

## Important
The open registration choice does not remove the 18+ requirement. This starter's age field is self-declared and is not identity/age verification. Do not advertise verified profiles until verification is implemented.
