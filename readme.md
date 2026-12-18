# Expense Tracker

#### Video Demo: https://youtu.be/Bqh0CccPWnw?si=J_wnTjx3MMdS2sV9
#### Author: Mazen Hussein Mansour Elborkan
#### GitHub: mazenhssin39-creator
#### edX: mazenhssin39
#### Location: Damietta, Egypt
#### Date: December 18, 2026

## Description

**Expense Tracker** is a client-side personal finance web application built as my final project for Harvard University's **CS50x: Introduction to Computer Science**. The application helps users record daily expenses, set or reset a monthly spending budget, monitor budget utilization in real time, inspect category-level spending breakdowns through an interactive chart, filter historical entries, and export their full expense log as a spreadsheet-ready CSV file.

My goal was to create a fast, lightweight, and practical tool that works immediately in any modern web browser without requiring server setup, account creation, or external database configuration. All records are stored locally in the browser using `localStorage`, so user data persists across page refreshes and browser sessions while remaining private on the user's device.

## Features

- **Add and Delete Expenses:** Users can log expenses with a title, amount (in EGP), category (`Food`, `Transport`, `Study`, `Bills`, `Entertainment`, or `Other`), and date. The date input defaults automatically to the current day to speed up entry. Each row includes a delete button to remove mistakes or outdated entries.
- **Monthly Budget, Reset & Live Status Indicators:** Users can set and update a monthly budget, or click **Reset** next to **Save** to return the budget to `0.00 EGP` (`Not Set`) without clearing recorded expenses. Three summary cards display the **Monthly Budget**, **Total Spent**, and **Remaining** balance. A dynamic progress bar changes status and color as spending approaches or exceeds the limit:
  - **Not Set** (gray): no budget is currently configured.
  - **On Track** (green): spending is below 75% of the budget.
  - **Near Limit** (yellow): spending has reached 75% or more while remaining positive.
  - **Limit Reached** (red): remaining balance is exactly `0.00 EGP`.
  - **Over Budget** (red): total expenses exceed the configured budget.
- **Interactive Category Chart:** Powered by **Chart.js**, a doughnut chart visualizes spending distribution across categories using consistent color assignments. It updates immediately whenever an expense is added, deleted, or filtered, and displays a clear fallback message if no entries match or if the CDN cannot be loaded offline.
- **Search, Filter, and Sort:** Users can combine live title search, category filtering, and month filtering (`YYYY-MM`). Entries are automatically sorted newest first by date, with creation timestamp (`id`) used as a tie-breaker for same-day entries. A single **Clear** button resets all active filters.
- **Persistent Local Storage:** Both the expense array and the monthly budget value persist automatically in the browser via `localStorage`.
- **CSV Export:** Clicking **Export CSV** downloads all recorded expenses sorted from newest to oldest as `expenses.csv`. The export escapes double quotes safely and prepends a UTF-8 Byte Order Mark (`\uFEFF`) so international text, including Arabic titles, opens properly in Microsoft Excel.

## Project Structure

The project consists of four files:

- **`index.html`:** Defines the semantic page layout and loads **Bootstrap 5.3.3** and **Chart.js** via CDN alongside local stylesheet and script files. It organizes the interface into a top navigation bar (with the **Export CSV** button), three summary cards (including the **Monthly Budget** form with **Save** and **Reset** buttons), the budget usage progress card, a left column containing the **Add Expense** form and chart container, and a right column containing filter controls and a responsive expenses table.
- **`style.css`:** Adds lightweight custom styling on top of Bootstrap, including a soft neutral background (`#f4f6f9`), a native system font stack, rounded card corners (`12px`), a fixed-height responsive container (`260px`) for the doughnut chart canvas, and `white-space: nowrap` rules to keep table columns aligned on smaller viewports.
- **`script.js`:** Implements all application state, persistence, DOM rendering, charting, and export logic. Key elements and functions include:
  - `saveExpenses()` / `saveBudget()`: persist state to `localStorage`.
  - `resetBudgetBtn`: clears the active monthly budget back to `0`, saves the updated state, refreshes the summary display, and clears the budget input field while keeping recorded expenses intact.
  - `setDefaultDate()`: fills the date picker with the current local date.
  - `getFilteredExpenses()`: applies title, category, and month filters and sorts results newest first.
  - `updateSummary()`: recalculates totals, remaining balance (rounded cleanly to avoid `-0.00 EGP`), usage percentage, status badge, and progress bar styling.
  - `updateChart(list)`: creates, updates, or destroys the Chart.js doughnut instance based on filtered data, while handling offline/missing CDN cases gracefully.
  - `renderExpenses()`: rebuilds table rows and triggers summary and chart refreshes.
  - `deleteExpense(id)`: removes the selected entry by unique timestamp ID and updates storage and UI.
  - `exportToCSV()`: serializes and downloads all stored expenses as a UTF-8 CSV file.
- **`README.md`:** Documents the project's purpose, features, file architecture, design choices, and usage instructions.

## Design Choices

1. **Client-Side Architecture (`localStorage`) over Flask/SQLite:** Although CS50x introduces Flask and SQLite in Weeks 7–9, a personal expense log does not strictly require multi-user authentication or a remote server. Using vanilla JavaScript and `localStorage` keeps deployment instant, allows hosting as a static site (for example, via GitHub Pages), and keeps financial entries strictly on the user's machine.
2. **Global Budget Cards vs. Filtered Chart and Table:** When a user filters by keyword, category, or month, the table and doughnut chart update to reflect only the matching subset so the user can analyze specific spending slices. Meanwhile, the summary cards and progress bar continue reflecting overall recorded expenses so a filter does not give a misleading impression that more monthly budget is available than actually exists.
3. **Explicit Budget Reset Control:** Rather than allowing `0` inside a form validated with `min="1"`, adding a dedicated `type="button"` **Reset** button lets users deliberately clear their budget back to `0.00 EGP` (`Not Set`) without triggering form validation errors or losing logged expenses.
4. **Safe DOM Construction (`textContent`):** Rather than assembling table rows with template literals and `innerHTML`, `renderExpenses()` builds each element with `document.createElement()` and assigns user-supplied titles with `textContent`. This prevents HTML injection and XSS bugs if a user enters special characters.
5. **CDN Libraries, Fixed Palette, and UTF-8 CSV:** Using Bootstrap 5 for layout and Chart.js for visualization keeps the codebase focused on data handling, rounding edge cases, and filtering logic. Mapping categories to fixed colors inside `CATEGORY_COLORS` ensures visual consistency across updates, while a UTF-8 BOM and proper quote escaping maintain compatibility with spreadsheet tools.

## How to Run Locally

1. Download or clone the project folder (`expense-tracker`) containing `index.html`, `style.css`, `script.js`, and `README.md`.
2. Ensure you have an active internet connection so Bootstrap 5 and Chart.js load from their CDNs.
3. Open `index.html` directly in any modern web browser (or launch it with VS Code's Live Server extension).
4. Set a monthly budget, test the **Reset** button, add expenses, try the filters and chart, refresh the page to confirm persistence, and click **Export CSV** to download your records.

## Limitations & Future Improvements

Because data lives in browser `localStorage`, entries are tied to a single browser and device. Potential future upgrades include inline editing for existing expenses, a bulk **Clear All** option, scoping the monthly budget and summary cards per selected month, CSV import and JSON backup/restore, a dark mode toggle, and optional backend synchronization across devices.