# ImagePicker

**Live website:** [image-picker-liart.vercel.app](https://image-picker-liart.vercel.app)

**ImagePicker** is a responsive photo discovery and search website powered by the [Unsplash API](https://unsplash.com/developers). Browse a varied collection of photographs, search by keyword, and preview images without leaving the page.

## Features

- **Explore on arrival:** Loads a selection of photographs from varied categories.
- **Image search:** Search Unsplash photographs by keyword.
- **Load more:** Browse additional photographs without reloading the page.
- **Image previews:** Open a larger image in a lightbox with its description and a link to Unsplash.
- **Photographer attribution:** Each gallery card links to the photographer's Unsplash profile.
- **Responsive layout:** Gallery, navigation and footer adapt to different screen sizes.
- **Loading and error feedback:** Shows progress messages and handles failed requests.
- **Server-side API proxy:** Requests to Unsplash are sent through a Vercel function, keeping the Access Key out of client-side JavaScript.

## Technologies

- HTML5
- CSS3
- Vanilla JavaScript
- Unsplash API
- Vercel Serverless Functions

## Project structure

```text
image-picker/
├── api/
│   └── unsplash.js
├── index.html
├── script.js
├── style.css
└── README.md
```

A local `.env` file may also be used for configuration, but **must not be committed**.

## Run locally

1. Clone the repository:

   ```bash
   git clone https://github.com/Zarak01/image-picker.git
   cd image-picker
   ```

2. Create an Unsplash developer application at [Unsplash Developers](https://unsplash.com/developers) and obtain an **Access Key**.

3. Create a `.env` file in the project root:

   ```dotenv
   UNSPLASH_ACCESS_KEY=your_unsplash_access_key
   ```

4. Ensure `.env`, `.env.local`, `.vercel/`, and `node_modules/` are ignored by Git.

5. Start the project with the Vercel CLI:

   ```bash
   npx vercel dev
   ```

6. Open the local address shown in the terminal (typically `http://localhost:3000`).

**Note:** Opening `index.html` directly or using a basic static-file server will not run the `/api/unsplash` serverless function.

## Deploy to Vercel

1. Import this GitHub repository into [Vercel](https://vercel.com/).
2. Use the project root (`./`) and the **Other** framework preset.
3. In **Settings → Environment Variables**, add `UNSPLASH_ACCESS_KEY` with your actual Access Key for the relevant deployment environments.
4. Deploy or redeploy the project.
5. Test the homepage, search, Load More, and image preview on the live site.

If you already have a Vercel project, connect this repository to that project instead of creating a duplicate.

## How it works

The browser requests images from `/api/unsplash`. The serverless function reads `UNSPLASH_ACCESS_KEY` from its environment and forwards the request to the Unsplash API. Search results and random photographs are then rendered as cards in the gallery.

The Access Key belongs on the server and should never be embedded in browser JavaScript or committed to GitHub.

## Credits

Photography and image metadata are provided by [Unsplash](https://unsplash.com/). Photographer names link to their Unsplash profiles, and image previews include links to the original photographs.

## Repository

[github.com/Zarak01/image-picker](https://github.com/Zarak01/image-picker)
