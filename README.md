# ACS — Online Course Catalog & Video Classroom

A clean, responsive online course catalog and video classroom web application branded as **ACS**, inspired by modern Bangladeshi ed-tech course directories.

## Features

- **Top Navigation Bar**: ACS wordmark with blue diagonal up-right arrow, navigation views (`Home`, `ACS Shop`, `Teachers`, `How to enroll`), and `+ Add Course / Video` button.
- **Catalog & Filtering**:
  - Live search across course titles, teachers, subjects, batches, and class video titles (with `/` keyboard shortcut).
  - Sort dropdown (`Recommended`, `Most Videos`, `Newest`).
  - Horizontal batch chips (`All courses`, `HSC 28`, `HSC 27`, `SSC 27`, etc.).
  - Left sidebar with Exam filter (`Any exam`, `HSC`, `SSC`, `Others`) and Subject pills with dynamic course counts.
- **Course Cards & Expandable Playlists**: Batch/subject badges, instructor info, enrollment & video counts, `Show classes & videos` toggle, and `Course details ->` button.
- **Classroom Video Player**: Responsive 16:9 YouTube player (converts `watch`, `youtu.be`, `shorts`, `live`, and `embed` URLs), `Mark Complete` toggle, `Previous` / `Next` buttons, and a right-hand playlist sidebar with progress tracking.
- **Persistence**: Courses, added videos, and completed video IDs are persisted in `localStorage` and merged cleanly with `defaultCourses` in `data.js`.

## Running Locally

Serve the directory over HTTP (recommended for YouTube embed compatibility):

```bash
npx serve .
```

Then open the local URL shown in your terminal.

## Adding Courses & Videos

- **In the UI**: Click **+ Add Course / Video** to add a YouTube class video to an existing course or create a new course.
- **In Source Code**: Edit the `defaultCourses` array in `data.js`.
