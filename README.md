# Facebook Post Template Generator

Web-based Facebook post template generator built with React + TypeScript + Tailwind CSS.

## Features

- Upload profile logo and news image (drag-and-drop or click upload)
- Live Facebook-style post preview
- Inputs for page name, heading, and optional caption
- Preset themes: `light`, `dark`, and `news`
- Adjustable headline font size
- Watermark using page name
- Download post as PNG using `html2canvas`
- Validation for required fields and image file types
- Responsive layout for desktop and mobile

## Tech Stack

- React + TypeScript (Vite)
- Tailwind CSS
- html2canvas

## Folder Structure

```text
src/
  App.tsx
  index.css
  components/
    UploadForm.tsx
    PostPreview.tsx
```

## Run Locally

```bash
npm install
npm run dev
```

Open the local URL shown in terminal (typically `http://localhost:5173`).

## Build

```bash
npm run build
```
