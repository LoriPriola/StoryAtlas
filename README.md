# StoryAtlas

A free, open-source worldbuilding toolkit for writers and small creative teams. **This project is in early development**; this first release is a working browser-based prototype, not a finished replacement for established writing software.

## Try it

Open [`index.html`](index.html) in a modern browser. No installation, account, server, or build step is required. StoryAtlas stores your workspace in that browser's `localStorage`; data is not uploaded or synchronized. Use **Export backup** regularly, and keep exported files somewhere safe. Clearing browser data will remove the local workspace.

To explore the app with fictional sample records, import [`templates/example-workspace.json`](templates/example-workspace.json). Import replaces the current browser workspace. Or start with a blank workspace; no sample data is loaded automatically.

## Included in this prototype

- Character profiles with goals, histories, and birth/death dates
- Family and other relationships between characters
- Dated timeline events
- Locations, institutions, and societies
- Canon/lore notes
- Chapter and subplot planning
- Continuity checks for missing relationship references, invalid dates, and impossible life-date ordering
- JSON workspace import and export

The continuity checker provides simple structural checks; it does not understand prose or guarantee that a story is contradiction-free. Your world data stays in your browser unless you choose to export or share it. Avoid putting sensitive information into an unencrypted shared device or exported file. This prototype currently has no cloud sync or multi-user collaboration.

## Privacy and creative ownership

StoryAtlas is software, not a publisher or rights claim. The MIT license applies to this repository's software. It does not claim ownership of, or grant rights to, user-created stories, characters, settings, or other content. Authors retain whatever rights they hold in their own work. No Almost City story material or original characters are included in this project.

## Contributing

Bug reports, feature requests, documentation, accessibility improvements, and code contributions are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) and open an issue before making substantial changes. This prototype deliberately has no dependencies or build tooling; preserve that simplicity unless a clear need arises.

## License

The software is provided under the [MIT License](LICENSE).
