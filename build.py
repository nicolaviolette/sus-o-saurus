import pathlib
src = pathlib.Path(__file__).parent / 'src'
out = pathlib.Path(__file__).parent
js = '\n'.join((src / f).read_text() for f in ['util.js', 'maps.js', 'dino.js', 'minigames.js', 'net.js', 'sim.js', 'r3d.js', 'client.js'])
html = f'''<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">
<title>Sus-o-saurus – Geomatikum</title>
<link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>🦖</text></svg>">
<style>
{(src / 'style.css').read_text()}
</style>
</head>
<body>
{(src / 'body.html').read_text()}
<script>
"use strict";
{js}
</script>
</body>
</html>
'''
(out / 'index.html').write_text(html)
print('ok', len(html))
