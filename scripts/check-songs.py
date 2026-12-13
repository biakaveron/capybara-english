from pathlib import Path
import json
import re

root = Path(__file__).resolve().parent.parent
songs = json.loads((root / 'src/songs.json').read_text(encoding='utf-8'))['songs']
assert len({song['id'] for song in songs}) == len(songs), 'Duplicate song IDs'
for song in songs:
    assert song['title'] and song['credit'] and song['sections'] and song['order'], song['id']
    assets = ['video', 'poster']
    if 'karaoke' in song:
        assert song['karaoke'] != song['video'], song['id']
        assets.append('karaoke')
    for name in assets:
        asset = root / 'docs' / song[name]
        assert asset.is_file() and asset.stat().st_size > 0, (song['id'], name)
    assert set(song['order']) == set(song['sections']), song['id']
    words = set()
    for section in song['sections'].values():
        assert section['title'] and section['lines'], song['id']
        for line in section['lines']:
            assert line.strip(), song['id']
            words.update(word.lower() for word in re.findall(r"[A-Za-z]+(?:['’][A-Za-z]+)?", line))
    missing = words - set(song['glossary'])
    assert not missing, (song['id'], 'Missing translations', sorted(missing))
    assert all(song['glossary'][word].strip() for word in words), song['id']
    print(f"PASS: {song['id']}: {len(words)} translated words, {len(song['order'])} song sections, video and poster present.")
