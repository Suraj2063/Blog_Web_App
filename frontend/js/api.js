// js/api.js

const BASE_URL = 'http://127.0.0.1:8000/api';

function getCookie(name) {
    const cookies = document.cookie ? document.cookie.split('; ') : [];

    for (const cookie of cookies) {
        const [cookieName, ...rest] = cookie.split('=');
        if (cookieName === name) {
            return decodeURIComponent(rest.join('='));
        }
    }

    return null;
}

function buildHeaders(extraHeaders = {}, includeCsrf = false) {
    const headers = { ...extraHeaders };

    if (includeCsrf) {
        const csrfToken = getCookie('csrftoken');
        if (csrfToken) {
            headers['X-CSRFToken'] = csrfToken;
        }
    }

    return headers;
}

function request(url, options = {}) {
    return fetch(url, {
        credentials: 'include',
        ...options,
        headers: buildHeaders(options.headers || {}, options.method && !['GET', 'HEAD', 'OPTIONS', 'TRACE'].includes(options.method.toUpperCase()))
    });
}

const API = {
    // Posts
    getAllPosts: () => request(`${BASE_URL}/blog/posts/`),
    getSinglePost: (id) => request(`${BASE_URL}/blog/posts/${id}/`),
    
    createPost: (data) => request(`${BASE_URL}/blog/posts/create/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    }),

    deletePost: (id) => request(`${BASE_URL}/blog/posts/${id}/delete/`, {
        method: 'DELETE',
    }),

    deleteComment: (commentId) => request(`${BASE_URL}/blog/comments/${commentId}/delete/`, {
        method: 'DELETE',
    }),

    // Comments
    addComment: (postId, data) => request(`${BASE_URL}/blog/posts/${postId}/comment/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    }),

    // Auth
    register: (data) => request(`${BASE_URL}/users/register/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    }),

    login: (data) => request(`${BASE_URL}/users/login/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    }),

    logout: () => request(`${BASE_URL}/users/logout/`, {
        method: 'POST',
    }),

    getCurrentUser: () => request(`${BASE_URL}/users/me/`)
};