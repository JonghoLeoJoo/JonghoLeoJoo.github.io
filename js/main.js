/* ========================================
   Navigation
   ======================================== */
const navbar = document.getElementById('navbar');
const navToggle = document.getElementById('nav-toggle');
const navLinks = document.getElementById('nav-links');

// Scroll effect for navbar
if (navbar) {
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });
}

// Mobile menu toggle
if (navToggle) {
    navToggle.addEventListener('click', () => {
        navLinks.classList.toggle('open');
    });

    // Close menu when clicking a link
    navLinks.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            navLinks.classList.remove('open');
        });
    });
}

/* ========================================
   Scroll Animations (Intersection Observer)
   ======================================== */
const fadeElements = document.querySelectorAll('.fade-up');

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
        }
    });
}, {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
});

fadeElements.forEach(el => observer.observe(el));

/* ========================================
   Counter Animation
   ======================================== */
function animateCounters() {
    const counters = document.querySelectorAll('.stat-number[data-target]');
    counters.forEach(counter => {
        const target = parseInt(counter.getAttribute('data-target'));
        const duration = 1500;
        const start = performance.now();

        function update(now) {
            const elapsed = now - start;
            const progress = Math.min(elapsed / duration, 1);
            // Ease out cubic
            const eased = 1 - Math.pow(1 - progress, 3);
            counter.textContent = Math.round(target * eased);
            if (progress < 1) {
                requestAnimationFrame(update);
            }
        }
        requestAnimationFrame(update);
    });
}

// Trigger counters when hero stats are visible
const statsSection = document.querySelector('.hero-stats');
if (statsSection) {
    const statsObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                animateCounters();
                statsObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });
    statsObserver.observe(statsSection);
}

/* ========================================
   Project Filtering
   ======================================== */
const filterBtns = document.querySelectorAll('.filter-btn');
const projectCards = document.querySelectorAll('.project-card');

filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        const filter = btn.getAttribute('data-filter');

        // Update active state
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        // Filter cards
        projectCards.forEach(card => {
            const category = card.getAttribute('data-category');
            if (filter === 'all' || category === filter) {
                card.style.display = '';
                card.style.opacity = '0';
                card.style.transform = 'translateY(20px)';
                requestAnimationFrame(() => {
                    card.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
                    card.style.opacity = '1';
                    card.style.transform = 'translateY(0)';
                });
            } else {
                card.style.opacity = '0';
                card.style.transform = 'translateY(20px)';
                setTimeout(() => {
                    card.style.display = 'none';
                }, 300);
            }
        });
    });
});

/* ========================================
   Blog Post Loading
   ======================================== */

// Determine the base path for posts
function getBasePath() {
    const path = window.location.pathname;
    if (path.includes('/blog/')) {
        return '../posts/';
    }
    return 'posts/';
}

// Load blog posts on the homepage
const blogGrid = document.getElementById('blog-grid');
if (blogGrid) {
    fetch(getBasePath() + 'index.json')
        .then(res => res.json())
        .then(posts => {
            // Show only first 3 on homepage
            const isHomepage = !window.location.pathname.includes('/blog/');
            const displayPosts = isHomepage ? posts.slice(0, 3) : posts;

            displayPosts.forEach(post => {
                const card = document.createElement('a');
                card.href = (isHomepage ? 'blog/' : '') + 'post.html?slug=' + post.slug;
                card.className = 'blog-card fade-up';
                card.innerHTML = `
                    <div class="blog-card-meta">
                        <span class="blog-card-tag">${post.tag}</span>
                        <span>${post.date}</span>
                        <span>${post.readTime}</span>
                    </div>
                    <h3>${post.title}</h3>
                    <p>${post.excerpt}</p>
                    <span class="read-more">Read more <i class="fas fa-arrow-right"></i></span>
                `;
                blogGrid.appendChild(card);

                // Observe for animation
                observer.observe(card);
            });
        })
        .catch(err => {
            blogGrid.innerHTML = '<p style="color: var(--text-muted); text-align: center;">Blog posts coming soon.</p>';
        });
}

// Load blog list on the blog index page
const blogList = document.getElementById('blog-list');
if (blogList) {
    fetch(getBasePath() + 'index.json')
        .then(res => res.json())
        .then(posts => {
            posts.forEach(post => {
                const item = document.createElement('a');
                item.href = 'post.html?slug=' + post.slug;
                item.className = 'blog-list-item';
                item.innerHTML = `
                    <h2>${post.title}</h2>
                    <p>${post.excerpt}</p>
                    <div class="blog-card-meta">
                        <span class="blog-card-tag">${post.tag}</span>
                        <span>${post.date}</span>
                        <span>${post.readTime}</span>
                    </div>
                `;
                blogList.appendChild(item);
            });
        })
        .catch(err => {
            blogList.innerHTML = '<p style="color: var(--text-muted); text-align: center;">No posts found.</p>';
        });
}

// Load individual blog post
const postTitle = document.getElementById('post-title');
const postMeta = document.getElementById('post-meta');
const postContent = document.getElementById('post-content');

if (postTitle && postContent) {
    const params = new URLSearchParams(window.location.search);
    const slug = params.get('slug');

    if (slug) {
        // Load post metadata
        fetch(getBasePath() + 'index.json')
            .then(res => res.json())
            .then(posts => {
                const post = posts.find(p => p.slug === slug);
                if (post) {
                    postTitle.textContent = post.title;
                    document.getElementById('page-title').textContent = post.title + ' | Jongho Joo';
                    postMeta.innerHTML = `
                        <span class="blog-card-tag">${post.tag}</span>
                        <span>${post.date}</span>
                        <span>${post.readTime}</span>
                    `;
                }
            });

        // Load post content
        fetch(getBasePath() + slug + '.html')
            .then(res => {
                if (!res.ok) throw new Error('Post not found');
                return res.text();
            })
            .then(html => {
                postContent.innerHTML = html;
            })
            .catch(err => {
                postContent.innerHTML = `
                    <p>Post not found.</p>
                    <a href="index.html" class="post-back"><i class="fas fa-arrow-left"></i> Back to all posts</a>
                `;
            });
    }
}

/* ========================================
   Smooth scroll for anchor links
   ======================================== */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    });
});
