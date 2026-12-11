async function openNewTab(current) {
    const tab = await chrome.tabs.create({ windowId: current.windowId });
    if (current.groupId !== chrome.tabGroups.TAB_GROUP_ID_NONE) {
        await chrome.tabs.group({ groupId: current.groupId, tabIds: [tab.id] });
    }
}

async function openPopup(mode, windowId) {
    await chrome.action.setPopup({ popup: `popup.html?mode=${mode}` });
    try {
        await chrome.action.openPopup({ windowId });
    } finally {
        await chrome.action.setPopup({ popup: 'popup.html' });
    }
}

async function toggleGroups(current) {
    const groups = await chrome.tabGroups.query({ windowId: current.windowId });
    const collapsed = groups.some((group) => !group.collapsed);
    const targets = groups.filter((group) => group.collapsed !== collapsed);
    targets.sort((a, b) => (a.id === current.groupId) - (b.id === current.groupId));
    for (const group of targets) {
        await chrome.tabGroups.update(group.id, { collapsed });
    }
}

chrome.commands.onCommand.addListener((command, current) => {
    if (!current) return;
    if (command === 'new-tab-in-group') return openNewTab(current);
    if (command === 'create-group') return openPopup('create', current.windowId);
    if (command === 'focus-group') return openPopup('focus', current.windowId);
    if (command === 'collapse-groups') return toggleGroups(current);
});
