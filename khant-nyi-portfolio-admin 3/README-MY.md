# Khant Nyi Thit — Portfolio Admin System (Starter Package)

ဒီ package က လက်ရှိ public portfolio ကို မဖျက်ဘဲ သီးခြား Admin Worker + Public API Worker + D1 + R2 တည်ဆောက်ဖို့ starter code ဖြစ်ပါတယ်။

## ပါဝင်သောဖိုင်များ
- `admin/` — Admin Dashboard UI
- `admin-worker/` — Google/Cloudflare Access ကာကွယ်ထားသော Admin API Worker
- `public-worker/` — Published project များကိုသာ ပြသသော read-only API Worker
- `sql/schema.sql` — D1 database schema
- `integration/frontend-fetch-example.js` — လက်ရှိ website နဲ့ API ချိတ်ရန် ဥပမာ

## မစတင်မီ အရေးကြီးသောအချက်များ
1. ဒီ code ကို production-ready အဖြစ် အာမခံထားခြင်းမဟုတ်ပါ။ Staging မှာ စမ်းသပ်ပြီးမှ live အသုံးပြုပါ။
2. လက်ရှိ `square-lab-dff8` Worker ကို overwrite မလုပ်ပါနှင့်။
3. Khant Nyi Assistant / Breakthrough ရဲ့ D1, Worker များကို မသုံးပါနှင့်။
4. Portfolio အတွက် `portfolio-db` D1 အသစ်နှင့် `portfolio-media` R2 အသစ်ဖန်တီးပါ။
5. Admin domain ကို Cloudflare Access နဲ့ ကာကွယ်ထားရပါမယ်။ Google login အောင်မြင်တာတစ်ခုတည်းနဲ့ မလုံလောက်ပါ။ Access application ရဲ့ policy ကို ကိုယ့် Google email တစ်ခုတည်း Allow လုပ်ပါ။
6. Admin API က Cloudflare Access JWT ကို ထပ်မံ verify လုပ်ပါတယ်။ `ACCESS_TEAM_DOMAIN`, `ACCESS_AUD`, `ADMIN_EMAIL` ကို မှန်ကန်စွာ ဖြည့်ပါ။

## Deploy အစီအစဉ်
### A. D1 အသစ်ဖန်တီးရန်
Cloudflare Dashboard → Storage & Databases → D1 SQL Database → Create database
- Name: `portfolio-db`
- SQL Console ထဲ `sql/schema.sql` အပြည့်အစုံကို paste လုပ်ပြီး Execute
- Database ID ကို သိမ်းထားပါ။

### B. R2 အသစ်ဖန်တီးရန်
Cloudflare Dashboard → R2 Object Storage → Create bucket
- Name: `portfolio-media`

### C. Admin Worker
1. `admin-worker` folder ကို ကိုယ့် computer မှာထားပါ။
2. `wrangler.toml` ထဲ `database_id` ကို D1 ID အမှန်နဲ့ အစားထိုးပါ။
3. Cloudflare Workers & Pages → Create Worker → `portfolio-admin` အမည်ပေးပါ။
4. Code deploy နည်းအဖြစ် Dashboard editor မှာ source ကို တစ်ဖိုင်ချင်း ထည့်နိုင်သလို Wrangler CLI နဲ့လည်း deploy လုပ်နိုင်ပါတယ်။ Dashboard editor မှာ folder binding (`admin/` static assets) configure လုပ်ရတာက UI အလိုက် ကွာနိုင်ပါတယ်။
5. `admin/` folder ကို Worker static assets အဖြစ် bind လုပ်ပါ။ `ASSETS` binding name ကို မပြောင်းပါနှင့်။
6. D1 binding `DB` နှင့် R2 binding `MEDIA` ချိတ်ပါ။
7. Variables ထည့်ပါ:
   - `ACCESS_TEAM_DOMAIN`: ဥပမာ `my-team.cloudflareaccess.com` (https မထည့်ပါနှင့်)
   - `ACCESS_AUD`: Access application ရဲ့ Audience (AUD) tag
   - `ADMIN_EMAIL`: Allow လုပ်မည့် Google account email

### D. Cloudflare Access + Google Login
1. Cloudflare Zero Trust Dashboard → Settings → Authentication → Login methods မှ Google ကို configure လုပ်ပါ။
2. Access → Applications → Add application → Self-hosted ကိုရွေးပါ။
3. Admin Worker domain (ဥပမာ `portfolio-admin.<subdomain>.workers.dev`) ကို protect လုပ်ပါ။
4. Policy: Include → Emails → ကိုယ့် Google account email တစ်ခုတည်း။
5. Session duration ကို လိုအပ်သလို သတ်မှတ်ပါ (ဥပမာ 8 hours)။
6. Application ရဲ့ AUD tag ကိုယူပြီး `ACCESS_AUD` ထဲထည့်ပါ။
7. Access protection ကို Admin Worker hostname အားလုံးအပေါ် မှန်ကန်စွာ သက်ရောက်ကြောင်း စမ်းသပ်ပါ။ Access မကာကွယ်ထားလျှင် API 401 ပြန်ရမည်။

### E. Public API Worker
1. `public-worker/wrangler.toml` ထဲမှာ D1 ID အတူတူထည့်ပါ။
2. `ALLOWED_ORIGIN` ကို လက်ရှိ portfolio URL origin အဖြစ်ထားပါ။ လက်ရှိ URL origin: `https://square-lab-dff8.khantnyithit1.workers.dev`
3. Public Worker အသစ် `portfolio-public-api` ဖန်တီးပါ။
4. D1 binding `DB` နှင့် R2 binding `MEDIA` ချိတ်ပါ။
5. Deploy လုပ်ပါ။

## လုပ်ဆောင်နိုင်သောအရာများ
- Project အသစ်ဖန်တီးခြင်း / Draft save
- Project edit
- Images upload (JPG, PNG, WebP, GIF, AVIF; 10 MB အထိ)
- Media library list
- Draft → Publish
- Published project ကို Archive လုပ်ခြင်း
- Archived project ကို Draft အဖြစ်ပြန်ယူခြင်း
- Published versions snapshot သိမ်းခြင်း
- Previous version ကို Draft အဖြစ် restore လုပ်ခြင်း (API endpoint)
- Activity logs
- Public API က Published project/version/media ကိုသာ ပြသခြင်း

## လက်ရှိကန့်သတ်ချက်များ
- Admin UI မှာ category အသစ်ထည့်နိုင်တဲ့ form မပါသေးပါ။ SQL Console သို့မဟုတ် API `POST /api/categories` ဖြင့် ထည့်နိုင်သည်။
- Preview workflow အတွက် private preview UI ကို ဒီ starter မှာ မထည့်ရသေးပါ။ Draft ကို public API မှာ မပြသပါ။ Admin editor ထဲမှာသာ draft data ကို ကြည့်နိုင်သည်။
- Admin UI က media အများအပြားကို upload လုပ်နိုင်ပေမယ့် project editor မှာ upload လုပ်ထားသောပုံများကို project နဲ့ attach လုပ်ပေးသည်။
- ဒီ version မှာ public website gallery နဲ့ အလိုအလျောက်ချိတ်မထားသေးပါ။ `integration/frontend-fetch-example.js` ကို လမ်းညွှန်အဖြစ်သုံးပြီး staging မှာ integration စမ်းပါ။
- Restore endpoint ရှိပေမယ့် version picker ကို UI ထဲ မထည့်ရသေးပါ။
- Passwordless Google login ကို Cloudflare Access က ဆောင်ရွက်သည်။ ကိုယ့် Google account တစ်ခုတည်းကို policy ထဲ allow လုပ်ရမည်။

## API လမ်းကြောင်းများ
### Admin (Access protected)
- `GET /api/me`
- `GET /api/health`
- `GET /api/projects?status=all|draft|published|archived`
- `POST /api/projects`
- `GET /api/projects/:id`
- `PUT /api/projects/:id`
- `POST /api/projects/:id/publish`
- `DELETE /api/projects/:id` (archive)
- `DELETE /api/projects/:id?permanent=true` (permanent delete)
- `POST /api/projects/:id/restore/:versionId`
- `GET, POST /api/categories`
- `GET, POST /api/media`
- `GET /media/:mediaId` (admin-only preview)
- `GET /api/activity`

### Public (read-only)
- `GET /api/projects`
- `GET /api/projects?type=ads-design|business-system|ecommerce`
- `GET /api/projects/:slug`
- `GET /media/:mediaId`

## Safety checklist before live
- [ ] D1/R2 resources are new and portfolio-only
- [ ] Admin Worker is protected by Cloudflare Access
- [ ] Access policy includes only your Google account
- [ ] `ACCESS_AUD` and `ADMIN_EMAIL` match
- [ ] API returns 401 when not logged in
- [ ] Draft project does not appear in Public API
- [ ] Published project appears in Public API
- [ ] Archive removes it from Public API
- [ ] Image upload validates type and size
- [ ] Existing public site still works before frontend integration
