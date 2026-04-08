# Quiz App

A modern browser-based quiz application built with vanilla HTML, CSS, and JavaScript.

## Features

- One-question-at-a-time quiz flow
- 15-second countdown timer for each question
- Automatic timeout handling when time runs out
- Live score tracking while answering questions
- Progress indicator with question count and progress bar
- Randomized question order and option order each run
- Result screen with score, accuracy, and best score
- Per-question review with explanation for each answer
- Best score persistence using browser localStorage
- Responsive layout for desktop and mobile

## Project Structure

- `index.html` - App layout and quiz/result screens
- `styles.css` - Styling, animations, and responsive design
- `script.js` - Quiz logic, timer, scoring, review, and restart behavior

## How to Run

1. Open `index.html` in any modern browser.
2. Answer each question before the timer ends.
3. Click **Next** to continue.
4. Review your results at the end and restart to play again.

## Notes

- No build tools or dependencies are required.
- Data is currently hardcoded in `script.js` (`baseQuestions`).
- Best score is stored in the same browser via localStorage.
