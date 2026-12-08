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

chrome.commands.onCommand.addListener((command, current) => {
    if (!current) return;
    if (command === 'new-tab-in-group') return openNewTab(current);
    if (command === 'create-group') return openPopup('create', current.windowId);
    if (command === 'focus-group') return openPopup('focus', current.windowId);
});
