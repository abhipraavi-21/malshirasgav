# Gram Panchayat Malshiras · ग्रामपंचायत माळशिरस

A bilingual prototype for Malshiras, Purandar Taluka, Pune District, Maharashtra. Marathi uses root URLs and English uses `/en`. The public prototype can run with no database. The administration workspace, signed-in sessions and publication workflow require MySQL.

## Run locally

Use Node.js 22.12 or newer and npm. Run from this directory.

```sh
npm ci
npm run dev
```

For a single local server with the built site and API:

```sh
npm run build
npm start
```

Open `http://127.0.0.1:3000`. The health endpoint is `/api/health`. In Vite development, start Express separately on port 3000 to use its proxy.

## Configure MySQL and admin

1. Create a MySQL 8.4 database with `utf8mb4`. Give the migration account schema privileges. Give the application a dedicated account with the minimum required data access. Keep database and media storage on trusted systems.
2. Copy `.env.example` to `.env` and set `DATABASE_URL`. Percent-encode special characters in credentials. Run the versioned migrations once from the deployment job.
3. Create the first admin with a local password manager. The setup command reads the password from standard input, requires at least 14 characters and stores a bcrypt hash. End input after the password. The default role is `administrator`. Optional last arguments are `editor` and `reviewer`.

```sh
npm run db:migrate
npm run admin:create -- YOUR_ADMIN_USERNAME
```

Open `/admin` or `/en/admin`. New records start as drafts. Editors can submit drafts for review. Reviewers can approve verified records with a reference or send them back. Administrators can publish approved records and archive published records. Public attachments are served only while a published public record references them. Uploaded PDFs are delivered as downloads. The app does not accept public enquiries, grievances, payments or document submissions.

The content store uses relational records and translations with a constrained content type, plus per-type validation for structured fields on projects, representatives, schemes and other applicable records. The prototype directories and historical figures live in `src/content.js` and render without a database. Create published service or scheme records using matching URL slugs to replace those entries. Add custom pages with kind `pages` and an existing page slug. Add published homepage banners with image attachments and a local destination URL. Statistics override the demo strip with slugs `population`, `households`, `literacy` and `area` and a formatted value in each language's body. Content modules with limited public presentation are listed below.

## Deploy a review environment

- **Express and MySQL on a VPS.** Apply migrations, build the site and run the server under a supervised unprivileged account. Set `NODE_ENV=production`, `DATABASE_URL`, `PUBLIC_ORIGIN` to the exact HTTPS origin without a trailing slash, and `MEDIA_DIR` to a persistent directory. Bind Express to loopback. Use the supplied [Nginx template](deploy/nginx.conf) with your domain and certificate paths. Provision a certificate through your hosting provider or ACME, then verify automatic renewal and test the proxy before reload.
- **Static Vercel review demo.** Use the included Vercel configuration and `dist` as output. The published-content API, authenticated admin and uploads require Express and MySQL. If using a split deployment, proxy `/api` and `/media` on the public origin to Express, ahead of the SPA fallback. Preserve the request Origin and configure Express for the public host. Test session cookies, CSRF protection and media delivery through that proxy.
- Pass the approved origin as `PUBLIC_ORIGIN` to `npm run build` to generate canonical and alternate links, sitemap and QR image. Set `VITE_SHOW_PORTAL_QR=true` at build time to display the QR on the contact page. The prototype ships with noindex and a restrictive robots file.
- Keep daily encrypted backups of the database and persistent media, and confirm restoration on a separate host. Use a credentials file with restrictive permissions for noninteractive backups. For example, use `mysqldump --login-path=malshiras-backup --single-transaction malshiras > database.sql`, then back up `MEDIA_DIR`. Restore the SQL into an empty recovery database with `mysql --login-path=malshiras-recovery malshiras < database.sql`, restore the corresponding media snapshot, apply pending migrations, and verify login, published records and attachments before switching traffic.
- Configure an approved antivirus or sandbox scanning step for PDF uploads before opening admin access to additional staff. Review retention and orphaned-upload cleanup with the site operator. App backups and logs are operational tasks.

## Verification

`npm test` runs schema and role-workflow tests. For the MySQL integration test, start the API with a disposable test database, create a test admin, and provide `TEST_API_ORIGIN`, `TEST_API_USER` and `TEST_API_PASSWORD_FILE` to the test process. The test creates an image and notice fixture and deletes the notice after testing. The detached file can be discarded with the disposable database and media directory.

## Public launch requirements

- Confirm the 2011 population, household, area and literacy figures, village identifiers and provisional school entries against official records.
- Approve office contact details, representatives, heritage copy, government links and all public notices and documents. Check link availability and verify scheme eligibility on the responsible departments’ portals.
- Review remaining module integrations. This build supports a published branding record with slug `branding` in Website Settings, per-page browser metadata from published SEO records using the page slug (or `home`), and approved outbound video entries in Gallery with category `video`. Server-side metadata for dynamic published records, analytics and Search Console are pending. The prototype uses a directions panel that opens the supplied Google Maps link. It does not embed a map.
- Complete the security, GIGW and WCAG reviews and measure Lighthouse scores on the intended deployment. No certification or production approval is implied.

## Sources and photography

The Census figures and identifiers are provisional inputs from the supplied brief. The temple overview uses the [National Culture Fund 2018–19 annual report](https://ncf.nic.in/annual_reports/NCF_2018-19_ENGLISH.pdf#page=39).

Temple photography by **Amit Chippa**, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). Images were resized and transcoded to WebP and display responsive crops. The adapted images retain the original license.

- [Temple exterior](https://commons.wikimedia.org/wiki/File:Bhuleshwar_Temple_Malsiras_Pune_Exterior.jpg)
- [Temple interior](https://commons.wikimedia.org/wiki/File:Bhuleshwar_Temple_Malsiras_Pune_Interior_01.jpg)
- [Temple hill from the village](https://commons.wikimedia.org/wiki/File:Bhuleshwar_Temple_Malsiras_Pune_longShot.jpg)

### December 2026 editorial update

The bilingual public content is maintained in `src/content.js`, `src/editorial.js`, `src/guidance.js` and `src/village-data.js`. Census tables and charts use the 2011 reference year. The Pune handbook’s village row 556465 substantiates the population and workforce counts. The school and health amenity figures are historical directory entries. The school names, administrative details and route estimates are provisional. The areas listed are total geographical area. Average household size and density are derived from the historical population, households and total area.

The Aaple Sarkar and Rural Development listings describe notified services. Some government listings differ on timelines or online availability, so the information pages direct residents to confirm the applicable notification and submission route. Confirm local service procedures, fees, facilities and office contacts before an official launch. Published service and scheme records take precedence over the bundled guides.

## 2026–27 campaign review

The [11 October 2026 Government Resolution and Annexure A](https://cdnbbsr.s3waas.gov.in/s37cac11e2f46ed46c339ec3d569853759/uploads/2026/10/202610261328309016.pdf) are the source for the eight-component, 55-criterion index. The portal links the relevant PDF pages for official thresholds, qualifiers and scoring. It displays approved local records and calculates a percentage only if the record supplies a positive target and an achieved value. This percentage is the fraction of the recorded target. It is distinct from the government's evaluation.

Apply migration 003 before starting the updated backend. Use the existing draft, review, approval and publication workflow. Published campaign settings with slug `2026-27` can supply the approved participation statement, population category and dates. Create campaign progress records with the questionnaire version `2026-10-11`, Annexure A identifier and reporting period. Use separate rows for multiple approved measurements under a criterion. Use the source field to document the unit and interpretation of the target. Programme records can link back to their criterion. Project comparison photos require two actual images and dated captions. The admin section supports image/PDF upload, and the public evidence view supports PDF preview and downloads.

Keep confidential entries in **Internal evidence**. Its files require admin authentication. Use a separate, redacted upload for any public copy. Review documents for personal information before attaching them to public records. Upload redacted copies as separate attachments. No local participation, projects, awards, expenditure or outcomes are seeded. Publish office phone, email and hours by editing the contact page record and adding the approved fields.

For the campaign summary QR code, build with both `PUBLIC_ORIGIN` and `VITE_SHOW_PORTAL_QR=true`. The static build includes bilingual metadata for every criterion. Keep the existing robots restrictions until administrative approval. Google Analytics and Search Console are inactive. An approved operator can attach Search Console to the final domain with DNS verification and register the generated sitemap once indexing is authorised.
