import { join } from 'node:path';
import { AngularNodeAppEngine, createNodeRequestHandler, isMainModule, writeResponseToNodeResponse } from '@angular/ssr/node';
import express from 'express';

const browserDistFolder = join(import.meta.dirname, '../browser');

const app = express();

// Allowed hostnames (SSRF protection) come from "security.allowedHosts" in angular.json.
// Add more when deploying with the NG_ALLOWED_HOSTS env variable (comma-separated).
const angularApp = new AngularNodeAppEngine();

// Example Express Rest API endpoints:
// App.get('/api/*', (req, res) => { });

// Serve static files from /browser
app.use(
  express.static(browserDistFolder, {
    maxAge: '1y',
    index: false,
    redirect: false,
  }),
);

// All other requests are rendered by Angular
app.use((req, res, next) => {
  angularApp
    .handle(req)
    .then((response) => (response ? writeResponseToNodeResponse(response, res) : next()))
    .catch(next);
});

// Start the server if this module is the main entry point, or it is ran via PM2.
if (isMainModule(import.meta.url) || process.env['pm_id']) {
  const port = process.env['PORT'] || 4000;
  app.listen(port, () => {
    console.log(`Node Express server listening on http://localhost:${port}`);
  });
}

// The request handler used by the Angular CLI (dev-server and during build) or Firebase Cloud Functions.
export const reqHandler = createNodeRequestHandler(app);
