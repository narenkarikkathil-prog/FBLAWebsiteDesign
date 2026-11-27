# 3-Person Team Collaboration Guide for FBLA Website Design

> **Welcome to your team's Git + Antigravity playbook!**  
> This guide explains how all 3 members can work on the website at the same time without overwriting each other's work or breaking the code.

---

## 1. The Core Idea: How Git & GitHub Work Simply

Think of Git and GitHub like a **shared Google Doc with safety switches**:

| Git Term | Real-World Analogy | What It Does |
| :--- | :--- | :--- |
| **Repository (Repo)** | The Project Folder | Stores all your code files and the complete history of every change. |
| **`main` branch** | The Official Final Copy | The clean, working version of your website that is always stable. |
| **Feature Branch** | A Personal Sandbox Copy | A temporary branch where you build your part of the website without affecting anyone else. |
| **Commit** | A Save Checkpoint | A snapshot of your work with a short description (e.g., `Add search bar`). |
| **Push** | Uploading to the Cloud | Uploading your saved commits from your computer up to GitHub. |
| **Pull** | Downloading Changes | Updating your computer with the latest work your teammates uploaded. |
| **Pull Request (PR)** | Review & Merge Request | Asking your teammates: *"I finished my feature, please check it and merge it into main!"* |

---

## 2. Team Division of Work (Recommended)

To avoid conflicts, split responsibilities by pages or components:

* **Member 1 (e.g., Structure & Home/Search):** Owns `index.html`, header/footer structure, and search/filter.
* **Member 2 (e.g., Design System & Styling):** Owns `css/styles.css`, responsive layout, dark mode, colors, typography.
* **Member 3 (e.g., Pages & Interactive Features):** Builds additional pages (e.g., `events.html`, `about.html`, contact form validation).

---

## 3. The Golden Rule of Team Development

> ⚠️ **NEVER work directly on `main`!**  
> Always create a **feature branch** for your work. Only merge into `main` through a GitHub **Pull Request** after checking that everything works.

---

## 4. The Daily Team Workflow (5 Simple Steps)

Whenever any member sits down to work, follow these 5 steps:

```
[Start Work] 
     ↓
Step 1: Get latest main  ──> git pull origin main
     ↓
Step 2: Create a branch  ──> git checkout -b feature-my-task
     ↓
Step 3: Work with Antigravity (edit code, test locally)
     ↓
Step 4: Save & Push      ──> git add . 
                             git commit -m "Describe what was added"
                             git push -u origin feature-my-task
     ↓
Step 5: Open a Pull Request on GitHub & Merge into main!
```

---

## 5. How to Use Antigravity to Do Git for You

You don't need to memorize every terminal command! Because you are using **Antigravity**, you can simply ask Antigravity in plain English:

### Useful prompts for your teammates:

1. **Before starting work:**
   > *"Antigravity, make sure I am on main, pull the latest changes from GitHub, and create a new branch called `feature-events-page`."*

2. **While working:**
   > *"Antigravity, let's build the community events grid and style it to match the rest of the site."*

3. **When finished:**
   > *"Antigravity, review my git status, stage all changes, commit them with a descriptive message, and push this branch to GitHub."*

4. **When merging:**
   > *"Antigravity, check if my branch is in sync with main before I create a Pull Request."*

---

## 6. What If Two People Edit the Same File? (Merge Conflicts)

If Member 1 and Member 2 both edit the same line of code at the same time:
1. Git will pause and flag a **Merge Conflict**.
2. **Don't panic!** Simply tell Antigravity:
   > *"Antigravity, I have a merge conflict after pulling main. Please inspect the conflicting files, explain what differs, and help resolve it keeping both changes."*
3. Antigravity will examine the `<<<<<<< HEAD` markers, combine both teammates' changes cleanly, and complete the merge.

---

## 7. FBLA Competition Tips

1. **Meaningful Commit Messages:** Write clear commit messages like `Add accessibility skip link` or `Fix mobile navigation menu toggle`. Judges love seeing a clean, professional commit history!
2. **Accessibility Check:** Run an audit (Lighthouse / Chrome DevTools) before merging any PR.
3. **GitHub Pages Free Hosting:** Once your repo is pushed to GitHub, turn on **GitHub Pages** (Settings -> Pages -> Branch: `main` -> Save) to get a free live URL (e.g., `https://narenkarikkathil-prog.github.io/FBLAWebsiteDesign`) to submit to FBLA judges!

---

## 8. Clone Command for Teammates

Send this command to Member 2 and Member 3 after inviting them as collaborators:
```bash
git clone https://github.com/narenkarikkathil-prog/FBLAWebsiteDesign.git
```
Then have them open that folder in **Antigravity**.
