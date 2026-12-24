# ⏱️ Focus Timer

A clean Pomodoro-style timer with a to-do list, built with plain HTML, CSS and JavaScript.

![HTML](https://img.shields.io/badge/HTML-E34F26?logo=html5&logoColor=white)
![CSS](https://img.shields.io/badge/CSS-663399?logo=css&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)

![Screenshot of Focus Timer](screenshot.png)

## Features

- Focus, short break and long break modes with custom durations
- Animated progress ring that changes color with each mode
- Automatically switches to a break, with a long break every 4th session
- Sound alert when time is up
- Daily goal progress bar and current task display
- Daily stats: sessions, minutes focused and tasks done
- Task list with clear completed
- Light and dark themes
- Keyboard shortcuts: `Space` to start or pause, `R` to reset
- Responsive layout for phones and desktops

## Project structure

| File | Purpose |
| --- | --- |
| `index.html` | Page layout |
| `style.css` | Design and themes |
| `script.js` | Timer, stats and tasks |

## Run it

Download the files and open `index.html` in your browser. There is nothing to install.

## What I learned

- Updating the page with JavaScript (DOM)
- Keeping a timer accurate with `Date.now()`
- Saving data with `localStorage`
- Drawing an animated progress ring with SVG
- Playing sounds with the Web Audio API
