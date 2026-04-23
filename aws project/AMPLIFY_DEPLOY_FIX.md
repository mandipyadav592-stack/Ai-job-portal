# Amplify Deployment Fix

The 404 in the screenshot happens when Amplify is given a ZIP that does not contain `index.html` at the ZIP root. The old project ZIP contains `aws project/frontend/index.html`, and a backend ZIP contains no frontend entry point at all, so Amplify has nothing to serve from `/`.

Use one of these deployment paths.

## GitHub Deploy

1. Push the contents of this `aws project` folder as the repository root.
2. In Amplify, connect the repository.
3. Select **My app is a monorepo** and set the app root to `frontend`.
4. Use the included `amplify.yml`.
5. Add these Amplify environment variables:

   ```text
   AMPLIFY_MONOREPO_APP_ROOT=frontend
   VITE_API_URL=https://your-elastic-beanstalk-backend-url
   ```

6. In Amplify Hosting, add this SPA rewrite rule:

   ```json
   [
     {
       "source": "</^[^.]+$|\\.(?!(css|gif|ico|jpg|js|png|txt|svg|woff|woff2|ttf|map|json|webp)$)([^.]+$)/>",
       "target": "/index.html",
       "status": "200",
       "condition": null
     }
   ]
   ```

## Manual ZIP Deploy

Run this from the project root:

```powershell
.\scripts\make_frontend_deploy_zip.ps1
```

Upload `frontend_deploy.zip` to Amplify. Do not upload `aws_project_permanent_fix.zip` or `backend_deploy.zip` to Amplify Hosting.

If the Amplify page is white/blank but the browser tab title loads, check a JS file such as `/assets/index-xxxx.js`. A 404 there means Amplify uploaded `index.html` without the required assets. The current `frontend_deploy.zip` is built as a single-file fallback, so `index.html` contains the app's JS and CSS inline and will still render even if Amplify does not serve `/assets`.

## Backend Deploy

Deploy the backend folder to Elastic Beanstalk, not Amplify Hosting. Set these Elastic Beanstalk environment variables:

```text
DATABASE_URL=mysql+pymysql://user:password@your-rds-endpoint:3306/database_name
SECRET_KEY=use-a-long-random-string
FRONTEND_ORIGIN=https://your-amplify-domain.amplifyapp.com
```
