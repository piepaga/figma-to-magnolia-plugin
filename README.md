# Figma to Magnolia CMS Plugin

Plugin Figma per generare automaticamente dialoghi Magnolia CMS dai componenti.

![Figma to Magnolia](https://img.shields.io/badge/Figma-Plugin-blue)
![Magnolia CMS](https://img.shields.io/badge/Magnolia-CMS-green)

## 📋 Descrizione

Questo plugin analizza i componenti Figma e genera automaticamente i file di dialogo per Magnolia CMS in formato YAML o XML.

### Funzionalità principali:

- ✅ Analisi automatica dei componenti Figma
- ✅ Rilevamento intelligente dei campi (titolo, descrizione, immagini, link, ecc.)
- ✅ Supporto per Component Sets e varianti
- ✅ Generazione dialoghi in formato YAML o XML
- ✅ Mapping automatico ai field types Magnolia
- ✅ Export multiplo di componenti
- ✅ Anteprima dei campi rilevati

## 🚀 Installazione

### Prerequisiti

- Figma Desktop App installata
- Node.js (v16 o superiore)
- npm o yarn

### Setup

1. **Clona il repository**
```bash
git clone https://github.com/piepaga/figma-to-magnolia-plugin.git
cd figma-to-magnolia-plugin
```

2. **Installa le dipendenze**
```bash
npm install
```

3. **Compila il plugin**
```bash
npm run build
```

4. **Importa in Figma Desktop**
   - Apri Figma Desktop App
   - Vai su `Menu → Plugins → Development → Import plugin from manifest`
   - Seleziona il file `manifest.json` dalla cartella del progetto
   - Il plugin apparirà nella sezione Development

## 📖 Come usare

### 1. Prepara i componenti in Figma

Organizza i tuoi componenti con nomi significativi per i layer:

```
Hero Banner Component
├── title (Text layer)
├── description (Text layer)
├── background-image (Image/Frame)
└── cta-button (Text/Frame)
    ├── button-text
    └── button-link
```

### 2. Esegui il plugin

1. Seleziona uno o più componenti nel tuo file Figma
2. Esegui il plugin: `Menu → Plugins → Development → Figma to Magnolia CMS`
3. Clicca su "Analizza Componenti"
4. Scegli il formato di output (YAML o XML)
5. Clicca su "Genera Dialoghi"
6. Scarica i file generati

### 3. Usa i dialoghi in Magnolia

Copia i file generati nella tua struttura Magnolia:

**Per Light Modules (YAML):**
```
your-module/
└── dialogs/
    └── components/
        └── hero-banner-dialog.yaml
```

**Per moduli tradizionali (XML):**
```
your-module/
└── dialogs/
    └── components/
        └── hero-banner-dialog.xml
```

## 🎯 Mapping dei campi

Il plugin rileva automaticamente i campi in base al nome dei layer:

| Tipo di campo | Keywords rilevate | Field Type Magnolia |
|--------------|-------------------|-------------------|
| Titolo | title, heading, headline | `textField` |
| Descrizione | description, text, body, content | `richTextField` |
| Immagine | image, img, picture, photo, background, bg | `damAssetField` |
| Link | link, url, href, cta, button | `linkField` |
| Icona | icon, logo | `damAssetField` |

### Varianti dei componenti

Se usi **Component Sets** con varianti, il plugin genera automaticamente:

- `selectField` per varianti con opzioni multiple
- `checkboxField` per proprietà booleane
- `textField` per proprietà testuali

## 📝 Esempio di output

### Input (Componente Figma):
```
Hero Banner
├── title (Text: "Welcome to our site")
├── description (Text: "Lorem ipsum...")
├── background (Image)
└── cta
    ├── text (Text: "Learn More")
    └── link (Text: "/about")
```

### Output YAML:
```yaml
# Dialogo Magnolia per Hero Banner
# Generato automaticamente da Figma

form:
  properties:
    title:
      label: title
      fieldType: textField
      description: "Campo per title"

    description:
      label: description
      fieldType: richTextField
      description: "Campo per description"

    background:
      label: background
      fieldType: damAssetField
      description: "Campo per background"

    ctatext:
      label: text
      fieldType: textField
      description: "Campo per text"

    ctalink:
      label: link
      fieldType: linkField
      description: "Campo per link"
```

## 🛠️ Sviluppo

### Struttura del progetto

```
figma-to-magnolia-plugin/
├── code.ts           # Logica principale del plugin
├── ui.html          # Interfaccia utente
├── manifest.json    # Configurazione plugin Figma
├── package.json     # Dipendenze npm
├── tsconfig.json    # Configurazione TypeScript
└── README.md        # Documentazione
```

### Scripts disponibili

```bash
# Compila il TypeScript
npm run build

# Compila in watch mode (utile durante lo sviluppo)
npm run watch
```

### Modificare il plugin

1. Modifica i file sorgente (`code.ts`, `ui.html`)
2. Esegui `npm run build` per ricompilare
3. In Figma Desktop: `Menu → Plugins → Development → Reload plugin`

## 🔧 Personalizzazione

### Aggiungere nuovi field types

Modifica la funzione `getFieldTypeFromNode` in `code.ts`:

```typescript
function getFieldTypeFromNode(node: SceneNode): string {
  // Aggiungi la tua logica personalizzata
  if (node.name.includes('date')) {
    return 'dateField';
  }
  // ... resto del codice
}
```

### Modificare le keywords di rilevamento

Modifica l'oggetto `keywords` nella funzione `analyzeComponent`:

```typescript
const keywords = {
  title: ['title', 'heading', 'headline', 'h1', 'h2'],
  //
