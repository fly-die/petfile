#!/bin/bash
# usage: bash tests/e2e.sh <path to this repo>   Fresh ZIP download and fresh clone, installed into a temporary home folder. Needs git, unzip, python3.
REPO="$1"; W="$(mktemp -d "${TMPDIR:-/tmp}/petfile matrix.XXXXXX")"; P=0; F=0
ok() { P=$((P+1)); echo "PASS  $1"; }; no() { F=$((F+1)); echo "FAIL  $1"; }
chk() { if eval "$2"; then ok "$1"; else no "$1"; fi; }
strip() { sed $'s/\x1b\\[[0-9;?]*[a-zA-Z]//g; s/\x1b[78]//g' | tr -d '\r'; }
ptyrun() { # ptyrun <cols> -- cmd...  : run in a pseudo terminal, print output
  local cols="$1"; shift; shift
  python3 - "$cols" "$@" <<'P'
import os,pty,select,time,sys,fcntl,termios,struct
cols=int(sys.argv[1]); args=sys.argv[2:]
pid,fd=pty.fork()
if pid==0: os.execvp(args[0],args)
fcntl.ioctl(fd,termios.TIOCSWINSZ,struct.pack('HHHH',24,cols,0,0))
out=b"";ans=os.environ.get("ANSWERS","").encode().split(b",") if os.environ.get("ANSWERS") else [];end=time.time()+25
while time.time()<end:
    r,_,_=select.select([fd],[],[],0.2)
    if r:
        try:d=os.read(fd,65536)
        except OSError:break
        if not d:break
        out+=d
        if out.rstrip().endswith(b"[y/N]") and ans: os.write(fd,ans.pop(0)+b"\n"); out+=b" "
import signal
if time.time()>=end:
    try: os.kill(pid,signal.SIGKILL)   # never wait forever on a stuck program
    except OSError: pass
    out+=b"\n[timed out]"
_,st=os.waitpid(pid,0); sys.stdout.write(out.decode(errors="replace")); sys.stdout.write("\n[rc=%d]\n"%(os.WEXITSTATUS(st) if os.WIFEXITED(st) else 99))
P
}
cd "$W"; git clone -q "$REPO" clone; (cd "$REPO" && git archive --format=zip --prefix=petfile-main/ HEAD) > dl.zip; unzip -q dl.zip
export PATH=/usr/bin:/bin:/usr/sbin:/sbin:/opt/homebrew/bin; unset XDG_CONFIG_HOME PETFILE_OPENWEBUI NO_COLOR COLORTERM PET_FILE PET_DATE
# 1 zip download, home folder with a space, terminal-only user
export HOME="$W/home one"; mkdir -p "$HOME"; cd "$W/petfile-main"
chk "zip: scripts are executable" '[ -x install ] && [ -x pet ] && [ -x uninstall ]'
SHELL=/bin/zsh ./install --yes > "$W/o1" 2>&1; chk "zip + space in home: install --yes exits 0" '[ $? = 0 ]'
chk "pet command installed" '[ -x "$HOME/.local/bin/pet" ]'
chk "--yes did not touch startup files" '[ ! -e "$HOME/.zshrc" ] && [ ! -e "$HOME/.bashrc" ] && [ ! -e "$HOME/.bash_profile" ]'
PET="$HOME/.local/bin/pet"
for t in "truecolor:COLORTERM=truecolor TERM=xterm-256color" "256:TERM=xterm-256color" "apple:TERM=xterm-256color TERM_PROGRAM=Apple_Terminal" "plainxterm:TERM=xterm" "utf8-C:LANG=C LC_ALL=C TERM=xterm-256color" "narrow:TERM=xterm-256color"; do
  n="${t%%:*}"; cols=80; [ "$n" = narrow ] && cols=34
  o="$(env ${t#*:} PET_DATE=0615 bash -c 'ptyrun() { :; }; exit 0' ; ptyrun_out=$(export ${t#*:} PET_DATE=0615; ptyrun $cols -- "$PET" say hello); echo "$ptyrun_out")"
  chk "pet say in terminal [$n]" 'echo "$o" | strip | grep -q "hello" && echo "$o" | grep -q "\[rc=0\]" && echo "$o" | grep -q "▀"'
done
o="$(NO_COLOR=1 "$PET" say hi)"; chk "NO_COLOR: plain words" '[ "$o" = hi ]'
o="$(TERM=dumb "$PET" | cat)"; chk "piped: plain hello with name" 'echo "$o" | grep -q "^Pip: "'
o="$(export TERM=xterm-256color; ptyrun 80 -- "$PET" run sh -c 'echo out; echo err >&2; exit 7')"; chk "pet run: failure shows output and exit code" 'echo "$o" | grep -q "rc=7" && echo "$o" | strip | grep -q "failed" && echo "$o" | grep -q "err"'
o="$(export TERM=xterm-256color; ptyrun 80 -- "$PET" run sh -c 'printf "%s|" "$1" "$2"' x "a b" "c'd")"; chk "pet run: arguments with spaces and quotes" 'echo "$o" | grep -q "rc=0"'
o="$(export TERM=xterm-256color; ptyrun 80 -- "$PET" run -v sh -c 'echo "a b|c'"'"'d"')"; chk "pet run -v prints output" 'echo "$o" | grep -q "a b|c.d"'
"$PET" run true; chk "pet run piped: exit 0 passes" '[ $? = 0 ]'; "$PET" run sh -c 'exit 3'; chk "pet run piped: exit 3 passes" '[ $? = 3 ]'
o="$("$PET" run echo through)"; chk "pet run piped: output untouched" '[ "$o" = through ]'
bad=0; for m in 01 02 03 04 05 06 07 08 09 10 11 12; do for d in 01 05 10 14 15 20 24 25 28 31; do PET_DATE=$m$d "$PET" say x >/dev/null 2>&1 || bad=1; done; done; chk "every month: costumes load without error" '[ $bad = 0 ]'
o="$(PET_FILE=/nonexistent "$PET" say x 2>&1)"; chk "missing pet.txt: still says the words" 'echo "$o" | grep -q x'
./uninstall --all >/dev/null 2>&1; chk "uninstall --all leaves nothing" '[ -z "$(find "$HOME" -type f | grep -v Library/Caches)" ]'
# 2 clone, interactive, each shell, with fake Open WebUI + OpenCode, run twice
for sh in zsh bash fish; do
  export HOME="$W/home-$sh"; mkdir -p "$HOME/ow/frontend/static" "$HOME/ow/static" "$HOME/.config/opencode"; : > "$HOME/ow/frontend/static/loader.js"
  cd "$W/clone"; export SHELL=/bin/$sh PETFILE_OPENWEBUI="$HOME/ow"
  o="$(ANSWERS=y,y,y ptyrun 100 -- ./install)"; chk "[$sh] interactive install exits 0" 'echo "$o" | grep -q "\[rc=0\]"'
  chk "[$sh] Open WebUI + OpenCode files written" '[ -s "$HOME/ow/static/loader.js" ] && [ -s "$HOME/ow/frontend/static/pet.txt" ] && [ -s "$HOME/.config/opencode/plugins/petfile/tui.tsx" ]'
  case $sh in zsh) rc="$HOME/.zshrc";; bash) rc="$HOME/.bashrc"; [ "$(uname)" = Darwin ] && rc="$HOME/.bash_profile";; fish) rc="";; esac
  if [ -n "$rc" ]; then
    chk "[$sh] two marked lines in startup file" '[ "$(grep -c "# added by petfile" "$rc")" = 2 ]'
    o2="$(ANSWERS=y,y,y ptyrun 100 -- ./install)"; chk "[$sh] second install adds no duplicate lines" '[ "$(grep -c "# added by petfile" "$rc")" = 2 ] && echo "$o2" | grep -q "\[rc=0\]"'
    if command -v $sh >/dev/null; then fl=-ic; [ "$sh" = bash ] && [ "$(uname)" = Darwin ] && fl=-lic   # a Mac terminal opens bash as a login shell
      o="$(TERM=xterm-256color skip_global_compinit=1 ptyrun 80 -- $sh $fl 'command -v pet; echo END')"; chk "[$sh] new shell finds pet and greets" 'echo "$o" | grep -q "/.local/bin/pet" && echo "$o" | grep -q "▀"'; echo "$o" | grep -q "timed out" && echo "$o" | strip | tail -15
      o="$($sh -c ". \"$rc\"; echo quiet" 2>&1)"; chk "[$sh] no greeting when not a terminal" '[ "$o" = quiet ]'
    else echo "SKIP  [$sh] not installed here"; fi
  else chk "[fish] no startup file touched, fish hint shown" 'echo "$o" | grep -q fish_add_path && [ ! -e "$HOME/.zshrc" ] && [ ! -e "$HOME/.bashrc" ]'; fi
  echo "# mine" >> "$HOME/.config/petfile/pet.txt"; "$HOME/.local/bin/pet" sync >/dev/null; chk "[$sh] pet sync copies to Open WebUI" 'tail -1 "$HOME/ow/static/pet.txt" | grep -q mine'
  ./uninstall >/dev/null; chk "[$sh] uninstall: files gone, loader emptied, startup lines gone, pet kept" '[ ! -e "$HOME/.local/bin/pet" ] && [ ! -s "$HOME/ow/static/loader.js" ] && [ -e "$HOME/ow/static/loader.js" ] && [ ! -e "$HOME/.config/opencode/plugins/petfile/tui.tsx" ] && [ -e "$HOME/.config/petfile/pet.txt" ] && ! grep -qs petfile "$rc" /dev/null'
done
# 3 custom config dir, foreign loader.js, no terminal
export HOME="$W/home-x" XDG_CONFIG_HOME="$W/xdg" SHELL=/bin/zsh; mkdir -p "$HOME/ow/frontend/static" "$HOME/ow/static"; echo "console.log(1)" > "$HOME/ow/frontend/static/loader.js"; export PETFILE_OPENWEBUI="$HOME/ow"
./install --yes > "$W/o3" 2>&1; chk "XDG_CONFIG_HOME respected" '[ -s "$W/xdg/petfile/pet.txt" ] && [ ! -e "$HOME/.config" ]'
chk "someone else's loader.js left alone" '[ "$(cat "$HOME/ow/frontend/static/loader.js")" = "console.log(1)" ] && grep -q skipped "$W/o3"'
./install < /dev/null > "$W/o4" 2>&1; python3 -c 'import os,sys;os.setsid();os.execv("./install",["./install"])' </dev/null >"$W/o4" 2>&1; chk "no terminal and no --yes: refuses, exit 1" '[ $? = 1 ] && grep -q "install --yes" "$W/o4"'
./install --dry-run >/dev/null; chk "dry run exits 0" '[ $? = 0 ]'; ./install --bogus >/dev/null 2>&1; chk "unknown option exits 2" '[ $? = 2 ]'
echo; echo "$(uname -sm), bash $BASH_VERSION: $P passed, $F failed"; cd /; rm -rf "$W" 2>/dev/null || true
