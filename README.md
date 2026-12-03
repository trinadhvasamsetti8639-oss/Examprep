# 📚 ExamPrep AI

A free, serverless web app for **UPSC Civil Services, SSC, Bank (IBPS/SBI), RRB, APPSC Group 1 & 2, Endowment Officer and other APPSC** aspirants.
Upload a study PDF, choose a **topic and page range**, and get:

| Feature | Output |
|---|---|
| 📝 Notes | Exam-oriented notes with page references, quick revision, likely questions → `.md`, `.doc`, PDF (print) |
| 📽 PPT | Slides with topic images and speaker notes → `.pptx` |
| 🧠 Mind map | Colour-coded 3-level map → `.svg`, `.png` |
| ⏱ Online exam | Timed mock test, you set number of questions, difficulty, time, negative marking; palette, scoring, review with explanations, history |
| 🎬 Video | Narrated slideshow of the topic (browser text-to-speech; Telugu/Hindi/English) |
| 🖼 Images | Topic images (AI-generated or real from Wikimedia Commons) |

Notes, slides, maps and exams can be produced in **English, Telugu, Hindi or English + Telugu**.

---
## USER MANUAL

### 1. Requirements
- A modern browser (Chrome / Edge recommended; needed for Telugu voice).
- An **AI API key** (one of): Anthropic (console.anthropic.com), OpenAI (platform.openai.com), Google Gemini (aistudio.google.com – has a free tier).
- Internet connection. No server, no database, no installation.

### 2. Run it
**Option A – On your computer**
1. Download/clone this repo and open a terminal in the folder.
2. Run `python -m http.server 8000`  (or `npx serve`).
3. Open `http://localhost:8000`.

**Option B – Host free on GitHub Pages (use from phone, too)**
1. Create a GitHub repository and upload all files (`index.html`, `app.js`, `style.css`, `README.md`).
   Or via git: `git init && git add . && git commit -m "ExamPrep AI" && git branch -M main && git remote add origin <your-repo-url> && git push -u origin main`
2. Repo → **Settings → Pages** → Source: *Deploy from a branch* → Branch `main`, folder `/ (root)` → Save.
3. After ~1 minute open `https://<your-username>.github.io/<repo-name>/`.

> Opening `index.html` by double-click may block some features; use A or B.

### 3. First-time setup
1. Click **⚙ Settings**.
2. Choose the AI provider, keep or change the model, paste your **API key**.
3. Choose **Image source**: *AI-generated* (free, creative), *Real images* (Wikimedia Commons, good for maps/monuments/people) or *No images*.
4. **Save**. The key stays only in your browser's localStorage and is sent only to the provider you chose.

### 4. Using the app
**Step 1 – Source (left panel)**
1. Click the file box and select your PDF (text-based PDFs only). The status shows page count.
2. Set **Pages from / to** (e.g. 45 to 62). Only these pages are analysed.
3. Optionally type a **Topic focus** (e.g. *Vijayanagara administration*); the AI concentrates on it within those pages.
4. Pick your **Exam** (changes the question/notes style) and **Language**.

**Step 2 – Pick a tab and click Generate**
- **Notes** → *Generate notes*. Download `.md`, `.doc`, or 🖨 *PDF* (print dialog → Save as PDF).
- **PPT** → set number of slides → *Generate slides* → review → *⬇ .pptx*. Speaker notes contain narration.
- **Mind map** → *Generate mind map* → download SVG/PNG.
- **Exam** → set **Questions**, **Difficulty**, **Time (min)**, optional **negative marking (−0.25)** → *Generate & start exam*.
  - Click an option to answer; *Clear* removes it; use Prev/Next or the number palette (green = answered).
  - Timer runs at the top; exam auto-submits at 0:00 or when you press **Submit**.
  - Result page: score, accuracy, correct answers with explanations, **Retake**. *📊 History* lists past attempts (saved on this device).
- **Video** → set slides → *Generate & play*. The deck plays with images and spoken narration; **■ Stop** ends it.
- **Images** → *Generate topic images*, then ⬇ save any image.

### 5. Tips
- Use 5–40 pages per run for best quality (the app sends up to ~90,000 characters).
- Generate exam questions from a *narrow* topic for deeper questions; use *Mixed* difficulty for full mocks.
- For Telugu speech, install the Telugu voice in your OS/browser settings; otherwise narration falls back to a default voice.
- AI can make mistakes: verify facts, dates and figures against your standard books.

### 6. Troubleshooting
| Problem | Fix |
|---|---|
| "Add your API key" | ⚙ Settings → paste key → Save |
| 401/403/quota error | Check key, billing/quota, or switch provider/model |
| "scanned PDF?" warning | PDF has no text layer. OCR it first (e.g. Google Drive/Adobe), then upload |
| No images | Image source = *No images*, or the image site is blocked; try the other source |
| JSON error | Click Generate again, or reduce page range |
| Exam has fewer questions | AI returned duplicates/invalid items; generate again |

### 7. Privacy
Everything runs in your browser. PDF text is sent only to the AI provider you select, for generation. No data is stored on any server of this project.

### 8. Project structure & customising
```
index.html  – layout & tabs        style.css – styling
app.js      – PDF parsing, AI calls, notes, PPT, mind map, exam, video, images
```
- Add exams: edit the `#exam` `<option>` list in `index.html`.
- Change prompts: edit the prompt strings in `app.js`.
- Add providers: extend the `ai()` function.

### 9. Known limits
No OCR for scanned PDFs; "Video" is an in-browser narrated slideshow (not an exported MP4); API usage is billed by your provider.

Libraries (CDN): pdf.js, PptxGenJS. License: MIT.
