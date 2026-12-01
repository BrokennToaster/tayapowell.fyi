# Taya Powell Portfolio

A static professional portfolio hosted on GitHub Pages at `tayapowell.fyi`.
The site has two main pages and two generated viewers. There is no build step
or package manager; HTML, CSS, JavaScript, and media are served directly.

## Pages

- `index.html` is the resume and professional profile.
- `projects.html` is the project portfolio. Its cards and index are generated
  from `assets/js/projects-data.js`.
- `portfolio-viewer.html` generates and displays the downloadable project PDF.
  The resume viewer is generated from `index.html?resume-viewer=1`.

## How the site is organized

### Source files and responsibilities

| File | Responsibility |
| --- | --- |
| `index.html` | Resume text, links to sections, contact buttons, and the button that opens the resume viewer. |
| `projects.html` | Page structure, empty spaces for project lists and their buttons, and the portfolio viewer button. |
| `portfolio-viewer.html` | Portfolio viewer buttons, PDF preview area, status message, and phone preview area. |
| `assets/js/projects-data.js` | Project information in display order, image locations, PDF text, and checks for valid project IDs. |
| `assets/js/projects.js` | Builds project cards and buttons, sizes galleries, opens enlarged images, and reveals cards while scrolling. |
| `assets/js/portfolio-pdf.js` | Opens the portfolio viewer or checks project information, makes the PDF, and builds its phone preview. |
| `assets/js/resume-viewer.js` | Opens the resume viewer, reads current resume text, measures the page, and makes or reuses its PDF. |
| `assets/js/word-documents.js` | Makes editable Word versions of the resume and portfolio from the same information as the PDFs. |
| `assets/js/contact-reveal.js` | Puts the email and phone number in contact buttons and supplies them to both PDFs. |
| `assets/js/desktop-navigation.js` | Adds the floating section menu and buttons, keeping them in step with the original controls. |
| `assets/js/resume-nav.js` | Makes the resume section menu open and close on small screens. |
| `assets/js/back-to-top.js` | Manages the scroll-to-top and scroll-to-bottom shortcuts. |
| `assets/css/shine.css` | The supplied theme and Bootstrap styles. Add site changes elsewhere instead of editing this file. |
| `assets/css/resume-overrides.css` | Site-specific resume, contact, small-screen, and print styles. |
| `assets/css/projects.css` | Project cards, buttons, galleries, enlarged images, and small-screen layout. |
| `assets/css/desktop-navigation.css` | Floating menu, actions, and contact panel. |
| `assets/css/portfolio-viewer.css` | Portfolio viewer and its reflowing preview. |

The JavaScript files load in the order listed in each HTML page. On the
projects page, project information must load before `projects.js` builds the
project buttons and cards. Floating navigation must load after those buttons
exist so it can copy their links. The portfolio viewer needs contact details,
the jsPDF library, and project information before it makes the PDF. The resume
viewer runs from `index.html` and also needs the contact script. If this order
changes, test both viewers and the floating menu.

The compiled theme and bundled libraries are third-party dependencies, not
cleanup targets. `assets/scss/` contains retained theme source but is not
required to serve the site; the incomplete source tree is not a supported
build pipeline. Make site-specific visual changes in the override files.

### How the pages and PDFs get their information

The resume's source of truth is the page markup, not a separate resume data
file. The resume viewer gets a fresh copy of the page, reads the relevant
sections and `data-resume-pdf` text, and makes a short identifier from the
content and `pdfTemplateVersion`. If that identifier matches a saved PDF,
the browser can reuse it; otherwise it makes a new one. The PDF and full-width
preview use the same measured layout. On narrow screens, the text rearranges
into a readable webpage.

The project information supplies both the website and portfolio PDF.
`projects.js` displays the text and creates links to each project's ID.
The PDF maker puts completed projects first, followed by in-progress projects.
It checks each ID and PDF entry and loads all selected images before allowing
a download. It makes one letter-size page per project and uses the same text
and images for the phone preview. In-progress pages are labeled and use the
last highlight for next steps.

Both viewers also offer **Download Word (.docx)** on desktop. The resume uses
editable paragraphs and indented dash lists. The portfolio includes the selected
images, captions, and project links. Both follow the PDFs' fonts and page
structure, but their layouts are not identical. Changes to content or a
different Word version can affect page breaks. Open each download and check its
appearance before sending it.

On desktop, the resume viewer lists Download PDF, Download Word, Open PDF /
Print, and the return link from left to right. The portfolio viewer reverses
this order, placing Download PDF on the right near the button that opens the
viewer. The buttons become compact before wrapping. When they wrap, each return
link stays at the top on the opposite side. On very narrow screens it gets its
own row so the other buttons remain readable. Open PDF / Print opens the same
PDF in a new tab, where the browser's PDF controls can print it. On phones and
tablets, Share / Print sends the PDF to the device's share sheet when available;
the Word button is hidden because the download is unreliable there. If the
resume PDF cannot be made, the resume viewer still offers its browser Print
fallback.

The Word generator lives in `assets/js/word-documents.js`. It receives the
same selected resume text, project text, images, and picture-area sizes used
by the PDF makers. Resume dates and project types use right-aligned tabs;
portfolio images and captions use tables to keep them in columns. If changing
these layouts, check the downloaded files in Word: the resume should fill one
page, and each portfolio project should fit on its own page. Update the Word
script's `?v=` value in both `index.html` and `portfolio-viewer.html` after
editing it.

Word files are made in the visitor's browser. The Word-making library is
downloaded from unpkg only when the Word button is pressed, so an internet
connection is needed for that download. The site checks the library's
contents before running it; resume and project information is not sent to
unpkg. If the library or an image cannot load, the visitor sees an error and
can try again. PDF downloads do not depend on this library.

The original top and floating contact controls share state through the
`resume-contact-change` message. The bottom control is independent. The contact
details are rearranged in the code to discourage casual copying, but are
**not secret**: any visitor can recover them. Do not put passwords or private
information there.

## Editing the site

### Resume and generated PDF

- Edit resume text and structure in `index.html`.
- The profile header's View Project Portfolio link leads directly to
  `projects.html`; the scroll-in sidebar also links to the portfolio. Website
  project titles link directly to their case studies, while generated resume
  project titles remain plain text. The header link is hidden when printing.
- The scroll-in section menu starts open in the desktop side margin when there
  is room, and collapsed on mobile or when the desktop margin is too narrow.
  The section menu can be opened at any width, overlaying the page when the
  margin is too narrow. The open menu has a Hide menu control that restores
  the tab. When the menu overlays the page, clicking or tapping outside it
  also closes it. Escape closes an open menu without also hiding the contact
  strip.
- The resume's top contact control sits opposite View/Print Resume when there
  is room. On mobile it starts closed and opens a large panel over the page;
  the floating contact strip opens automatically after scrolling. On desktop
  the top and floating controls start open. Hiding either control keeps the
  floating details closed until the visitor reopens them. The bottom control
  starts open and operates independently.
  Both generated PDFs include the same contact details. Contact fragments are
  obfuscated, not encrypted: the displayed details are publicly accessible.
- The project page also shows the contact details at the bottom by default.
  Its hide and reopen controls work locally without leaving the project page.
  Email and phone links are underlined in the contact controls on both pages.
  At the bottom of either page, View Resume opens the resume PDF viewer; the
  project page also has a separate Back to Resume link to the website.
- The down-arrow shortcut appears after scrolling and leads to the bottom
  actions; it disappears when those actions enter the viewport. The up arrow
  appears above it after scrolling farther.
- Add `data-resume-pdf` to each work-experience bullet that should appear in the
  generated PDF. Give the attribute a value for a concise or combined
  resume-only version; leave it empty to use the website text. Update combined
  versions when their related website bullets change. If an entry has no marked
  bullets, its first three are used.
- For a shorter generated skills line, add a `data-resume-pdf` value to its
  list item. Without a value, the website text is used.
- `assets/js/resume-viewer.js` reads the current resume page before reusing a
  cached PDF, then regenerates the one-page PDF when its content fingerprint or
  template version changes. If the source cannot be refreshed, it warns in the
  console and uses the loaded page. Missing contact details stop generation
  with an error instead of producing an incomplete resume.
- Increment `pdfTemplateVersion` in that script when changing PDF layout or
  generation behavior. Update the script's `?v=` value in `index.html` when
  changing the script itself so browsers fetch the new version.
- The full-width preview, download, and print share a measured one-page layout.
  Narrow screens use a reflowing HTML view, which also remains available for
  preview and printing when the PDF library is unavailable. In the reflowing
  view, the phone number, email, and link labels stay intact while the contact
  line wraps between items or at normal word boundaries.
- Back to Website closes the script-opened viewer when its original site tab is
  still accessible on the site. If that tab is closed, has navigated away, or
  cannot be accessed, the viewer navigates to the site instead. A browser that
  refuses to close the viewer also falls back to navigation.

#### Resume editorial procedure

Follow this procedure whenever new material is added or the resume is revised.
The generator assembles the selected site text and formats it; it does not
rewrite, choose the strongest evidence, or check claims automatically.
Regeneration alone is not a substitute for this review.

1. Review the current resume in `index.html` and relevant project case studies
   in `assets/js/projects-data.js`. Those case studies do not automatically
   become resume entries. Add supported material to `index.html` and select or
   revise the corresponding `data-resume-pdf` text as appropriate.
2. Use the site's professional summary verbatim: `.resume-summary-desc` is the
   source for the viewer and PDF. Do not write a separate or shortened summary.
3. Apply Lean, Accurate, Reliable, and Direct (LARD) technical writing across
   the other resume content. Combine related bullets where useful, remove
   repetition, and use concise, natural sentences with periods rather than
   semicolons. Keep substantive achievements, measurable results, meaningful
   context, all existing experience and project entries, education, and the
   award. Preserve the capstone's nearly half reduction in report length.
4. Emphasize documented work applicable to product development, such as design,
   CAD, prototyping, testing, fabrication, and technical communication, while
   retaining engineering experience. Check each rewritten or combined claim
   against its website sources, including neighboring unmarked bullets. Do not
   invent outcomes, responsibilities, skills, causation, or implications. If
   an impressive detail cannot be supported by the site, omit it or confirm
   and add its source first.
5. Review the marked bullets and skills overrides, including for newly added
   roles. If a role has no marked bullets, the generator takes only its first
   three; explicitly select them when that would omit important evidence. Use
   any available space for additional supported details rather than filler.
6. Open the viewer after saving changes so it checks the current site and
   regenerates when its content or template changes. Compare the full-width
   preview, downloaded PDF, and browser Print output: all should use the same
   clean one-page layout, typography, section spacing, balanced top and bottom
   margins, bold skills labels, and clear, clickable links. Check readability
   at normal viewing size and revise wording rather than relying on shrinking
   the type. Avoid bullet lines ending with only one or two words when possible.
   Verify the summary, entries, award, and significant metrics against the
   site in both outputs. Also check the responsive narrow-screen view.

### Projects and images

- Add completed projects to `window.PROJECTS` in `assets/js/projects-data.js`.
  Arrange them by relevance to product development and demonstrated impact;
  the website and downloadable portfolio follow that order.
- Add ongoing work to `window.PROJECTS_IN_PROGRESS` in the same file. It uses
  the same case-study fields and appears in a separate section on the projects
  page, its project-button index, and the floating section menu. Each also has
  a clearly labeled page after the completed projects in the portfolio PDF.
  When a project is complete, move it to `window.PROJECTS` and update its
  curated `portfolioPdf` fields.
- Assign each project a unique, permanent lowercase, hyphenated `id`; do not
  reuse IDs between the two arrays or use `project-N`, which is reserved for
  links from older portfolio PDFs.
- Keep project content in the data file and rendering/layout behavior in
  `assets/js/projects.js` and `assets/css/projects.css`.
- Each gallery image should have a descriptive `alt` value. Use `caption` for
  visible context and `newRow: true` when a desktop gallery needs a deliberate
  row break.
- Website fields such as `context`, `objective`, `stats`, `hero`, `sections`,
  `impact`, and `tags` are optional; omit fields that do not apply. Section
  `items` are bullet strings. A section with at least three images, or with
  `stack: true`, is rendered as a gallery. `layout` selects a project CSS
  gallery variant. Keep explanatory copy and images together in the section
  they illustrate.
- Optional project fields and an example are documented at the top of
  `projects-data.js`; gallery-layout rules are in `projects.css`.
- Store project media in `assets/images/projects/` and use repository-relative
  paths in the data.
- The project page's **View / Download Portfolio** link opens
  `portfolio-viewer.html`, which generates a letter-size page for every project
  in the order of `window.PROJECTS`, followed by `window.PROJECTS_IN_PROGRESS`.
  The desktop preview, download, and PDF print view use the same PDF. The
  layout and viewer behavior are in
  `assets/js/portfolio-pdf.js`; it uses bundled jsPDF and the selected site
  images. PDF preview support varies by browser, so the viewer also provides
  direct open and download links. Below 850px, a readable HTML preview reflows
  the same curated project text and images rather than relying on the embedded
  PDF viewer. Update `renderMobilePreview` in `portfolio-pdf.js` alongside
  changes to PDF content. On phones and tablets, Share / Print passes the
  generated PDF to the native share sheet, matching the resume viewer. If
  file sharing is unavailable or fails, browser printing uses the reflowed
  preview and may have a different page layout; dismissing the share sheet
  does not invoke printing. Desktop retains its PDF open and download links.
  Back to Projects asks the original projects tab to take focus and closes a
  script-opened viewer only after that tab confirms it is visible and focused.
  If focus cannot be confirmed, the opener has closed or navigated away, or
  the browser refuses to close the viewer, it navigates to the projects page
  in the current tab instead.
- Give every project a `portfolioPdf` object with a short `title`, a concise
  `summary`, an array of `highlights`, and one to six `images` objects with
  `src` and descriptive `caption` fields. Choose the most useful visuals and
  application-relevant evidence from the case study; do not invent claims.
  Update the curated PDF copy and image selections whenever the source project
  changes. New projects appear in the download after their PDF fields are
  added. Missing fields, image failures, or copy that exceeds the fixed page
  layout produce an error rather than a partial or truncated download.
- The PDF follows the supplied statics portfolio's serif contact header, rule,
  project description, photo grid, and closing impact paragraph. The final
  `highlights` item is the impact (or next steps for work in progress);
  preceding items form the approach paragraph.
- The PDF is generated fresh on each viewer load. All project data and selected
  images are validated or loaded before download links are shown. If an image
  cannot load or copy and captions leave too little room, the viewer reports
  the error; fix the named image or shorten the relevant copy, then reload.
  Each project's PDF link uses its stable ID. Legacy numbered anchors for the
  original four projects remain attached to those projects after reordering.
- Keep the contact details in `assets/js/contact-reveal.js` current; both PDF
  generators use its decoded values. After changing that script, update its
  `?v=` in `index.html`, `projects.html`, and `portfolio-viewer.html`.
- After editing project or PDF data, update the corresponding script's `?v=`
  in both `projects.html` and `portfolio-viewer.html` when applicable.
  Download the PDF and inspect every page for legibility,
  accurate claims and captions, image quality, and one page per project.

### Styles and interactions

- `assets/css/shine.css` is the compiled Shine/Bootstrap theme. It is a bundled
  dependency; add site-specific styles to `resume-overrides.css` or
  `projects.css` instead.
- `assets/js/contact-reveal.js`, `resume-nav.js`, and `back-to-top.js` each own
  one small, independent interaction. Keep them separate so page behavior is
  easy to locate and change.
- The resume section links use centered three-and-two rows with consistent
  spacing when their container is too narrow for one row; update that rule in
  `assets/css/resume-overrides.css` if the number of links changes. On phones,
  the enhanced navigation remains a collapsible menu.
- `assets/js/resume-viewer.js` handles the resume viewer links on both pages
  and reuses the same viewer tab. Keep its cache version in both pages in sync.
- `assets/js/desktop-navigation.js` and `assets/css/desktop-navigation.css`
  add floating counterparts after the original controls scroll out of view,
  including Back to Resume on the projects page.
  The side menu copies the current section or project links and adds the
  header portfolio destination after Projects on the resume page; keep its
  script after `projects.js`, which creates the project index. Its viewer actions
  delegate ordinary clicks to the original links to preserve their named-tab
  behavior. `contact-reveal.js` emits `resume-contact-change` after updating
  the original contact links; the floating panel mirrors those links and
  opens automatically unless the visitor has hidden it. On mobile, the top
  control starts closed and opens a large panel without changing the compact
  floating panel.
  Original controls remain in place, focus returns to an available control
  when floating controls disappear, and floating controls are hidden for print.
- `assets/js/projects.js` renders cards from project data and controls image
  loading, lightbox behavior, and scroll reveal.
- Bump the matching `?v=` value in the page markup whenever a changed CSS,
  JavaScript, or project-data file needs to bypass browser caches.
- The Font Awesome `js/all.js` bundle and its license are retained because the
  back-to-top control uses its icon. The bundled theme Sass source is not part
  of the site's serving or editing workflow.

### Adding a project

1. Choose a stable lowercase, hyphenated ID and check it against **both**
   project arrays. Never change an existing ID merely to reorder a project.
2. Save optimized images in `assets/images/projects/` and use their
   repository-relative paths. Only add images you have permission to publish;
   keep original source archives and presentations out of the website unless
   they are intentionally public.
3. Add a record to the completed or in-progress array. Follow the documented
   example in `projects-data.js`: use a descriptive title, concise context
   and objective, relevant process sections, and descriptive image alt text.
4. Add `portfolioPdf` with its own short title and summary, one or more
   highlights, and one to six captioned image references. All highlights except
   the last become the approach; the last is the impact or, for an
   in-progress project, next steps. Keep the copy short enough to fit the fixed
   PDF page and ensure claims match the case study.
5. Update the project-data cache version in both HTML entry points, start the
   preview server, and check the new index link, card, images, lightbox, and
   generated PDF page. Verify the in-progress menu as well when applicable.
   Repeat at a narrow viewport and the approved 720px-tall desktop viewport.

## Local preview and checks

From the repository root on Windows, run:

```powershell
py -m http.server 8123
```

Open `http://localhost:8123/` and `http://localhost:8123/projects.html`.
There is no automated test runner. Before publishing, verify:

1. Both pages and their images load without console or network errors.
2. The resume menu, contact reveal, print/PDF viewer, project index, lightbox
   (including Escape to close), and back-to-top control work.
3. There is no horizontal page scrolling at narrow and standard phone widths,
   and text wraps at normal word boundaries.
4. The project gallery still matches its approved desktop appearance at a
   720px-tall viewport, and individual photos fit within the screen at
   intermediate widths and short viewport heights.
5. The downloaded resume PDF fits on one page and contains the intended marked
   experience bullets. Check that Open PDF / Print opens it, and that the
   browser Print fallback still works when PDF generation is unavailable.
6. Reduced-motion preferences disable nonessential animations.
7. The portfolio PDF downloads with one consistently formatted page per
   project, correctly captioned images, and working project links. Check the
   reflowed preview on a phone for complete text, images, captions, and links.
8. On both pages at 768px and wider, scroll past the original navigation and
   top bar. Check the Sections menu, sticky actions, keyboard focus and Escape,
   and the contact reveal before and after returning to the top. Confirm the
   mobile top panel, automatically opened floating contact strip, links, and
   hide controls work, and floating controls are absent in print. Check that
   each page's bottom contact details start open and can be hidden and reopened.
9. Download both Word files and open them in Word. Check their page counts,
   editable text, contact links, portfolio images, captions, and project links.

### Troubleshooting

- **A project is missing or its links do not work:** inspect the browser
  console for data or duplicate-ID errors, check the project array and stable
  ID, then reload after updating the project-data version in both pages.
- **The portfolio PDF does not appear:** read the viewer status and console.
  A project without complete `portfolioPdf` fields, an unavailable image, or
  text that does not fit stops the entire download. Correct the named content
  or image and reload; do not remove validation to hide the failure.
- **A resume change is absent from the PDF:** open the viewer again and check
  the console for a failed source refresh. Check the source selectors and
  `data-resume-pdf` overrides; when changing PDF generation rather than
  content, increment `pdfTemplateVersion` and the script cache version.
- **A PDF cannot be embedded or shared:** use Open PDF / Print or Download PDF
  on desktop. On mobile, Share / Print uses native sharing when available and
  falls back to printing the reflowed preview, which may paginate differently.
- **A Word download fails:** check the displayed error and internet connection.
  The Word library must load from unpkg, and every selected project image must
  be available. Reload the viewer and try again. The PDF remains available
  independently.
- **An image or icon is missing:** check the browser network panel and the
  exact path and capitalization. Project images must exist in the repository;
  Bootstrap Icons and the font require their external providers.

### Publishing

Review the change list and inspect newly added files before staging. Include
the project media actually referenced by the site; do not accidentally publish
local documents, source archives, credentials, or other unrelated files.
Run `git diff --check`, perform the relevant browser checks above, and review
the staged diff before committing and pushing to the configured remote.

## Hosting and project files

- `CNAME` sets the custom GitHub Pages domain.
- `robots.txt` declares crawler content signals and crawler-specific rules.
- `.gitignore` excludes local documents, environment files, and operating
  system artifacts from the website repository. The local preview server can
  still serve ignored files, so do not expose it publicly.
- `assets/images/` contains the profile image and project photography.
- `Profile.jpg` remains at the repository root because both HTML pages use that
  path.

## Third-party credits and licenses

The site uses the free Shine resume theme by Xiaoying Riley / 3rd Wave Media.
The theme requires its linked footer attribution to remain in place. The
template may not be resold, sublicensed, or redistributed on its own; its
original details and license are available from the
[Shine theme page](https://themes.3rdwavemedia.com/bootstrap-templates/resume/shine-free-bootstrap-5-light-mode-resume-cv-template-for-developers/).

Font Awesome files retain their embedded attribution and the
`assets/fontawesome/LICENSE.txt` license. jsPDF is bundled in
`assets/js/jspdf.umd.min.js`; Bootstrap Icons and the Inter font are loaded from
their external providers. Word downloads load the MIT-licensed
[docx library, version 9.5.1](https://www.npmjs.com/package/docx/v/9.5.1)
from unpkg.
