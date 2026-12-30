# Villa 115

The website and the 3D tour of Villa 115, in one project.

- `index.html`: the homepage. The 3D tour opens inside it, in the "3D tour" section
- `tour.html`: the same tour on a full page. `tour.html#pool` opens it at the pool

## Put it online with Vercel

1. In Vercel choose **Add New → Project** and import this repository.
2. Change nothing (the settings are in `vercel.json`) and press **Deploy**.

Every push to `main` then updates the website by itself.

## Turn on the booking form

Fill in the WhatsApp number, email or Airbnb link in `src/home/config.js`. Empty lines are left out of the page.

## Run it on a computer

```bash
npm install
npm run dev
```

`npm run build` makes the finished website in `dist/`.
