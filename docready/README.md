# DocReady
Crowd-reported document checklists and visit times for government offices and banks.

**Stack:** HTML, CSS, JavaScript, Node.js, Express, SQLite, systemd, AWS EC2.

## How it works
Browser (public/) -> fetch -> Express API (server.js) -> SQLite file

- GET /api/visits?q=word : list or search reports
- POST /api/visits : save a report

## Run locally (Node 24+)
    npm install
    npm start        # http://localhost:3000

## Deploy on Ubuntu EC2
    sudo bash setup.sh
Practising Git.
