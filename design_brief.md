# Design Brief: Zutaten-Analyse Dashboard

## 1. App Analysis

### What This App Does
Zutaten-Analyse is a food ingredient analysis application that helps users track and evaluate food ingredients (Zutaten) and product analyses (Analysen). Users maintain a database of ingredients with health ratings, allergen information, and regulatory status. They can then analyze products by linking recognized ingredients and generating overall health assessments.

### Who Uses This
Health-conscious consumers, nutritionists, or food quality managers who want to quickly assess whether food products contain problematic ingredients. They may have allergies or dietary restrictions and need to make informed purchasing decisions.

### The ONE Thing Users Care About Most
**The overall health picture of their analyzed products** - at a glance, users want to know: "Are my recent product analyses showing good or bad results?" This means showing the distribution of product ratings (Empfehlenswert vs. Nicht empfehlenswert) as the hero element.

### Primary Actions (IMPORTANT!)
1. **Neue Analyse erstellen** → Primary Action Button (most common: scan/add a new product analysis)
2. **Zutat hinzufügen** → Secondary action (add a new ingredient to the database)
3. **Analyse bearbeiten** → Edit existing product analysis
4. **Zutat bearbeiten** → Edit ingredient details

---

## 2. What Makes This Design Distinctive

### Visual Identity
This dashboard uses a **clean, clinical aesthetic with organic green accents** - reflecting the health/food domain. The warm cream background creates an approachable, non-sterile feel while the sage green accent conveys freshness and natural ingredients. The design feels like a premium health app, not a cold data tool.

### Layout Strategy
- **Hero element:** A large donut chart showing the distribution of product ratings (Gesamtbewertung), taking 40% of the first viewport on desktop, centered and prominent
- **Asymmetric desktop layout:** 60/40 split - left side has hero + recent analyses, right side has ingredient stats and quick filters
- **Visual interest through:** Size variation (hero chart is 3x larger than stat cards), typography hierarchy (bold numbers, light labels), and color-coded badges for health ratings
- **Secondary elements:** Compact stat cards below hero showing key metrics (total ingredients, problematic count, allergen warnings)

### Unique Element
**Health rating badges with gradient fills** - Each Gesundheitsbewertung level has its own gradient:
- Unbedenklich: soft green gradient (safe, natural)
- Akzeptabel: warm yellow gradient (caution)
- Bedenklich: orange gradient (warning)
- Zu vermeiden: red gradient (danger)

These badges appear throughout the interface, creating instant visual recognition of health status.

---

## 3. Theme & Colors

### Font
- **Family:** Plus Jakarta Sans
- **URL:** `https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700&display=swap`
- **Why this font:** Plus Jakarta Sans is professional yet warm, with excellent readability for data-heavy interfaces. Its geometric forms feel modern and trustworthy - perfect for a health-focused app.

### Color Palette
All colors as complete hsl() functions:

| Purpose | Color | CSS Variable |
|---------|-------|--------------|
| Page background | `hsl(45 30% 97%)` | `--background` |
| Main text | `hsl(150 10% 15%)` | `--foreground` |
| Card background | `hsl(0 0% 100%)` | `--card` |
| Card text | `hsl(150 10% 15%)` | `--card-foreground` |
| Borders | `hsl(45 15% 88%)` | `--border` |
| Primary action | `hsl(152 45% 38%)` | `--primary` |
| Text on primary | `hsl(0 0% 100%)` | `--primary-foreground` |
| Accent highlight | `hsl(152 35% 45%)` | `--accent` |
| Muted background | `hsl(45 20% 94%)` | `--muted` |
| Muted text | `hsl(150 5% 45%)` | `--muted-foreground` |
| Success/positive | `hsl(142 70% 40%)` | (component use) |
| Error/negative | `hsl(0 72% 51%)` | `--destructive` |

### Why These Colors
The **warm cream background** (hsl(45 30% 97%)) creates a cozy, organic feeling unlike sterile white. The **sage green primary** (hsl(152 45% 38%)) represents health, freshness, and natural ingredients. Together they create a palette that feels trustworthy and approachable - crucial for a health decision-making tool.

### Background Treatment
The background uses a subtle warm off-white with a barely perceptible grain texture achieved through a CSS gradient. This adds organic depth without distraction.

---

## 4. Mobile Layout (Phone)

### Layout Approach
Mobile prioritizes scannable information with the hero metric dominating the fold. The donut chart is replaced with a simpler large number + progress bar showing "% empfehlenswert" - more thumb-friendly and instantly readable.

### What Users See (Top to Bottom)

**Header:**
- App title "Zutaten-Analyse" (left, 18px semibold)
- "+" button for new analysis (right, primary color circle)

**Hero Section (The FIRST thing users see):**
- Large percentage number showing "% Empfehlenswert" (e.g., "73%")
- Takes 35% of viewport height
- 64px bold number in primary green
- Below: small text "der Produkte empfehlenswert"
- Subtle progress bar underneath showing the ratio visually
- **Why hero:** Users want instant answer to "How healthy are my analyzed products?"

**Section 2: Gesundheits-Übersicht (Health Overview)**
- Horizontal scrollable row of 4 compact stat cards
- Each card: colored icon + number + label
- Cards: Unbedenklich (green), Akzeptabel (yellow), Bedenklich (orange), Zu vermeiden (red)
- Shows count of ingredients per health category
- 80px wide each, tight spacing

**Section 3: Letzte Analysen (Recent Analyses)**
- Vertical list of recent product analyses
- Each card: Product name + date + Gesamtbewertung badge
- Shows last 5 analyses
- Tap to view/edit details

**Section 4: Allergene-Warnung (Allergen Alerts)**
- If user has analyzed products with common allergens
- Compact warning cards showing allergen counts
- Scrollable horizontal if many

**Bottom Navigation / Action:**
- Fixed bottom bar with two tabs: "Analysen" and "Zutaten"
- FAB (Floating Action Button) for "Neue Analyse" in primary green, bottom-right

### Mobile-Specific Adaptations
- Donut chart → percentage + progress bar
- Side-by-side stats → horizontal scroll
- Tables → card lists
- All touch targets minimum 44px

### Touch Targets
- All buttons minimum 44x44px
- Cards have 12px padding for comfortable tap
- FAB is 56px diameter

### Interactive Elements
- Product analysis cards tap → opens detail sheet
- Ingredient cards tap → opens edit dialog
- Stat cards tap → filters list to that category

---

## 5. Desktop Layout

### Overall Structure
**Two-column layout with 60/40 split:**
- Left column (60%): Hero chart + Recent analyses table
- Right column (40%): Stats overview + Ingredient quick list + Filters

Eye flow: Hero chart (center-left) → Stats (right) → Recent analyses (below hero)

### Section Layout
**Top area (full width):**
- Header with title "Zutaten-Analyse Dashboard" and primary action button "Neue Analyse"

**Left column (60%):**
- Hero: Large donut chart showing Gesamtbewertung distribution
- Chart title: "Produktbewertungen im Überblick"
- Below chart: Recent Analysen table (10 rows, sortable by date)

**Right column (40%):**
- Top: 4 stat cards in 2x2 grid (Gesundheitsbewertung counts for Zutaten)
- Middle: "Bedenkliche Zutaten" quick list (problematic ingredients)
- Bottom: "Allergene-Übersicht" - badge cloud of allergens in database

### What Appears on Hover
- Table rows highlight with slight background change
- Cards elevate with subtle shadow
- Badges show tooltip with full description
- Chart segments show exact count + percentage

### Clickable/Interactive Areas
- Donut chart segments → filters analysis list to that rating
- Table rows → opens analysis detail dialog
- Stat cards → filters to that health category
- Allergen badges → shows ingredients with that allergen

---

## 6. Components

### Hero KPI
The MOST important metric that users see first.

- **Title:** Produktbewertungen im Überblick
- **Data source:** Analyse app
- **Calculation:** Count of analyses grouped by gesamtbewertung field
- **Display:** Donut chart (desktop) / Percentage + progress bar (mobile)
- **Context shown:** Percentage of "empfehlenswert" products, total count
- **Why this is the hero:** Users want instant health assessment of their analyzed products

### Secondary KPIs

**Unbedenkliche Zutaten**
- Source: Zutat app
- Calculation: Count where gesundheitsbewertung = 'unbedenklich'
- Format: number
- Display: Stat card with green icon

**Akzeptable Zutaten**
- Source: Zutat app
- Calculation: Count where gesundheitsbewertung = 'akzeptabel'
- Format: number
- Display: Stat card with yellow icon

**Bedenkliche Zutaten**
- Source: Zutat app
- Calculation: Count where gesundheitsbewertung = 'bedenklich'
- Format: number
- Display: Stat card with orange icon

**Zu vermeidende Zutaten**
- Source: Zutat app
- Calculation: Count where gesundheitsbewertung = 'zu_vermeiden'
- Format: number
- Display: Stat card with red icon

### Chart
- **Type:** Donut chart - shows part-to-whole relationship clearly, leaves center for summary stat
- **Title:** Produktbewertungen
- **What question it answers:** "What's the distribution of my product health ratings?"
- **Data source:** Analyse app (gesamtbewertung field)
- **Segments:** empfehlenswert (green), akzeptabel (yellow), bedingt_empfehlenswert (orange), nicht_empfehlenswert (red)
- **Center:** Total count of analyses
- **Mobile simplification:** Replace with percentage + horizontal progress bar

### Lists/Tables

**Letzte Analysen (Recent Analyses)**
- Purpose: Quick access to recent product analyses
- Source: Analyse app
- Fields shown: produktname, analysedatum, gesamtbewertung (as badge)
- Mobile style: cards with product name, date, rating badge
- Desktop style: table with sortable columns
- Sort: By analysedatum descending (newest first)
- Limit: 10 items (with "Alle anzeigen" link)

**Bedenkliche Zutaten (Problematic Ingredients)**
- Purpose: Quick warning about concerning ingredients in database
- Source: Zutat app filtered to gesundheitsbewertung in ['bedenklich', 'zu_vermeiden']
- Fields shown: name, kategorie, gesundheitsbewertung badge
- Mobile style: compact list
- Desktop style: sidebar list with badges
- Sort: By gesundheitsbewertung severity
- Limit: 5 items

### Primary Action Button (REQUIRED!)

- **Label:** "Neue Analyse"
- **Action:** add_record
- **Target app:** Analyse (699c335e4aeb2e909fc9c744)
- **What data:** Form with: produktname (text), analysedatum (date, default today), erkannte_zutaten (multi-select from Zutat app), gesamtbewertung (select), zusammenfassung (textarea), empfehlungen (textarea)
- **Mobile position:** FAB (bottom_fixed, right)
- **Desktop position:** header (top right)
- **Why this action:** Adding new product analyses is the core workflow - users analyze products they're considering buying

### CRUD Operations Per App (REQUIRED!)

**Zutat CRUD Operations**

- **Create (Erstellen):**
  - **Trigger:** "Zutat hinzufügen" button (secondary action in header dropdown or dedicated section)
  - **Form fields:**
    - name (text, required)
    - kategorie (select: Konservierungsstoff, Farbstoff, Süßungsmittel, Geschmacksverstärker, Antioxidationsmittel, Emulgator, Stabilisator, Verdickungsmittel, Säuerungsmittel, Natürlicher Inhaltsstoff, Sonstiges)
    - gesundheitsbewertung (radio: Unbedenklich, Akzeptabel, Bedenklich, Zu vermeiden)
    - allergene (checkbox: Gluten, Krebstiere, Eier, Fisch, Erdnüsse, Soja, Milch/Laktose, Schalenfrüchte, Sellerie, Senf, Sesam, Lupinen, Weichtiere, Schwefeldioxid/Sulfite)
    - beschreibung (textarea)
    - regulierungsstatus (select: EU-weit zugelassen, National zugelassen, Eingeschränkt zugelassen, Nicht zugelassen, Unbekannt)
    - zusaetzliche_hinweise (textarea)
  - **Form style:** Dialog/Modal
  - **Required fields:** name
  - **Default values:** gesundheitsbewertung = 'unbekannt', regulierungsstatus = 'unbekannt'

- **Read (Anzeigen):**
  - **List view:** Card list showing name + kategorie + gesundheitsbewertung badge
  - **Detail view:** Click on card → Dialog showing all fields
  - **Fields shown in list:** name, kategorie, gesundheitsbewertung
  - **Fields shown in detail:** All fields
  - **Sort:** Alphabetically by name
  - **Filter/Search:** Search by name, filter by kategorie and gesundheitsbewertung

- **Update (Bearbeiten):**
  - **Trigger:** Edit icon (pencil) in detail view or swipe on mobile
  - **Edit style:** Same dialog as Create but pre-filled
  - **Editable fields:** All fields

- **Delete (Löschen):**
  - **Trigger:** Delete icon (trash) in detail view
  - **Confirmation:** AlertDialog with warning
  - **Confirmation text:** "Möchtest du die Zutat '{name}' wirklich löschen? Diese Aktion kann nicht rückgängig gemacht werden."

**Analyse CRUD Operations**

- **Create (Erstellen):**
  - **Trigger:** Primary action button "Neue Analyse" (FAB on mobile, header button on desktop)
  - **Form fields:**
    - produktname (text, required)
    - analysedatum (date, default: today)
    - erkannte_zutaten (multi-select from Zutat app)
    - gesamtbewertung (radio: Empfehlenswert, Akzeptabel, Bedingt empfehlenswert, Nicht empfehlenswert)
    - zusammenfassung (textarea)
    - empfehlungen (textarea)
  - **Form style:** Dialog/Modal (larger, 2-column on desktop)
  - **Required fields:** produktname
  - **Default values:** analysedatum = today's date

- **Read (Anzeigen):**
  - **List view:** Table (desktop) / Cards (mobile) showing produktname, analysedatum, gesamtbewertung badge
  - **Detail view:** Click on row/card → Dialog showing all fields + linked ingredients with their health ratings
  - **Fields shown in list:** produktname, analysedatum, gesamtbewertung
  - **Fields shown in detail:** All fields + erkannte_zutaten with health info
  - **Sort:** By analysedatum descending
  - **Filter/Search:** Search by produktname, filter by gesamtbewertung

- **Update (Bearbeiten):**
  - **Trigger:** Edit button in detail view, or click edit icon in table row
  - **Edit style:** Same dialog as Create, pre-filled with current values
  - **Editable fields:** All fields

- **Delete (Löschen):**
  - **Trigger:** Delete button in detail view, or delete icon in table row
  - **Confirmation:** AlertDialog
  - **Confirmation text:** "Möchtest du die Analyse für '{produktname}' wirklich löschen?"

---

## 7. Visual Details

### Border Radius
rounded (8px) - creates soft, approachable cards without being too playful

### Shadows
subtle - cards have `shadow-sm` (0 1px 2px rgba(0,0,0,0.05)), hover elevates to `shadow-md`

### Spacing
normal - 16px padding in cards, 24px gaps between sections, 8px between related items

### Animations
- **Page load:** Stagger fade-in (cards appear sequentially with 50ms delay)
- **Hover effects:** Cards scale 1.01 + shadow elevation, buttons darken
- **Tap feedback:** Scale down to 0.98 briefly

---

## 8. CSS Variables (Copy Exactly!)

The implementer MUST copy these values exactly into `src/index.css`:

```css
@import "tailwindcss";

:root {
  --background: hsl(45 30% 97%);
  --foreground: hsl(150 10% 15%);
  --card: hsl(0 0% 100%);
  --card-foreground: hsl(150 10% 15%);
  --popover: hsl(0 0% 100%);
  --popover-foreground: hsl(150 10% 15%);
  --primary: hsl(152 45% 38%);
  --primary-foreground: hsl(0 0% 100%);
  --secondary: hsl(45 20% 94%);
  --secondary-foreground: hsl(150 10% 15%);
  --muted: hsl(45 20% 94%);
  --muted-foreground: hsl(150 5% 45%);
  --accent: hsl(152 35% 45%);
  --accent-foreground: hsl(0 0% 100%);
  --destructive: hsl(0 72% 51%);
  --border: hsl(45 15% 88%);
  --input: hsl(45 15% 88%);
  --ring: hsl(152 45% 38%);
  --radius: 0.5rem;

  /* Chart colors */
  --chart-1: hsl(142 70% 40%);
  --chart-2: hsl(45 80% 50%);
  --chart-3: hsl(25 90% 55%);
  --chart-4: hsl(0 72% 51%);
  --chart-5: hsl(152 35% 45%);
}
```

---

## 9. Implementation Checklist

The implementer should verify:
- [ ] Font loaded from URL above (Plus Jakarta Sans)
- [ ] All CSS variables copied exactly
- [ ] Mobile layout matches Section 4
- [ ] Desktop layout matches Section 5
- [ ] Hero element (donut chart) is prominent as described
- [ ] Colors create the warm, organic health-app mood described in Section 2
- [ ] CRUD patterns are consistent across both apps (Zutat, Analyse)
- [ ] Delete confirmations are in place for both apps
- [ ] Health rating badges use correct colors (green/yellow/orange/red gradient)
- [ ] Allergen badges display correctly
- [ ] erkannte_zutaten multi-select works with Zutat records
