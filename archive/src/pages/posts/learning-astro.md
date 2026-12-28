---
layout: ../../layouts/MarkdownPostLayout.astro
title: 'Making a Personal Website with Astro'
pubDate: '2022-07-01'
lastUpdated: '2023-06-14'
description: 'This is the first post of my new Astro blog.'
author: 'Sarthak Mohanty'
image:
    url: '/images/astro-logo.png'
    alt: 'The full Astro logo.'
    width: 300
    height: 79
tags: ["astro", "blogging", "learning in public"]
---

## Building a website with Astro

### Day 1
I wanted to use this site to explore novel and interesting webdev tools. I ended up going with the following:
- Astro
- React, Preact, Solid, Vue, or Svelte
- Styling: CSS (perhaps SCSS in the future)
- Hosting: GitHub, Vercel, and Google Domains
- Builder: Node + pnpm


### Day 2

Initializing the GitHub repository, hosting on vercel and getting a custom domain.

Running through the Astro tutorial

1. **Installing Astro**: First, I created a new Astro project and set up my online accounts.

2. **Making Pages**: I then learned how to make pages by creating new `.astro` files and placing them in the `src/pages/` folder.


### Day 3

Establishing the Structure:

### Day 4

Styling the site: Made the decision not to use Tailwind (MAY REVISIT THIS DECISION). I've found that Tailwind is great for rapid prototyping, but it's a bit more difficult to debug.
Had some difficulties styling SVGs, will have to come back to it.
Changed the font, but currently doing so by calling the google fonts API. Perhaps later I'll try to do so locally.
Added a profile picture, Images in Astro are still an experimental feature and I will explore the docs more on this feature.

### Day 5
Took a break from the project for today, mostly just fixed a few bugs (CSS 🤮). Also prototyped the Interests page.

### Day 6
Wanted to see how Astro handles API integrations. I started with making a simple graph displaying my latest typing test results, using the Chart.js library
(for easy prototyping). I then used the fetch API to get the data from the typing test API.
However, it is possible that this graph could require some client-side interactivity. I realized it was beyond time to start using a component library.

React is of course the most popular framework for this, but I wanted to try something new. Vue was more promising, but I wanted to try something newer,
some that don't even use the Virtual Dom. My options for component-based architecture quickly condensed into three options: Solid, and Svelte. For now, I'm going with
Svelte, for the following reasons:
- First, it has a bigger community, which means more resources and support.
- Second (and perhaps more important to me) it feels more conducive to Astro. For instance, Solid uses JSX, while Svelte uses a Vue-like approach with script, style, and template tags.

### Day 7
I learnt a bit of Svelte (enough to successfully create my interactive component)

### What's next

Things I still have to do, in order of priority:

- Finalize CSS structure i.e determine if I should use Tailwind, SCSS, etc.
- Implement CSS across the board
- Finalize the UI framework
- Finish making the interest page
- Implement API integrations in Astro using the Notion Integrations API
- SEO optimization, including Astro sitemap integration, robots.txt, and meta tags
- Learn Three.js
- Implement graphics using react-three-fiber and optimize for performance
- Headless CNS
- refactor everything
