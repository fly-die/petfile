<h1 align="center">petfile</h1>

<p align="center"><b>Your pet is a text file.</b><br>
Draw 12 lines and get a tiny animated pet in your terminal.<br>
It also moves into Open WebUI and OpenCode, if you use those.</p>

<p align="center"><img src="docs/demo.gif" width="720" alt="Pip, a small pixel sprout, says hello in a terminal, watches a command run, droops when one fails, dances, and wears a Santa hat in December"></p>

<p align="center"><a href="https://fly-die.github.io/petfile/"><b>Draw your own pet in the browser →</b></a></p>

---

## Install

```sh
git clone https://github.com/fly-die/petfile
cd petfile
./install
```

The installer **shows you every file it is about to write and asks before it does anything**.
No admin password. No downloads. Nothing is sent anywhere.

Want to look first? `./install --dry-run` only prints the plan. `./uninstall` removes everything again.

<details>
<summary><b>Never opened a terminal before? Start here.</b></summary>

<br>

On a Mac, no extra software needed:

1. On this page, press the green **Code** button, then **Download ZIP**. Open the ZIP in your Downloads folder. You get a folder called `petfile-main`.
2. Press <kbd>⌘</kbd> + <kbd>Space</kbd>, type **Terminal**, press <kbd>Enter</kbd>. A window with text opens. That is the terminal.
3. Copy this line, paste it into that window, press <kbd>Enter</kbd>:

   ```sh
   cd ~/Downloads/petfile-main && ./install
   ```

4. It shows a short list of files and asks **Go ahead?** Type `y`, press <kbd>Enter</kbd>.
5. It asks whether to add one line so the `pet` command works in new windows. Type `y`.
6. It asks whether your pet should say hello every time you open the terminal. Your call. (Say `y`.)
7. Close the window, open Terminal again, type `pet`, press <kbd>Enter</kbd>.

That's all. You now own a pet that lives in a window most people are afraid of.

</details>

## Just want a pet? That's enough.

You do not need to code or use AI tools. The pet lives in your terminal and is happily useless:

| Type this | What happens |
|---|---|
| `pet` | Your pet says hello. A different line each time. |
| `pet say "good morning"` | It says that instead. |
| `pet dance` | A few seconds of showing off. |
| `PET_DATE=1224 pet` | See what it wears on 24 December. |

Say yes to "say hello each time you open a terminal" during install and it greets you every time.

## If you do run commands

```sh
pet run npm test
```

Your pet keeps you company while the command runs. It **hops when it works** and **droops when it fails**.
Output stays out of the way: you see the newest line while it runs, and everything if it fails.
`pet run -v` always prints the output. It is not meant for commands that ask you questions.

## Make it yours

Your pet is the file `~/.config/petfile/pet.txt`. This is Pip, the pet you start with:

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

Every letter is one pixel: `c` is cream, `g` is green, `d` is an eye, `.` is empty. Change a letter, run `pet`, see it.

The easy way:

1. Open the **[editor](https://fly-die.github.io/petfile/)** and draw. Your pet moves while you draw.
2. Press **copy pet.txt**.
3. Paste it into your `pet.txt`. (`pet path` tells you where it is.)

### Costumes

Your pet dresses up on certain days. Pip comes with a Santa hat, bunny ears, a heart for 14 February,
autumn leaves and a few more. Add your own, for example a party hat on your birthday:

```
costume birthday 0314-0314
top
.....ww.....
.....yy.....
....bbbb....
...yyyyyy...
```

## Open WebUI and OpenCode

If the installer finds them, your pet moves in there too. Same file, same pet, same costume.
Nothing to do if you do not use them: the installer skips what is not there.

| Where | What it does |
|---|---|
| **Open WebUI** | Sits on the message box. Flutters while the model answers, falls asleep when you are away, does a trick when you click it. |
| **OpenCode** | Lives on the home screen. Click it. |

- Changed your `pet.txt`? Run `pet sync`, then reload Open WebUI.
- Open WebUI installed in a virtual environment? Activate it first, then run `./install`.
- Open WebUI in Docker? See [docs/docker.md](docs/docker.md).
- Already have your own `loader.js` in Open WebUI? The installer leaves it alone and tells you.

## What the installer touches

Exactly these, and it lists them before it writes:

| File | Why |
|---|---|
| `~/.config/petfile/pet.txt` | Your pet. Never overwritten if it exists. |
| `~/.local/bin/pet` | The `pet` command. One readable shell script. |
| `~/.config/petfile/installed` | The list of installed files, for `./uninstall`. |
| `loader.js` and `pet.txt` in Open WebUI's `static` folder | Only if Open WebUI is installed with pip. Skipped if that `loader.js` already has someone else's code. |
| `~/.config/opencode/plugins/petfile/tui.tsx` | Only if you have OpenCode. |
| One or two lines in `~/.zshrc` (or `~/.bashrc`) | Only if you say yes when asked. Each is marked `# added by petfile`. |

Everything is plain text you can read in a minute: [`pet`](pet), [`install`](install), [`uninstall`](uninstall).

## Gallery

Drew a pet? Add your `pet.txt` to [`gallery/`](gallery) with a pull request and it shows up here.

| Pet | By |
|---|---|
| [Pip](gallery/pip.txt), the sprout | [fly-die](https://github.com/fly-die) |

## Good to know

- **Works on:** macOS and Linux, with zsh, bash or fish. Windows: inside WSL.
- **Needs:** nothing to install. The `pet` command is plain bash, which every Mac and almost every Linux already has.
- **Tested with:** macOS (zsh, bash 3.2), Ubuntu 24.04 (bash 5), Open WebUI 0.13, OpenCode 2.2. The checks are in [`tests/e2e.sh`](tests/e2e.sh): run `bash tests/e2e.sh .` to repeat them on your machine. They only touch a temporary folder.
- The Open WebUI and OpenCode parts hook into files those apps may change, so an update of theirs can break them. The terminal pet does not depend on either.
- Found a bug? [Open an issue](https://github.com/fly-die/petfile/issues).

---

<p align="center">Made by <a href="https://flynndiener.ch">Flynn Diener</a> · MIT licence</p>
