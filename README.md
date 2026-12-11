# showfinder.aaronwatts.dev

## Follow your TV shows

Uses GitHub Action to generate an ICS file using the TV Maze API.

Add shows to `config.yaml`.

Subscribe to the raw ICS file link using favourite calendar service.

### prod_env

Set `prod_env` in `config.yaml` to `1` for production environment. Or set to `0` for developer environment.

`prod_env: 1` will run script normally and populate ICS file based on data from TV Maze API.

`prod_env: 0` will run script using JSON caching to reduce API calls and prevent IP blocking or throttling on the TV Maze API server. To run an API call delete the JSON cache `shows.json` before next execution of `main.py`.

Remember to ensure `prod_env` is set to `1` on main branch to ensure script is executed correctly within the GitHub Action that populates the ICS file.

### Dependencies

- [pyyaml](https://pypi.org/project/PyYAML/)
- [requests](https://pypi.org/project/requests/)
- [ical](https://pypi.org/project/ical/) 

### Companion website

Use the companion website to quickly find TV Shows and the corresponding ID's to add to `config.yaml`.

Website built using PHP. Build script generates a static website in the `docs` directory for easy hosting using GitHub Pages.

Make changes to website quickly and consistently in `php` directory on a simple PHP server.

