# UWU Karate Management System

A small MERN app for keeping track of karate practice at Uva Wellassa University.

Add members with their student numbers and belt colours, schedule training and tick the names of people who attended. Open a session again to correct the list.

## Run it on your computer

Install Node.js 24 and MongoDB Community Server. Start MongoDB on its default port, 27017. On Windows, choose the option to run MongoDB as a service.

Open a terminal in this folder and run each line. In Windows PowerShell you can type `npm.cmd` in place of `npm`.

```sh
cd frontend
npm ci
npm run build
cd ../backend
npm ci
npm start
```

Open http://127.0.0.1:5000. Next time, run `npm start` in the backend folder. If you change the React files, run `npm run build` in the frontend folder again.

The app starts empty. Add a member and a training session for today to try attendance. Records stay in the local `uwu_karate` database.

This is a student project for local practice. It has no login. Use made-up records.
