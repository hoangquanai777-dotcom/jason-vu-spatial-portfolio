# Jason Vu — portfolio template

This is a free, responsive portfolio template with a full-screen photographic
hero, project/job pages, configurable navigation buttons and social links.

## Visual editor

Open `/studio` on the deployed site and sign in with ChatGPT. Portfolio Studio
lets the owner:

- edit the homepage name, subtitle, colors and positioning;
- upload a new background for each page;
- add, duplicate, reorder or delete projects;
- configure button text, destinations, dimensions and colors;
- edit LinkedIn, Instagram, email and other social links;
- preview changes and publish them immediately with **Save changes**.

Content is stored in D1 and uploaded media is stored in R2, so edits persist
across browsers and devices. The first authenticated visitor to `/studio` on
the owner-only deployment becomes the CMS administrator.

## The one file to edit

Open `app/site-config.ts`. All visible content is collected there:

- `titleLines`: name or project title; add more quoted lines when needed.
- `subtitleLines`: job titles, locations and professional skills.
- `background.image`: image path for that page.
- `background.position`: change which part of an image remains visible.
- `buttons`: add, remove, reorder or restyle navigation buttons.
- `socials`: LinkedIn, Instagram and email destinations.
- `pages`: duplicate an object to create another project/job page.

## Replace a background

1. Put a JPG, PNG, AVIF or WebP file in `public/backgrounds`.
2. In `app/site-config.ts`, change the page's `background.image`, for example:
   `image: "/backgrounds/my-project.jpg"`.
3. Adjust `position` if the important part of the photo is cropped.

The included sample photo is by Masanao Tomomatsu and is used under the
Unsplash License.

## Add a button

Duplicate any object inside the home page's `buttons` list. Change `text`,
`href`, and any value inside `style`. Use a local path such as `/my-new-project`
or a full external URL.

## Add a project or job page

Duplicate a page object inside `pages`, give it a unique lowercase `slug`, and
then add a home button whose `href` is `/<that-slug>`. The site creates the page
automatically.

## Run locally

Install the dependencies, then start the development preview. When the site is
ready, build it and deploy it to any compatible static/edge host.
