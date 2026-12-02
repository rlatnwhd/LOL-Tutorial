"""Download official Riot assets for the bundled Korean champion data."""

import json
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.request import urlopen

ROOT = Path(__file__).resolve().parent
CDN = "https://ddragon.leagueoflegends.com/cdn"
VIDEO_CDN = "https://cmsassets.rgpub.io/sanity/files/dsfx7636/news"
VIDEO_IDS = (
    "4e93ce961e97e3b09785aee6a5c3f9a62ce3a3ab",
    "8d49feeb42c45ac59b1d6cc1cae71d64ce0089f7",
    "9b52333c4284f3e8e95a36981ba76c11820e0ac5",
)


def download(entry):
    relative_path, url = entry
    destination = ROOT / relative_path
    if destination.is_file() and destination.stat().st_size:
        return
    destination.parent.mkdir(parents=True, exist_ok=True)
    for attempt in range(3):
        try:
            with urlopen(url, timeout=30) as response:
                content = response.read()
            temporary = destination.with_suffix(destination.suffix + ".part")
            temporary.write_bytes(content)
            temporary.replace(destination)
            return
        except OSError:
            if attempt == 2:
                raise


def main():
    data = json.loads((ROOT / "data/championFull.json").read_text(encoding="utf-8"))
    version = data["version"]
    assets = {}
    for champion in data["data"].values():
        splash = f'{champion["id"]}_0.jpg'
        assets[f"assets/splash/{splash}"] = f"{CDN}/img/champion/splash/{splash}"
        images = [champion["image"], champion["passive"]["image"]]
        images.extend(spell["image"] for spell in champion["spells"])
        for image in images:
            path = f'{image["group"]}/{image["full"]}'
            assets[f"assets/{path}"] = f"{CDN}/{version}/img/{path}"
    for video_id in VIDEO_IDS:
        filename = f"{video_id}.webm"
        assets[f"assets/tutorial/{filename}"] = f"{VIDEO_CDN}/{filename}"

    failures = []
    with ThreadPoolExecutor(max_workers=16) as executor:
        tasks = {executor.submit(download, entry): entry[0] for entry in assets.items()}
        for task, path in tasks.items():
            try:
                task.result()
            except OSError as error:
                failures.append(f"{path}: {error}")
    if failures:
        raise SystemExit("\n".join(failures))
    print(f"{version}: {len(data['data'])} champions, {len(assets)} files available")


if __name__ == "__main__":
    main()
