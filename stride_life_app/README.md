# 📱 Stride - Personal iPhone Productivity OS

**Stride** is a modern, mobile-first Progressive Web App (PWA) designed specifically for iPhone and desktop. It helps you manage your university semester, daily schedules, assignments, habits, routines, goals, and focus sessions with a sleek Notion/Things 3 inspired aesthetic.

---

## 📁 Project Folder Structure

```text
/stride_life_app
├── index.html          # Main application structure & iOS bottom navigation
├── style.css           # Modern iOS design system, dark/light themes, notch padding
├── app.js              # State management, data persistence, Pomodoro timer, PWA logic
├── manifest.json       # Web App Manifest for iPhone Home Screen installation
├── sw.js               # Service Worker for 100% offline usage
├── /icons              # PWA App Icon assets (icon-192.png, icon-512.png)
└── README.md           # Beginner guide & deployment instructions
```

---

## 🎓 Step-by-Step Beginner Guide

### Step 1: What Every File Does
- **`index.html`**: Defines the user interface, headers, view tabs (Home, Planner, Tasks, Classes, Habits, Focus, Notes), and modal popups.
- **`style.css`**: Controls all visual styles. Includes CSS variables for dark/light mode, smooth animations, glassmorphism cards, and iPhone safe-area inset padding (`viewport-fit=cover`).
- **`app.js`**: The brains of the app. Stores your classes, tasks, habits, and notes in your browser's `localStorage` so your data persists automatically.
- **`manifest.json`**: Tells iOS/Android that this website is a native-like app that should launch full-screen without Safari browser bars.
- **`sw.js`**: Caches all app files on your phone so it works offline without an internet connection.

---

### Step 2: How to Open and Run the App on Your Computer
1. Open your web browser (Chrome, Edge, Safari, or Firefox).
2. Open the `index.html` file directly:
   `file:///C:/Users/imada/.gemini/antigravity/scratch/stride_life_app/index.html`
3. Alternatively, drag and drop `index.html` into your browser window.

---

### Step 3: How to Test the App
- **Switch Views**: Tap the bottom iOS navigation icons (**Home**, **Planner**, **Tasks**, **Classes**, **Habits**, **Focus**).
- **Toggle Theme**: Tap the 🌙 icon in the top right header to switch between Dark Mode and Light Mode.
- **Test Focus Mode**: Go to the **Focus** tab and tap **▶ Start** to run the 25-minute Pomodoro timer.
- **Data Persistence**: Add a task or habit, refresh the page (`F5` or `Cmd+R`), and verify that your item is still there!

---

### Step 4: How to Change Colors and Design
Open `style.css` in any text editor (VS Code, Notepad):
- To change primary accent color (default indigo `#6366f1`), edit `--accent-primary`:
  ```css
  :root {
    --accent-primary: #007aff; /* Apple Blue */
  }
  ```
- To customize category colors, edit `--cat-class`, `--cat-homework`, `--cat-work`, etc.

---

### Step 5: How to Add Your Real Fall Semester Schedule
- Your pre-registered classes (**General Chemistry CHE-1510**, **College Algebra MAT-1540**, **Spanish SPA-1510**) are already pre-loaded into `app.js`!
- You can edit or add new dates via the **Settings (⚙️)** or by modifying `REAL_FALL_2026_CLASSES` inside `app.js`.

---

### Step 6: How to Add Classes
1. Tap the **Classes (📚)** tab at the bottom.
2. Tap the **`+ Course`** button.
3. Fill in the course name, code, professor name, classroom, meeting days, and start/end times.
4. Tap **Save Course**.

---

### Step 7: How to Add Assignments and Deadlines
1. Tap **`+ Task`** on the Home screen or **Tasks (✅)** tab.
2. Enter the task name, pick the related course, select priority (**High**, **Medium**, **Low**), and pick a due date.
3. Tap **Save Task**. Your task will display countdown alerts like `⚠️ Due in 2 Days`.

---

### Step 8: How to Host It Online for Free (Easiest Method)

To open the app on your iPhone, host it on the web using **Netlify** or **GitHub Pages** (100% free):

#### Method A: Netlify Drop (Easiest 1-Minute Method)
1. Go to [drop.netlify.com](https://drop.netlify.com) on your computer.
2. Drag the entire `stride_life_app` folder onto the Netlify drop box.
3. Netlify will instantly give you a free secure HTTPS link (e.g. `https://stride-imad.netlify.app`).

#### Method B: GitHub Pages
1. Create a free repository on [GitHub.com](https://github.com).
2. Push your `stride_life_app` files to GitHub.
3. Go to **Repository Settings** > **Pages** > Select `main` branch > Click **Save**.
4. GitHub will publish your app at `https://<username>.github.io/stride_life_app/`.

---

### Step 9: How to Install It on Your iPhone Home Screen

Once your app is hosted online (via Netlify or GitHub Pages):

1. Open **Safari** on your iPhone.
2. Visit your free app URL (e.g. `https://stride-imad.netlify.app`).
3. Tap the **Share button** (the square icon with an up arrow at the bottom of Safari).
4. Scroll down and tap **"Add to Home Screen"**.
5. Type **Stride** and tap **Add** in the top right corner.
6. Look at your iPhone Home Screen — Stride is now installed as a real native app icon!
7. Tap the icon to launch Stride in standalone full-screen mode!

---

### Step 10: How to Update the App Later
- If you edit your local code (`index.html`, `style.css`, `app.js`), simply re-upload or push the updated files to Netlify/GitHub.
- When you open Stride on your iPhone, the service worker will automatically update your cached app files.

---

### Step 11: How to Turn This Into a Real Native App Store Application
If you want to package Stride into an `.ipa` file to submit to the official **Apple App Store**:
1. Use **CapacitorJS** (`npx cap init Stride com.imad.stride`).
2. Add iOS platform (`npm install @capacitor/ios` and `npx cap add ios`).
3. Open in **Xcode** (`npx cap open ios`) on macOS to build, test on Simulator, and submit to the iOS App Store!
