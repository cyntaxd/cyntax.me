// window system //
let topPopupZIndex = 9;
let gameWindowCount = 0;

function minimize(elmnt) {
    elmnt.classList.add('hidden');
}

function openApp(elmnt) {
    elmnt.classList.remove('hidden');
    elmnt.style.zIndex = ++topPopupZIndex;
}

// email //

function sendEmail() {
    window.open('mailto:cyntaxd@outlook.com');
}

// open close games //

function openGame(title, url) {
    if (!title) {
        throw new Error('A game title is required.');
    }

    if (!url) {
        throw new Error('A game URL is required.');
    }

    const template = document.getElementById('gamePopupTemplate');
    const gameElement = template?.content.firstElementChild?.cloneNode(true);

    if (!gameElement) {
        throw new Error('The game popup template is missing.');
    }

    const container = gameElement.querySelector('.gameContainer');
    const titleElement = gameElement.querySelector('.gameTitle');
    const sourceLink = gameElement.querySelector('.gameSourceLink');
    const iframe = document.createElement('iframe');

    iframe.src = url;
    iframe.title = title;
    iframe.allow = 'fullscreen';
    iframe.allowFullscreen = true;

    titleElement.textContent = title;
    gameElement.id = 'gameWindow-' + ++gameWindowCount;
    gameElement.dataset.gameTitle = title;

    sourceLink.href = url;
    sourceLink.textContent = new URL(url).hostname;
    sourceLink.title = url;

    container.replaceChildren(iframe);
    document.body.appendChild(gameElement);

    const offset = (gameWindowCount - 1) % 8 * 24;
    gameElement.style.left = 'calc(50% + ' + offset + 'px)';
    gameElement.style.top = 'calc(50% + ' + offset + 'px)';

    setupWindowDrag(gameElement);
    openApp(gameElement);
}

function closeGame(gameElement) {
    const container = gameElement.querySelector('.gameContainer');
    const iframe = container.querySelector('iframe');

    if (iframe) {
        iframe.src = 'about:blank';
    }

    gameElement.remove();
}

// tab system //

function setupWindowDrag(elmnt) {
    elmnt.onmousedown = function (e) {
        if (e.button !== 0 || e.target.closest("input, textarea, select, button, a")) return;

        e.preventDefault();
        var rect = elmnt.getBoundingClientRect();
        elmnt.style.left = rect.left + "px";
        elmnt.style.top = rect.top + "px";
        elmnt.style.transform = "none";

        var startX = e.clientX;
        var startY = e.clientY;

        document.onmousemove = function (e) {
            e.preventDefault();
            elmnt.style.left = Math.max(0, Math.min(document.documentElement.clientWidth - elmnt.offsetWidth,
                elmnt.offsetLeft + e.clientX - startX)) + "px";
            elmnt.style.top = Math.max(0, Math.min(document.documentElement.clientHeight - elmnt.offsetHeight,
                elmnt.offsetTop + e.clientY - startY)) + "px";
            startX = e.clientX;
            startY = e.clientY;
        };

        document.onmouseup = function () {
            document.onmousemove = null;
            document.onmouseup = null;
        };
    };
}

document.querySelectorAll('.window').forEach(setupWindowDrag);

const tabs = document.querySelectorAll('[data-tab]');
const panels = document.querySelectorAll('[data-page]');

tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
        tabs.forEach(function (item) {
            item.classList.remove('current');
        });
        
        panels.forEach(function (panel) {
            panel.classList.add('hidden');
        });

        tab.classList.add('current');

        document.querySelector('[data-page="' + tab.dataset.tab + '"]').classList.remove('hidden');
    });
});

// live commit version //

fetch('https://api.github.com/repos/cyntaxd/cyntax.me/commits/main')
    .then(function (response) {
        if (!response.ok) {
            throw new Error('GitHub commit request failed');
        }

        return response.json();
    })
    .then(function (commit) {
        const shortSha = commit.sha.slice(0, 7);
        commitText.textContent = shortSha;
        commitLink.href = 'https://github.com/cyntaxd/cyntax.me/commit/' + commit.sha;
    })
    .catch(function () {
        commitText.textContent = 'commit unavailable';
    });

// search bar //

document.addEventListener('mousedown', function (e) {
    if (!e.target.closest('input[type="search"]')) {
        document.querySelector('input[type="search"]:focus')?.blur();
    }
});

const mainSearch = document.getElementById('mainSearch');
const mainSearchResults = document.getElementById('mainSearchResults');
const mainPanels = document.querySelectorAll('#main [data-page]');
const searchChunks = [];

mainPanels.forEach(function (panel) {
    // Search each direct section of a page.
    panel.querySelectorAll(':scope > section').forEach(function (section) {
        searchChunks.push({
            panel: panel,
            element: section
        });
    });

    // Search individual project cards.
    panel.querySelectorAll('.project').forEach(function (project) {
        searchChunks.push({
            panel: panel,
            element: project
        });
    });
});

function getChunkText(chunk) {
    const clone = chunk.element.cloneNode(true);

    // A parent section should not duplicate its project-card text.
    clone.querySelectorAll('.project').forEach(function (project) {
        project.remove();
    });

    return clone.textContent
        .replace(/\s+/g, ' ')
        .trim();
}

function getChunkTitle(chunk) {
    const heading = chunk.element.querySelector('h1, h2, h3');

    return heading
        ? heading.textContent.trim()
        : chunk.panel.dataset.page;
}

function getPageName(panel) {
    const tab = document.querySelector(
        '#main [data-tab="' + panel.dataset.page + '"]'
    );

    return tab ? tab.textContent.trim() : panel.dataset.page;
}

function createHighlightedSnippet(text, terms) {
    const lowerText = text.toLowerCase();
    const firstMatch = terms.reduce(function (first, term) {
        const index = lowerText.indexOf(term);

        if (first === -1) return index;
        if (index === -1) return first;

        return Math.min(first, index);
    }, -1);

    const start = Math.max(0, firstMatch - 45);
    const end = Math.min(text.length, firstMatch + 95);

    const prefix = start > 0 ? '...' : '';
    const suffix = end < text.length ? '...' : '';

    const snippet = prefix +
        text.slice(start, end).trim() +
        suffix;

    const expression = new RegExp(
        '(' + terms.map(function (term) {
            return term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        }).join('|') + ')',
        'gi'
    );

    const fragment = document.createDocumentFragment();

    snippet.split(expression).forEach(function (part) {
        if (!part) return;

        const isMatch = terms.some(function (term) {
            return term.toLowerCase() === part.toLowerCase();
        });

        if (isMatch) {
            const mark = document.createElement('mark');
            mark.textContent = part;
            fragment.appendChild(mark);
        } else {
            fragment.appendChild(document.createTextNode(part));
        }
    });

    return fragment;
}

function closeSearchResults() {
    mainSearchResults.classList.add('hidden');
    mainSearchResults.replaceChildren();
    mainSearch.setAttribute('aria-expanded', 'false');
}

function activateSearchResult(chunk) {
    const tab = document.querySelector(
        '#main [data-tab="' + chunk.panel.dataset.page + '"]'
    );

    if (tab) {
        tab.click();
    }

    mainSearch.value = '';
    closeSearchResults();

    chunk.element.scrollIntoView({
        behavior: 'smooth',
        block: 'center'
    });
}

function renderSearchResults(query) {
    const terms = query
        .toLowerCase()
        .split(/\s+/)
        .filter(Boolean);

    if (!terms.length) {
        closeSearchResults();
        return;
    }

    const matches = searchChunks
        .map(function (chunk) {
            const text = getChunkText(chunk);
            const lowerText = text.toLowerCase();

            const allTermsMatch = terms.every(function (term) {
                return lowerText.includes(term);
            });

            if (!allTermsMatch) {
                return null;
            }

            const score = terms.reduce(function (total, term) {
                return total + lowerText.indexOf(term);
            }, 0);

            return {
                chunk: chunk,
                text: text,
                score: score
            };
        })
        .filter(Boolean)
        .sort(function (a, b) {
            return a.score - b.score;
        })
        .slice(0, 8);

    mainSearchResults.replaceChildren();

    if (!matches.length) {
        const empty = document.createElement('div');
        empty.className = 'search-empty';
        empty.textContent = 'no content found';
        mainSearchResults.appendChild(empty);
    } else {
        matches.forEach(function (match) {
            const button = document.createElement('button');
            const title = document.createElement('span');
            const page = document.createElement('span');
            const snippet = document.createElement('span');

            button.type = 'button';
            button.className = 'search-suggestion';
            button.setAttribute('role', 'option');

            button.addEventListener('click', function () {
                activateSearchResult(match.chunk);
            });

            title.className = 'search-suggestion-title';
            title.textContent = getChunkTitle(match.chunk);

            page.className = 'search-suggestion-page';
            page.textContent = getPageName(match.chunk.panel);

            snippet.className = 'search-suggestion-snippet';
            snippet.appendChild(
                createHighlightedSnippet(match.text, terms)
            );

            button.append(title, page, snippet);
            mainSearchResults.appendChild(button);
        });
    }

    mainSearchResults.classList.remove('hidden');
    mainSearch.setAttribute('aria-expanded', 'true');
}

mainSearch.addEventListener('input', function () {
    renderSearchResults(mainSearch.value.trim());
});

mainSearch.addEventListener('keydown', function (event) {
    const suggestions = Array.from(
        mainSearchResults.querySelectorAll('.search-suggestion')
    );

    const active = mainSearchResults.querySelector(
        '.search-suggestion.active'
    );

    if (event.key === 'Escape') {
        closeSearchResults();
        return;
    }

    if (!suggestions.length) return;

    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();

        let index = suggestions.indexOf(active);

        index += event.key === 'ArrowDown' ? 1 : -1;

        if (index < 0) {
            index = suggestions.length - 1;
        }

        if (index >= suggestions.length) {
            index = 0;
        }

        suggestions.forEach(function (suggestion) {
            suggestion.classList.toggle(
                'active',
                suggestion === suggestions[index]
            );
        });

        suggestions[index].focus();
    } else if (event.key === 'Enter' && active) {
        event.preventDefault();
        active.click();
    }
});

mainSearchResults.addEventListener('keydown', function (event) {
    const suggestions = Array.from(
        mainSearchResults.querySelectorAll('.search-suggestion')
    );

    const active = document.activeElement;
    const index = suggestions.indexOf(active);

    if (event.key === 'Escape') {
        closeSearchResults();
        mainSearch.focus();
    } else if (
        event.key === 'ArrowDown' ||
        event.key === 'ArrowUp'
    ) {
        event.preventDefault();

        let nextIndex = index +
            (event.key === 'ArrowDown' ? 1 : -1);

        if (nextIndex < 0) {
            nextIndex = suggestions.length - 1;
        }

        if (nextIndex >= suggestions.length) {
            nextIndex = 0;
        }

        suggestions[nextIndex].focus();
    } else if (event.key === 'Enter') {
        active.click();
    }
});

document.addEventListener('mousedown', function (event) {
    if (!event.target.closest('#main .search-cell')) {
        closeSearchResults();
    }
});