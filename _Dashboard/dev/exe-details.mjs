// Puts the Octapu icon and its name and version on a Windows program in place of Node's, for
// dev/build.js:
//   node exe-details.mjs <program> <icon.ico> <version> <original file name> <node_modules dir>
// It uses resedit (MIT), which build.js fetches with npm into its temporary folder, so it never
// ships. resedit replaced rcedit, whose project was archived in 2026.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const [program, iconFile, version, originalName, modules] = process.argv.slice(2);
const { NtExecutable, NtExecutableResource, Data, Resource } = await import(pathToFileURL(path.join(modules, 'resedit', 'dist', 'index.js')).href);

// Node's program is signed. The signature can't survive the changes (nor postject's), so it's
// read past and left out.
const exe = NtExecutable.from(fs.readFileSync(program), { ignoreCert: true });
const res = NtExecutableResource.from(exe);

// Node's own icon group is swapped for every size in the .ico, keeping its ID and language.
const icons = Data.IconFile.from(fs.readFileSync(iconFile)).icons.map((icon) => icon.data);
const group = Resource.IconGroupEntry.fromEntries(res.entries)[0];
Resource.IconGroupEntry.replaceIconsForResource(res.entries, group ? group.id : 1, group ? group.lang : 1033, icons);

// The details Explorer shows under Properties > Details, in each language Node's are in. The
// numbers go first, as setting them also rewrites the version text as four parts (0.11.0.0).
const info = Resource.VersionInfo.fromEntries(res.entries)[0];
const [major, minor, micro] = version.split('.').map(Number);
info.setFileVersion(major, minor || 0, micro || 0, 0);
info.setProductVersion(major, minor || 0, micro || 0, 0);
for (const language of info.getAllLanguagesForStringValues()) {
  info.setStringValues(language, {
    ProductName: 'Octapu System',
    FileDescription: 'Octapu System',
    CompanyName: 'Octapu System',
    OriginalFilename: originalName,
    InternalName: 'Octapu',
    FileVersion: version,
    ProductVersion: version,
  });
}
info.outputToResourceEntries(res.entries);

res.outputResource(exe);
fs.writeFileSync(program, fitRawSizes(Buffer.from(exe.generate())));

// When the new resources are smaller than Node's, resedit moves the next section down but
// keeps the resource section's old size on disk, so it seems to run into that section, and
// postject then reads the relocations from the wrong place ("Relocation corrupted"). Each
// section's size on disk is trimmed to fit before the next one starts (the bytes past it were
// never loaded, as only the size in memory is).
function fitRawSizes(bin) {
  const pe = bin.readUInt32LE(0x3c);
  const count = bin.readUInt16LE(pe + 6);
  const optional = pe + 24;
  const fileAlign = bin.readUInt32LE(optional + 36);
  const first = optional + bin.readUInt16LE(pe + 20);
  const header = (i) => first + i * 40;
  for (let i = 0; i < count - 1; i++) {
    const at = header(i);
    const room = bin.readUInt32LE(header(i + 1) + 12) - bin.readUInt32LE(at + 12);
    const rawSize = bin.readUInt32LE(at + 16);
    if (rawSize <= room) continue;
    const fitted = Math.ceil(bin.readUInt32LE(at + 8) / fileAlign) * fileAlign;
    bin.writeUInt32LE(Math.min(rawSize, fitted), at + 16);
  }
  return bin;
}
