# Avana Real Estate, demo site

A design demo for Avana Real Estate (Shillong, Meghalaya). It follows the layout, type scale, colours, pacing and motion of stellarmanagement.com, rebuilt from scratch with Avana's name, listings, photos and words. It is not affiliated with Stellar Management and contains none of its code, copy, photos, video or logo.

## Run it

    node build.mjs            # writes index.html, properties.html, desk.html
    npx http-server . -p 5188

## Pages

- `index.html`: home page, section for section on the reference's structure
- `properties.html`: every listing, with search, filters, Instagram view ranking, shortlist and compare, plot cost slider and tour booking
- `desk.html`: Avana Desk, a customer, tour and listing manager (not indexed)

## Where things come from

- Listings (19): prices, sizes and distances are from Avana's Instagram posters and captions. Duplicated posts were merged. Edit them in `js/data.js`.
- Instagram numbers: public reel view counts read on 2 Dec 2026. Instagram showed counts for the newest reels only, so nine listings say "not shown publicly". Add them in Avana Desk, Properties.
- Property photos: stills from Avana's own reels and posters. Some of those posters say "picture for display purpose only", so confirm photos with the client.
- Hero film and the wide hill scenes: illustrations made for this project, not listed properties.
- Logo: redrawn as vector from the profile picture, shown in the site's colours.
- Fonts: General Sans (Fontshare) and Playfair Display (OFL). Libraries: GSAP 3.13, Lenis 1.1.

## Before it goes live

1. The desk saves to one browser only and has no login. A live version needs accounts, a database and a privacy notice.
2. Tour requests open WhatsApp to +91 84140 85462 with the details filled in. The visitor presses send.
3. Confirm with the client: listing status, prices, tour hours (the form offers 10 to 4:30, Monday to Saturday), photo use, and the wording on land eligibility.
4. Instagram counts do not update by themselves. That needs the client's Instagram API access.
