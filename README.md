<h1 align="center">petfile</h1>

<p align="center">
A small animated pet for your terminal.<br>
The pet is a text file, so you can draw your own.
</p>

<p align="center">
<a href="https://fly-die.github.io/petfile/">Editor</a> ·
<a href="#install">Install</a> ·
<a href="#commands">Commands</a> ·
<a href="#your-own-pet">Your own pet</a> ·
<a href="#open-webui-and-opencode">Open WebUI and OpenCode</a> ·
<a href="#uninstall">Uninstall</a> ·
<a href="#gallery">Gallery</a>
</p>

<p align="center">
<a href="https://github.com/fly-die/petfile/releases/latest"><img src="https://img.shields.io/github/v/release/fly-die/petfile?color=4c6fd6" alt="release"></a>
<a href="https://github.com/fly-die/petfile/actions/workflows/test.yml"><img src="https://github.com/fly-die/petfile/actions/workflows/test.yml/badge.svg" alt="CI"></a>
<img src="https://img.shields.io/badge/platform-macOS%20%7C%20Linux-black" alt="macOS and Linux">
<img src="https://img.shields.io/badge/shell-zsh%20%7C%20bash%20%7C%20fish-black" alt="zsh, bash, fish">
<a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-4c6fd6" alt="MIT license"></a>
</p>

<p align="center"><img src="docs/demo.gif" width="720" alt="A pixel pet says hello in a terminal, watches a command run, droops when a command fails, dances, and wears a Santa hat in December"></p>

## Install

```sh
git clone https://github.com/fly-die/petfile
cd petfile
./install
```

The installer lists every file it will write and asks before it writes anything.
It needs no admin password, downloads nothing and sends nothing.

- `./install --dry-run` shows the list and stops.
- No git? Download the ZIP from this page, then run `cd ~/Downloads/petfile-main && ./install`.

## Commands

| Command | What it does |
|---|---|
| `pet` | The pet says hello. |
| `pet say "text"` | The pet says your text. |
| `pet dance` | A short animation. |
| `pet run <command>` | Runs the command with the pet beside it. The pet hops if the command succeeds and droops if it fails. |
| `pet run -v <command>` | Same, and always prints the command's output. |
| `pet sync` | Copies your pet to Open WebUI after you changed it. |
| `pet path` | Shows where your pet file is. |

`pet run` shows the newest output line while the command runs, and the full output if it fails. It returns the command's exit code. Do not use it for commands that ask for input.

During install you can choose to have the pet say hello each time you open a terminal.

## Your own pet

Your pet is the file `~/.config/petfile/pet.txt`. The default pet is called Pip:

```
....g..g....
....gg.gg...
.....ggg....
......g.....
...cccccc...
..cccccccc..
.cccccccccc.
.ccdccccdcc.
.ccdccccdcc.
.cccccccccc.
..cccccccc..
...cc..cc...
```

Each letter is one pixel. `.` is empty, and the other letters are colours defined at the top of the file.

To draw a pet:

1. Open the [editor](https://fly-die.github.io/petfile/) and draw.
2. Press **Download pet.txt**.
3. Run `mv ~/Downloads/pet.txt ~/.config/petfile/pet.txt`, then `pet`.

### Costumes

A costume replaces the top of the pet on certain dates. Pip has costumes for Christmas, New Year, Halloween, Valentine's Day, Easter and the four seasons. To add one, put a block like this in `pet.txt`:

```
costume birthday 0314-0314
top
.....ww.....
.....yy.....
....bbbb....
...yyyyyy...
```

Dates are `MMDD-MMDD`. To preview a date, run `PET_DATE=1224 pet`.

## Open WebUI and OpenCode

If the installer finds these apps, it adds the same pet to them. If it does not find them, it skips them.

| App | What the pet does |
|---|---|
| Open WebUI | Sits on the message box. Moves while the model answers, sleeps when you are idle, reacts when you click it. |
| OpenCode | Sits on the home screen. Reacts when you click it. |

- After changing `pet.txt`, run `pet sync` and reload Open WebUI.
- Open WebUI in a virtual environment: activate it, then run `./install`.
- Open WebUI in Docker: see [docs/docker.md](docs/docker.md).
- If Open WebUI already has a custom `loader.js`, the installer does not change it.

## What the installer writes

| File | Purpose |
|---|---|
| `~/.config/petfile/pet.txt` | Your pet. Kept if it already exists. |
| `~/.local/bin/pet` | The `pet` command, a single shell script. |
| `~/.config/petfile/installed` | The list of installed files, used by `./uninstall`. |
| `loader.js` and `pet.txt` in Open WebUI's `static` folders | Only if Open WebUI is found. |
| `~/.config/opencode/plugins/petfile/tui.tsx` | Only if OpenCode is found. |
| Up to two lines in `~/.zshrc`, `~/.bashrc` or `~/.bash_profile` | Only if you answer yes. Each line ends with `# added by petfile`. |

All of it is plain text: [`pet`](pet), [`install`](install), [`uninstall`](uninstall).

## Uninstall

```sh
./uninstall         # removes everything except your pet.txt
./uninstall --all   # removes pet.txt too
```

## Gallery

<!-- gallery:start -->
<table>
<tr><td align="center"><a href="gallery/pip.txt"><img src="gallery/pip.svg" width="96" alt="Pip"></a><br><b>Pip</b><br><sub>by <a href="https://github.com/fly-die">fly-die</a></sub></td><td align="center"><a href="gallery/bolt.txt"><img src="gallery/bolt.svg" width="96" alt="Bolt"></a><br><b>Bolt</b><br><sub>by <a href="https://github.com/fly-die">fly-die</a></sub></td><td align="center"><a href="gallery/boo.txt"><img src="gallery/boo.svg" width="96" alt="Boo"></a><br><b>Boo</b><br><sub>by <a href="https://github.com/fly-die">fly-die</a></sub></td><td align="center"><a href="gallery/lily.txt"><img src="gallery/lily.svg" width="96" alt="Lily"></a><br><b>Lily</b><br><sub>by <a href="https://github.com/fly-die">fly-die</a></sub></td><td align="center"><a href="gallery/mochi.txt"><img src="gallery/mochi.svg" width="96" alt="Mochi"></a><br><b>Mochi</b><br><sub>by <a href="https://github.com/fly-die">fly-die</a></sub></td></tr>
</table>
<!-- gallery:end -->

To add your pet, see [gallery/README.md](gallery/README.md).

## Requirements

- macOS or Linux. On Windows, use WSL.
- bash, which macOS and most Linux systems include. Nothing else to install.
- Tested on macOS (zsh, bash 3.2) and Ubuntu (bash, zsh), with Open WebUI 0.13 and OpenCode 2.2. [`tests/e2e.sh`](tests/e2e.sh) runs on every commit.
- The Open WebUI and OpenCode parts depend on files inside those apps, so an update of theirs can break them. The terminal pet does not depend on either.

Problems or ideas: [open an issue](https://github.com/fly-die/petfile/issues).

---

<p align="center">Made by <a href="https://flynndiener.ch">Flynn Diener</a> · MIT license</p>
