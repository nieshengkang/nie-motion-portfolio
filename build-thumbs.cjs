'use strict';
// Optional maintenance step when replacing screenshots. No runtime dependencies on the site.
const fs = require('node:fs/promises');
const path = require('node:path');
const sharp = require('sharp');
const stories = require('./stories.json');

async function build() {
  for (const [project, screens] of Object.entries(stories)) {
    if (project === 'mochi') continue; // The phone grids don't use thumbnail controls.
    for (const {file} of screens) {
      const input = path.join(__dirname,'assets/cases',file+'.webp');
      const output = path.join(__dirname,'assets/thumbs',file+'.webp');
      await fs.mkdir(path.dirname(output),{recursive:true});
      await sharp(input).resize(288,180,{fit:'cover',position:'north'})
        .webp({quality:80,effort:5}).toFile(output);
    }
    console.log(project, screens.length);
  }
}
build().catch(error => { console.error(error); process.exitCode = 1; });
