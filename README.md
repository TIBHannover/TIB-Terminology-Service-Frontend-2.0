# TIB Terminology Service Frontend

[![CI](https://github.com/TIBHannover/TIB-Terminology-Service-Frontend-2.0/actions/workflows/ci.yml/badge.svg?branch=master)](https://github.com/TIBHannover/TIB-Terminology-Service-Frontend-2.0/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE.md)
[![React 18](https://img.shields.io/badge/React-18-61DAFB?logo=react)](https://react.dev/)
[![Bootstrap 5](https://img.shields.io/badge/Bootstrap-5-7952B3?logo=bootstrap&logoColor=white)](https://getbootstrap.com/)
[![Bun 1.4.3](https://img.shields.io/badge/Bun-1.4.3-000000?logo=bun)](https://bun.sh/)

Frontend application to support OLS-based terminology service.

Hosted on:

- https://terminology.tib.eu/ts (TIB)
- https://terminology.nfdi4chem.de/ts/ (NFDI4Chem)
- https://terminology.nfdi4ing.de/ts/ (NFDI4Ing)

Features:

- Access the latest versions of the most relevant terminologies from chemistry, engineering, architecture and many more
  domains.
- Explore domain knowledge via concept hierarchies, find synonyms, translations of terms, look up definitions,
  and retrieve a concept’s persistent identifier.
- Use TIB Terminology Service data in your own service or application via **REST API**.
- **Suggest** your own or other ontologies to be indexed in TIB Terminology Service.
- Define Ontology **collections** to organize your ontologies and make them searchable.
- Define **Termsets** to organize your terms and make them shareable.
- Visualize your ontologies and terms in a **graph** view.
- Check the history of changes to your ontologies and terms.

We welcome your questions, feedback, and suggestions! For the best support, please reach out through our [contact form](https://terminology.tib.eu/ts/contact), our preferred channel for getting in touch about this project.

### Installation

Prerequisites: Node.js 22 (including npm) and Bun 1.4.3.

Install the dependencies by running:

    bun install --frozen-lockfile

## Running

After configuring the .env variables, run:

    bun run start 

Open the browser and enter the URL of the application: http://localhost:3000/.

## Customization

The application can be customized to look different based on your needs. You can customize:

- Styles (css)
- Static contents: Homepage, Help, About, etc.
- Application Env variables.

**Note**: You can customize the app in your config repository for deploying the application. The idea is to replace some
default files and scripts with your custom content.

### Customize Style

The application CSS styles can be found in *src/components/layout*

To customize the app look, edit the existing **src/components/layout/custom.css** file. You can
override the existing CSS classes in that file.

**Hint**: It is recommended to use **!important** for your css to make sure it overwrites the existing classes. (
Including Bootstrap classes)

### Customize Static Contents and Logos

To customize static content such as HomePage, edit the corresponding TSX file.

As a general pattern, edit the content returned by these functions while preserving their names and named or default exports.

- Site Logo: Copy your site logo inside the *public* directory and set the REACT_APP_SITE_LOGO environment variable to the name of the file.

- HomePage: Inside the *src/components/Home* directory, edit **HomePageContent.tsx**, preserving the default component **RenderHomePage**.

- Help Page: Inside the *src/components/Help* directory, edit **HelpPageContent.tsx**, preserving **renderHelpPage()**.

- About Page: Inside the *src/components/About* directory, edit **AboutPageContent.tsx**, preserving **renderAboutPage()**.

- Documentation (API) Page: Inside the *src/components/Documentation* directory, edit **DocPageContent.tsx**, preserving **renderDocumentation()**.

- Footer Content: Inside the *src/components/common/Footer* directory, edit **Footer.tsx**, preserving its exports.

### Changing project environment

The default environment values are in the .env file.

### Run Test

Playwright is used for testing this application. Install its browsers and system dependencies before running tests:

```
bunx --no-install playwright install --with-deps
```

Playwright starts the frontend on port 3000 and the mock backend on port 3001 automatically. Keep both ports free for fresh runs.

```
bun run test:all
bun run test:desktop
bun run test:one # only for chromium
bun run test:mobile
```




