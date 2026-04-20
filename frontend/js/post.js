// js/post.js

const urlParams = new URLSearchParams(window.location.search);
const postId = urlParams.get('id');
let currentUser = null;

document.addEventListener('DOMContentLoaded', async () => {
    await checkAuth();
    loadPost();
});

async function checkAuth() {
    const usernameDisplay = document.getElementById('username-display');
    const commentSection = document.getElementById('comment-form-section');

    try {
        const res = await API.getCurrentUser();
        if (res.ok) {
            currentUser = await res.json();
            if (usernameDisplay) {
                usernameDisplay.textContent = `Hello, ${currentUser.username}`;
            }
            return;
        }
    } catch (err) {
        // Falls through to the guest state below.
    }

    if (commentSection) {
        commentSection.innerHTML = '<p class="muted-copy">Please <a class="link-inline" href="login.html">log in</a> to join the discussion.</p>';
    }
}

async function loadPost() {
    const container = document.getElementById('post-content');
    const tagList = document.getElementById('tag-list');
    const readingTime = document.getElementById('reading-time');
    const commentCount = document.getElementById('comment-count');

    if (!container || !postId) {
        return;
    }

    container.innerHTML = '<div class="single-post"><p class="muted-copy">Loading article...</p></div>';

    const res = await API.getSinglePost(postId);
    if (!res.ok) {
        container.innerHTML = '<div class="single-post"><h1>Post not found</h1><p class="muted-copy">This article could not be loaded.</p></div>';
        return;
    }

    const post = await res.json();

    // Display Post
    container.innerHTML = `
        <article class="single-post">
            <p class="eyebrow">Featured story</p>
            <h1>${post.title}</h1>
            <p class="post-meta">
                By <strong>${post.author.username}</strong> 
                • ${new Date(post.created_at).toLocaleDateString()}
            </p>
            <div class="post-body">${escapeHtml(post.content).replaceAll('\n', '<br>')}</div>
            ${currentUser && currentUser.id === post.author.id ? `
                <div class="post-actions">
                    <button onclick="deletePost()" class="btn btn-danger">Delete Post</button>
                </div>
            ` : ''}
        </article>
    `;

    if (tagList) {
        const tags = buildTags(post);
        tagList.innerHTML = tags.map((tag) => `<span class="tag-chip">#${tag}</span>`).join('');
    }

    if (readingTime) {
        readingTime.textContent = `${estimateReadingTime(post.content)} min`;
    }

    if (commentCount) {
        commentCount.textContent = `${post.comments.length}`;
    }

    // Display Comments
    displayComments(post.comments);
}

function displayComments(comments) {
    const container = document.getElementById('comments-container');

    if (comments.length === 0) {
        container.innerHTML = '<p class="muted-copy">No comments yet. Be the first to start the conversation.</p>';
        return;
    }

    container.innerHTML = comments.map(comment => `
        <div class="comment-card">
            <p class="comment-meta">
                <strong>${comment.author.username}</strong> 
                • ${new Date(comment.created_at).toLocaleDateString()}
            </p>
            <p>${escapeHtml(comment.content)}</p>
            ${currentUser && currentUser.id === comment.author.id ? `
                <button onclick="deleteComment(${comment.id})" class="btn btn-sm btn-danger">Delete</button>
            ` : ''}
        </div>
    `).join('');
}

async function addComment() {
    const content = document.getElementById('comment-input').value;
    if (!content) return alert('Comment cannot be empty');

    const res = await API.addComment(postId, { content });
    if (res.ok) {
        document.getElementById('comment-input').value = '';
        loadPost();
    }
}

async function deletePost() {
    if (!confirm('Are you sure?')) return;
    const res = await API.deletePost(postId);
    if (res.ok) window.location.href = 'index.html';
}

async function deleteComment(commentId) {
    if (!confirm('Delete this comment?')) return;
    const res = await API.deleteComment(commentId);
    if (res.ok) loadPost();
}

function escapeHtml(value) {
    return String(value)
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#39;');
}

function buildTags(post) {
    const baseTags = ['blog', 'writing', 'editorial'];
    const titleTags = post.title
        .toLowerCase()
        .split(/[^a-z0-9]+/)
        .filter((word) => word.length > 3)
        .slice(0, 3);

    return [...new Set([...titleTags, ...baseTags])].slice(0, 5);
}

function estimateReadingTime(content) {
    const words = String(content).trim().split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.ceil(words / 200));
}