const starterPosts = [
    {
        id: 'starter-1',
        title: 'Building a blog people actually want to read',
        author: { username: 'Editorial Desk' },
        created_at: '2026-04-12T08:00:00Z',
        content: 'A good home page needs hierarchy, contrast, and a few strong editorial details. This starter post shows the layout even before real content arrives.',
        comments_count: 18
    },
    {
        id: 'starter-2',
        title: 'Small interface changes that make a big difference',
        author: { username: 'Maya Chen' },
        created_at: '2026-04-10T09:30:00Z',
        content: 'Spacing, better typography, and calmer color choices instantly make the app feel more complete. The goal is to make the content feel worth opening.',
        comments_count: 11
    },
    {
        id: 'starter-3',
        title: 'What readers notice before they read a word',
        author: { username: 'Nico Alvarez' },
        created_at: '2026-04-08T14:45:00Z',
        content: 'Readers notice structure first. A bold headline, a clean visual rhythm, and an obvious path to the next action all matter before the first paragraph loads.',
        comments_count: 7
    }
];

const featuredTopics = [
    {
        badge: '01',
        title: 'Editorial layout',
        description: 'A wider hero, stronger typography, and better spacing make the app feel like a real publication.'
    },
    {
        badge: '02',
        title: 'Readable content',
        description: 'Article cards, line length, and calmer color contrast make the feed easier to scan.'
    },
    {
        badge: '03',
        title: 'Polished interactions',
        description: 'Buttons, forms, and comments now share one visual language across the app.'
    },
    {
        badge: '04',
        title: 'Static fallback data',
        description: 'The home page still looks full even when the backend has no posts yet.'
    }
];

document.addEventListener('DOMContentLoaded', async () => {
    renderHeroPanels();
    await checkAuth();
    await loadPosts();
});

function renderHeroPanels() {
    const topicsContainer = document.getElementById('featured-topics');
    const statsContainer = document.getElementById('home-stats');

    if (topicsContainer) {
        topicsContainer.innerHTML = featuredTopics.map((topic) => `
            <article class="topic-card">
                <span class="topic-badge">${topic.badge}</span>
                <h3>${topic.title}</h3>
                <p>${topic.description}</p>
            </article>
        `).join('');
    }

    if (statsContainer) {
        statsContainer.innerHTML = [
            { value: '24k', label: 'monthly reads' },
            { value: '148', label: 'published stories' },
            { value: '92%', label: 'reader satisfaction' }
        ].map((stat) => `
            <div class="stat-card">
                <div class="stat-value">${stat.value}</div>
                <div class="stat-label">${stat.label}</div>
            </div>
        `).join('');
    }
}

async function checkAuth() {
    const usernameDisplay = document.getElementById('username-display');
    const loginLink = document.getElementById('login-link');
    const registerLink = document.getElementById('register-link');
    const logoutBtn = document.getElementById('logout-btn');
    const createLink = document.getElementById('create-link');

    if (!usernameDisplay || !loginLink || !registerLink || !logoutBtn || !createLink) {
        return;
    }

    try {
        const res = await API.getCurrentUser();
        if (!res.ok) {
            return;
        }

        const user = await res.json();
        usernameDisplay.textContent = `Hello, ${user.username}`;
        loginLink.style.display = 'none';
        registerLink.style.display = 'none';
        logoutBtn.style.display = 'inline-flex';
        createLink.style.display = 'inline-flex';

        logoutBtn.addEventListener('click', async () => {
            await API.logout();
            window.location.reload();
        });
    } catch (err) {
        console.log('Not logged in');
    }
}

function getStarterPostHtml(post) {
    return `
        <div class="post-card" onclick="window.location.href='post.html?id=${post.id}'">
            <h2>${escapeHtml(post.title)}</h2>
            <p class="post-meta">By ${escapeHtml(post.author.username)} • ${new Date(post.created_at).toLocaleDateString()}</p>
            <p class="post-excerpt">${escapeHtml(post.content.substring(0, 150))}${post.content.length > 150 ? '...' : ''}</p>
            <div class="post-footer">
                <span>💬 ${post.comments_count} comments</span>
                <span class="read-more">Read more →</span>
            </div>
        </div>
    `;
}

async function loadPosts() {
    const container = document.getElementById('posts-container');

    if (!container) {
        return;
    }

    container.innerHTML = '<div class="post-card"><p class="muted-copy">Loading stories...</p></div>';

    try {
        const res = await API.getAllPosts();
        if (!res.ok) {
            throw new Error('Unable to load posts');
        }

        const posts = await res.json();
        const feed = posts.length > 0 ? posts : starterPosts;

        container.innerHTML = feed.map((post) => getStarterPostHtml(post)).join('');

        if (posts.length === 0) {
            container.insertAdjacentHTML('beforebegin', '<div class="mini-stat"><strong>Starter content</strong><span>These examples keep the page polished until real posts arrive.</span></div>');
        }
    } catch (err) {
        console.error('Error loading posts:', err);
        container.innerHTML = starterPosts.map((post) => getStarterPostHtml(post)).join('');
        container.insertAdjacentHTML('beforebegin', '<div class="mini-stat"><strong>Offline preview</strong><span>Showing static sample posts because the feed is unavailable.</span></div>');
    }
}

function escapeHtml(value) {
    return String(value)
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#39;');
}