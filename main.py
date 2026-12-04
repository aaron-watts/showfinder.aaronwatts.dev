#!/usr/bin/env python3

from pathlib import Path
import re
from time import sleep
import json
from datetime import datetime, timedelta
import yaml
import requests

from ical.calendar import Calendar
from ical.event import Event
from ical.store import EventStore
from ical.calendar_stream import IcsCalendarStream
from ical.exceptions import CalendarParseError

CONFIG_FILE = "config.yaml"

def get_settings(CONFIG_FILE):
    with open(CONFIG_FILE, "r") as file:
        config = yaml.safe_load(file)

    return config


def api(url):
    status_code = 0
    while status_code != 200:
        response = requests.get(url)
        status_code = response.status_code
        if status_code != 200:
            sleep(2)
    return response.json()


def get_filtered_show_data(shows, url):
    episodes = {}

    for show in shows:
        show_data = api(f"{url['base']}{show}{url['query']}")

        has_episodes = '_embedded' in show_data and 'nextepisode' in show_data['_embedded']

        if has_episodes is True:
            episodes[show] = show_data['_embedded']['nextepisode']

    return episodes


def create_event(show, show_id):
    show_start = datetime.fromisoformat(show['airstamp'])
    has_runtime = 'runtime' in show and show['runtime'] is not None
    run_time = show['runtime'] if has_runtime else 30

    description = f"<b>S{show['season']}E{show['number']} {show['name']}</b>"
    if show['summary'] is not None:
        desciption += f"\n{show['summary']}"
    description += f"\n{show_id}:{show['id']}"

    event = Event(
                summary = show['_links']['show']['name'],
                dtstart = show_start,
                dtend = show_start + timedelta(minutes = run_time),
                description = description
            )

    return event


def create_cal(schedule):
    cal = Calendar()

    for show_id, show in schedule.items():
        show_start = datetime.fromisoformat(show['airstamp'])
        has_runtime = 'runtime' in show and show['runtime'] is not None
        run_time = show['runtime'] if has_runtime else 30

        description = f"<b>S{show['season']}E{show['number']} {show['name']}</b>"
        if show['summary'] is not None:
            desciption += f"\n{show['summary']}"
        description += f"\n{show_id}:{show['id']}"

        cal.events.append(create_event(show, show_id))

    return cal


def event_exists(event, schedule):
    desc_split = re.split(r'\W+', event.description)
    cal_episode_id = desc_split[-1]
    cal_show_id = desc_split[-2]

    for show_id, show in schedule.items():
        show_match = str(show_id) == str(cal_show_id)
        episode_match = str(show['id']) == str(cal_episode_id)
        if show_match and episode_match:
            return show_id

    return None


def update_cal(cal, schedule):
    store = EventStore(cal)

    for event in cal.timeline:
        show_id = event_exists(event, schedule)
        if show_id is not None:
            store.edit(
                    event.uid,
                    create_event(schedule[show_id], show_id)
                    )
            schedule.pop(show_id)

    return store


def add_new_shows(store, schedule):
    for show_id, show in schedule.items():
        store.add(create_event(show, show_id))
    return store


def write_to_ics(filename, cal):
    with open(filename, "w") as file:
        file.write(IcsCalendarStream.calendar_to_ics(cal))


def main():
    settings = get_settings(CONFIG_FILE)
    prod_env = bool(settings['prod_env'])
    filename = settings['filename']
    shows = list(settings['shows'].keys())
    url = {
        'base': settings['url_base'],
       'query': settings['url_query']
            }

    if prod_env is True:
        schedule = get_filtered_show_data(shows, url)

    else:
        json_shows = Path(filename + ".json")

        if json_shows.exists() is True:
            with open(json_shows, "r") as file:
                schedule = json.load(file)

        else:
            schedule = get_filtered_show_data(shows, url)

            with open(json_shows, "w") as file:
                json.dump(schedule, file, indent=4)

    ics_shows = Path(filename + ".ics")

    if ics_shows.exists() is True:
        with open(ics_shows, "r") as file:
            try:
                cal = IcsCalendarStream.calendar_from_ics(file.read())
            except CalendarParseError as err:
                print(f"Failed to parse '{file}': {err}")
            else:
                store = update_cal(cal, schedule)
                add_new_shows(store, schedule)
                write_to_ics(ics_shows, cal)

    else:
        cal = create_cal(schedule)
        write_to_ics(ics_shows, cal)


if __name__ == "__main__":
    main()
