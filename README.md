# News Bias Comparison App

![CI](https://github.com/agile-students-spring2026/final-unincited/actions/workflows/ci.yml/badge.svg)
![Node](https://img.shields.io/badge/node-20+-blue)
![Release](https://img.shields.io/badge/release-v1.0-blue)
![Production](https://img.shields.io/badge/production-live-green)

## Description

The News Bias Comparison App is a mobile web application that analyzes political news articles to identify bias in the language and wording used.

The system evaluates word choice, phrases, and patterns of text content to generate a score of biasedness and range from left-leaning to right-leaning. Analyzed articles are displayed on a chart to visualize different news sources and articles for comparison. 



## Product Vision Statement

The goal of this app is to provide interpretable insights into how language influences perceived political bias.

Users will be able to create an account, submit an article for analysis, view recently ranked articles, see a visual bias chart, and open an article to understand why it received its score. Users will also be able to save articles for later.

## Core Team Members

| Member              | GitHub Account                  |
|---------------------|----------------------------------|
| Mumu Li             | [@n3xta](https://github.com/n3xta) |
| Andy Liu            | [@andy8259](https://github.com/andy8259)|
| Dana Pantoja-Campa  | [@danapantoja](https://github.com/danapantoja) |
| Uma Patel           |  [@umapatel5](https://github.com/umapatel5)|
| Kevin Pham          | [@knp4830](https://github.com/knp4830) |


## Project Background
The spread of news online makes it difficult for users to identify bias in the information they consume. News articles often use subtle word choice, tone, and framing to influence how events are perceived, even when the underlying facts are the same.

With the growing role of social media, individuals are often exposed to information that reinforces existing perspectives. 

The News Bias Comparison App aims to provide users with tools to better understand how bias arises in written content. By analyzing the text and providing meaningful insights to the outcome of the bias and sentiment scores, this application gives users a deeper understanding how language shapes perception and enforce media literacy.

## Building and Testing

### Prerequisites

- Node.js 20+ and npm
- Git
- Docker Desktop, optional for containerized setup

### 1) Clone and install dependencies

From the project root:

1. Install front-end dependencies:
	 - `cd front-end`
	 - `npm install`
2. Install back-end dependencies:
	 - `cd ../back-end`
	 - `npm install`

### 2) Environment variables

Create a file at [back-end/.env](back-end/.env) with private values.

- `GROQ_API_KEY` : Required for LLM-powered article analysis
- `MONGODB_URI`: MongoDB Atlas connection string for the `unincited` database.
- `MONGODB_URI_TEST` : Database for testing files
- `JWT_SECRET` : JWT secret for authenticating users
- `JWT_EXP_DAYS`: Token expiration
- `CLIENT_URL`: front-end URL (default `http://localhost:5173`).
- `PORT`: API port (default `3000`).
- `NODE_ENV` : set to 'dev' to run the development database, set to 'test' to run the test database (automatically changes to test database when running 'npm run test')

Do not commit `.env` files or secrets to version control.

### 3) Run the project locally

Start back-end (terminal 1):

- `cd back-end`
- `npm run dev`

Start front-end (terminal 2):

- `cd front-end`
- `npm run dev`

App URLs:

- Front-end: `http://localhost:5173`
- Back-end: `http://localhost:3000`
- Back-end health check: `http://localhost:3000/health`

### 4) Run the project with Docker

This project also includes Docker configuration for running the app in containers.

From the project root, run:

```bash
docker compose up --build
```

This starts the front-end, back-end, and Mongodb containers.

To stop containers, run: 
``` bash
docker compose down
```
### 5) Run back-end unit tests
From [back-end](back-end):

1. Ensure environment variables are set (either in a .env file or terminal):

```
NODE_ENV=test  
MONGODB_URI_TEST=mongodb://localhost:27017/newsbias-test  
```

2. run command:
```bash
npm run test
```

### 6) Run code coverage for back-end (c8)

From [back-end](back-end):

1. Ensure environment variables are set (either in a .env file or terminal):

```
NODE_ENV=test  
MONGODB_URI_TEST=mongodb://localhost:27017/newsbias-test  
```

2. run command: 
```bash 
npm run coverage
```

This project uses Mocha + Chai for unit tests and c8 for coverage reporting.

### Implemented Sprint Integration Notes

- Back-end implemented with Express.js.
- Dynamic routes return mock JSON data for auth/articles/analyze flows.
- Static routes return files from [back-end/public](back-end/public):
	- `/`
- Front-end login, sign-up, forgot-password, dashboard, article pages, and submit flow call back-end routes.
- Front-end forms POST to back-end routes:
	- `/auth/login`
	- `/auth/signup`
	- `/auth/reset`
	- `/analyze`

## Deployment

The application is deployed using a CI/CD pipeline.

On successful CI runs, Docker images for both the front-end and back-end are built and pushed to Docker Hub. The production environment pulls the latest images and runs the application using Docker Compose.

Environment variables are securely managed using GitHub Secrets.

## Other Documentation

1. See the [Sprint Planning instructions](instructions-0d-sprint-planning.md) for the requirements of Sprint Planning for each Sprint.

1. See the [Front-End Development instructions](./instructions-1-front-end.md) for the requirements of the initial Front-End Development.

1. See the [Back-End Development instructions](./instructions-2-back-end.md) for the requirements of the initial Back-End Development.

1. See the [Database Integration instructions](./instructions-3-database.md) for the requirements of integrating a database into the back-end.

1. See the [Deployment instructions](./instructions-4-deployment.md) for the requirements of deploying an app.

## Extra credit

1. This project supports Docker deployment with configuration files for running the app in containers.

2. This project uses GitHub Actions for continuous integration

* The CI pipeline runs automatically on:
	* Pushes to main or master
	* Pull requests targeting main or master