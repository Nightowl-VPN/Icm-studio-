# ICM Studio — Official Website

Static HTML, CSS and Vanilla JavaScript website for ICM Studio, owned by J.M.A. Nalaka Palipana.

## Features
- Black, white and electric-blue iOS-inspired Liquid Glass visual system.
- Responsive navigation, lightweight pointer tilt, scroll reveals and progress bar.
- Branded loading screen, filterable photo portfolio and image lightbox.
- WhatsApp enquiry form; no enquiry data is stored by the site.
- Photographer profile, all supplied service categories and 24-hour island-wide delivery information.
- Local WebP portfolio images and logo already stored in `assets/images/`.

## Update social accounts
Edit `config.js` and add the full public URLs for Facebook, Instagram, YouTube and TikTok. Add a publicly viewable Google Drive folder URL to `googleDriveFolderUrl` to show the extended portfolio link.

## Studio film
The studio film panel is currently a contact link. To embed a hosted film later, add a public YouTube/Vimeo URL or a hosted MP4 player to the film section. Do not put private keys or credentials in this static repository.

## Studio introduction video\nThe compressed introduction video is supplied in the media pack at `assets/video/icm-studio-intro.mp4`. After uploading that file to the repository, set `businessVideoUrl: "assets/video/icm-studio-intro.mp4"` in `config.js`. The film button opens a native video player.\n\n## Deploy
GitHub Pages deploys automatically when changes are pushed to `main` using `.github/workflows/deploy-pages.yml`.
