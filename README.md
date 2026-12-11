# Tab Group Mover

A Chrome extension for managing tab groups from your keyboard.

## Move a tab to a group

Moves the current tab into one of your existing tab groups.

1. Press `Option+G` (`Alt+G` on Windows/Linux).
2. Press a group's number, or type to filter and press `Enter`.

You may select and move several tabs at once. Groups in other windows are listed too.
Saved groups that are closed are not exposed to extensions by Chrome, and as such are not listed.

## New tab in the current group

Press `Option+T` (`Alt+T` on Windows/Linux). The tab opens at the end of the group.
If the current tab isn't in a group, you get a regular new tab.

## Create a group from the current tab

Shortcut: `Option+C`
Leaving the name blank creates an unnamed group.

## Jump to an existing group

Shortcut: `Option+J`

## Collapse or expand all groups

Collapses every group in the current window. If every group is already collapsed, expands them all instead.
Google Chrome only allows four default shortcuts per extension. Please set one yourself at `chrome://extensions/shortcuts`.

## Install

1. Open `chrome://extensions` and turn on **Developer mode**.
2. Click **Load unpacked** and choose this folder.

Change the shortcuts at `chrome://extensions/shortcuts`.
