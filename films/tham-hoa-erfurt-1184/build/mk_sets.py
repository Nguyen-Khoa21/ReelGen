F=open('../tien-giay-ho-quy-ly/src/sets.js',encoding='utf8').read().split('\n')
hdr=[l for l in F[1:40] if not l.startswith(('const roofM','// a hipped','function courtRoof','  const L = [','  q([L','  g.add(box(w * a','// gold court screen','const paintScreen','  for (const [lw, c]','const vaseTex'))]
hdr='\n'.join(hdr)
hdr=hdr.replace("reg('drum', D.drum(0, 0, 0)); reg('rack', D.rack(0, 0)); reg('parasol', D.parasol(0, 0, 0)); ","")
hdr=hdr.replace("Object.assign(PRESETS, {","""Object.assign(PRESETS, {
  evening: { ...PRESETS.day, skyTop: '#2B4F9A', skyBot: '#8FC4E8', sun: '#FFE0B0', sunI: 2.5, hs: '#A8C4F0', hg: '#5A4A5A', hI: 1.6, fog: '#8FB4DC', fogN: 40, fogF: 260, cloud: '#C8DCF4', disc: '#FFF0C8', bloom: 0.14 },
  beam: { ...PRESETS.room, sun: '#FFC878', sunI: 2.4, hs: '#6FC4C0', hg: '#23504E', hI: 0.95, tint: '#E6F4EA', vig: 0.36 },
  pit: { ...PRESETS.room, sun: '#FFF6D8', sunI: 2.7, hs: '#E2E6CC', hg: '#6A6040', hI: 1.2, tint: '#FAFAEC', vig: 0.32 },
  stone: { ...PRESETS.room, sun: '#FFF4DC', sunI: 2.5, hs: '#A8CCF4', hg: '#4A5A7A', hI: 1.0, tint: '#E6EFFA', vig: 0.24 },""",1)
assert 'signTexture(lines, {' in hdr
hdr=hdr.replace('signTexture(lines, {','signTexture(lines.map(([a, b, c, d]) => [a, b, c <= 1 ? c * 1024 * h / w : c, d]), {')
open('src/sets.js','w',encoding='utf8').write("// Every set in the film: the building cut open, its hall, the beams underneath, the pit, the window niche, Erfurt's street, the disputed field, the paper stage.\n"+hdr+"\n"+open('build/sets_body.js',encoding='utf8').read())
