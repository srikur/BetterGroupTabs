const COLORS = {
    grey: '#80868b',
    blue: '#1a73e8',
    red: '#d93025',
    yellow: '#f9ab00',
    green: '#188038',
    pink: '#d01884',
    purple: '#9334e6',
    cyan: '#12a4af',
    orange: '#fa903e',
};

const PROMPTS = { move: 'Move to group', create: 'New group name', focus: 'Jump to group' };
const mode = new URLSearchParams(location.search).get('mode') ?? 'move';

const input = document.getElementById('filter');
const list = document.getElementById('groups');
const message = document.getElementById('message');

let groups = [];
let visible = [];
let selected = 0;
let busy = false;

async function loadGroups() {
    const [current, windows, allGroups] = await Promise.all([
        chrome.windows.getCurrent(),
        chrome.windows.getAll({ populate: true, windowTypes: ['normal'] }),
        chrome.tabGroups.query({}),
    ]);
    const byId = new Map(allGroups.map((group) => [group.id, group]));
    const tabs = windows
        .filter((win) => win.incognito === current.incognito)
        .sort((a, b) => (b.id === current.id) - (a.id === current.id))
        .flatMap((win) => win.tabs);

    const found = new Map();
    for (const tab of tabs) {
        const group = byId.get(tab.groupId);
        if (!group) continue;
        const entry = found.get(group.id) ?? {
            id: group.id,
            title: group.title ?? '',
            color: COLORS[group.color] ?? COLORS.grey,
            otherWindow: group.windowId !== current.id,
            tabs: 0,
            lastTab: tab,
        };
        entry.tabs += 1;
        if (tab.lastAccessed > entry.lastTab.lastAccessed) entry.lastTab = tab;
        found.set(group.id, entry);
    }
    return [...found.values()];
}

const label = (group) =>
    group.title || `Unnamed (${group.tabs} ${group.tabs === 1 ? 'tab' : 'tabs'})`;

function span(className, text = '') {
    const el = document.createElement('span');
    el.className = className;
    el.textContent = text;
    return el;
}

function showMessage(text) {
    message.textContent = text;
    message.hidden = !text;
}

function select(index) {
    selected = index;
    [...list.children].forEach((row, i) => row.setAttribute('aria-selected', String(i === index)));
    const row = list.children[index];
    if (row) {
        input.setAttribute('aria-activedescendant', row.id);
        row.scrollIntoView({ block: 'nearest' });
    } else {
        input.removeAttribute('aria-activedescendant');
    }
}

function render() {
    const query = input.value.trim().toLowerCase();
    visible = groups.filter((group) => label(group).toLowerCase().includes(query));
    list.replaceChildren(
        ...visible.map((group, i) => {
            const row = document.createElement('li');
            row.id = `group-${group.id}`;
            row.setAttribute('role', 'option');
            const dot = span('dot');
            dot.style.background = group.color;
            row.append(
                dot,
                span('name', label(group)),
                span('detail', group.otherWindow ? 'other window' : ''),
                span('key', !query && i < 9 ? String(i + 1) : ''),
            );
            row.addEventListener('mousemove', () => {
                if (selected !== i) select(i);
            });
            row.addEventListener('click', () => choose(group));
            return row;
        }),
    );
    select(0);
    if (!groups.length) showMessage('You have no open tab groups.');
    else showMessage(visible.length ? '' : 'No matching groups.');
}

async function selectedTabIds() {
    const tabs = await chrome.tabs.query({ highlighted: true, currentWindow: true });
    return tabs.map((tab) => tab.id);
}

async function moveToGroup(group) {
    await chrome.tabs.group({ groupId: group.id, tabIds: await selectedTabIds() });
}

async function focusGroup({ lastTab }) {
    await chrome.tabs.update(lastTab.id, { active: true });
    await chrome.windows.update(lastTab.windowId, { focused: true });
}

async function createGroup() {
    const title = input.value.trim();
    const groupId = await chrome.tabs.group({ tabIds: await selectedTabIds() });
    await chrome.tabGroups.update(groupId, { title });
}

async function run(action) {
    if (busy) return;
    busy = true;
    try {
        await action();
        window.close();
    } catch (error) {
        showMessage(`Something went wrong: ${error.message}`);
    } finally {
        busy = false;
    }
}

function choose(group) {
    if (group) run(() => (mode === 'focus' ? focusGroup(group) : moveToGroup(group)));
}

document.title = PROMPTS[mode];
input.placeholder = `${PROMPTS[mode]}…`;
input.setAttribute('aria-label', PROMPTS[mode]);
if (mode === 'create') {
    list.hidden = true;
    input.setAttribute('role', 'textbox');
    input.removeAttribute('aria-expanded');
    input.removeAttribute('aria-controls');
} else {
    input.addEventListener('input', render);
}
document.addEventListener('keydown', (event) => {
    if (event.isComposing) return;
    const plain = !event.metaKey && !event.ctrlKey && !event.altKey;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        const step = event.key === 'ArrowDown' ? 1 : -1;
        if (visible.length) select((selected + step + visible.length) % visible.length);
    } else if (event.key === 'Enter') {
        event.preventDefault();
        if (mode === 'create') run(createGroup);
        else choose(visible[selected]);
    } else if (plain && !input.value && /^[1-9]$/.test(event.key) && visible[event.key - 1]) {
        event.preventDefault();
        choose(visible[event.key - 1]);
    }
});

try {
    if (mode !== 'create') {
        groups = await loadGroups();
        render();
    }
} catch (error) {
    showMessage(`Couldn't load groups: ${error.message}`);
}
