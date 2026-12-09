# Open WebUI in Docker

`./install` cannot reach inside a container, so you hand the two files to Docker yourself.

1. Run `./install` once anyway. It gives you the `pet` command and your `pet.txt`.
2. Add these two lines to your `docker run` command (use the full path to this folder):

```sh
-v /full/path/to/petfile/openwebui/loader.js:/app/build/static/loader.js:ro \
-v ~/.config/petfile/pet.txt:/app/build/static/pet.txt:ro \
```

In `docker-compose.yml` the same two lines go under `volumes:`.

3. Restart the container and reload the page.

After you change `pet.txt`, restart the container: Open WebUI copies these files when it starts.

This path has not been tested by the author. If it does not work for you, please open an issue and
say which Open WebUI image you use.
