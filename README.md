# ADPS Research Group website

Plain HTML, no build step. GitHub Pages publishes every commit to `main` in about a minute.

| To change | Edit |
|---|---|
| Team members | `content/team.js` and `assets/photos/` |
| Publications | `content/publications.js` |
| PI photo | upload as `assets/photos/farjana-akter-jhuma.jpg` |
| PI CV | upload as `assets/docs/farjana-akter-jhuma-cv.pdf` |
| PI bio | `people.html` |
| Themes, projects, funding, collaborators | `research.html` |
| Application instructions | `join.html` |

## Add a team member

1. Open `assets/photos/`, choose **Add file > Upload files**, and upload a portrait named like `jane-doe.jpg` (lowercase, no spaces, under 1 MB).
2. Open `content/team.js` and click the pencil icon.
3. Copy the template at the top of the file and paste it just above the last line (the single backtick).
4. Fill in the details, delete lines that don't apply, and click **Commit changes**.
5. Wait a minute and refresh the People page.

When someone leaves, change `Status: current` to `Status: alumni`. They move to an Alumni section.

If a change breaks the page, open **Commits**, find the last good version, and copy the old text back.

## Add a paper

Copy the template at the top of `content/publications.js` to the top of the list and fill it in. The citation, links and BibTeX are made from it.
