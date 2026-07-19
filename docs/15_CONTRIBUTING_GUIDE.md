Branch Naming

Feature

Bugfix

Hotfix

---

Commit Convention

feat

fix

refactor

docs

style

test

chore

---

Pull Requests

One feature per PR.

All tests must pass.

Documentation must be updated.

Follow coding standards.

Architecture
Frontend

↓

Pages

↓

Feature

↓

Components

↓

Service

↓

REST API

↓

Backend

↓

Engine

↓

Pipeline

↓

Response
Compression Engine
Image

↓

Image Analyzer

↓

Compression Strategy

↓

Binary Search

↓

Adaptive Resize

↓

MozJPEG Optimization

↓

Validation

↓

Streaming Response
Future Features
Current

Compress

↓

Future

Resize

↓

Convert

↓

Crop

↓

Rotate

↓

Metadata

↓

Watermark

↓

OCR

↓

Background Removal

↓

AI Upscaling

↓

Filters

↓

PDF Tools

↓

Video Tools
Tech Stack
Frontend
React 19
TypeScript
Vite
Tailwind CSS
shadcn/ui
Framer Motion
Zustand
React Hook Form
Zod
Axios
React Dropzone
Lucide React
Backend
FastAPI
Pillow
mozjpeg
Uvicorn
Pydantic
Deployment
GitHub

↓

Cloudflare Pages

↓

Users

Backend

Local

↓

Future VPS / Docker

↓

Cloudflare Tunnel (optional)
One architectural change I'd make

Main pages/ ko bahut thin rakhunga. Page files sirf route entry points honge.

Example:

pages/
├── HomePage.tsx
├── CompressPage.tsx
└── SettingsPage.tsx
