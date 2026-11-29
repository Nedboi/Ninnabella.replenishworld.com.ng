<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>OnDemand24</title>
    <link rel="stylesheet" href="style.css">
    <link rel="stylesheet" href="ondemand24-complete-ui-kit/css/ondemand24-components.css">
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
    <script src="https://maps.googleapis.com/maps/api/js?key=YOUR_GOOGLE_MAPS_API_KEY&libraries=places"></script>
    <style>
        body { font-family: 'Inter', sans-serif; margin: 0; background: #f8fafc; }
        .container { max-width: 100%; overflow-x: hidden; }
        .primary-purple { color: #6366f1; }
        .purple-gradient { background: linear-gradient(135deg, #6366f1, #a855f7); }
        .white { background: white; }
        .rounded { border-radius: 12px; }
        .shadow { box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1); }
        .text-dark { color: #1e293b; }
        .text-muted { color: #64748b; }

:root {
    --primary-purple: #6366f1;
    --purple-dark: #4f46e5;
    --pink-gradient: #ec4899;
    --text-dark: #1e293b;
    --text-muted: #64748b;
    --card-bg: #ffffff;
    --shadow-sm: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
    --shadow-md: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
    --border-radius: 12px;
    --carousel-card-width: 78%;
    --carousel-gap: 14px;
}

/* Remove icons from booking widget form fields */
#services-mode .form-field,
#taxi-mode .form-field {
    -webkit-appearance: none;
    -moz-appearance: none;
    appearance: none;
}

/* Remove datepicker arrow */
#services-mode input[type="date"],
#taxi-mode input[type="date"] {
    -webkit-appearance: none;
    -moz-appearance: none;
    appearance: none;
    padding-right: 0.75rem;
}

/* Remove location pin icon from autocomplete fields */
.location-autocomplete {
    background-image: none !important;
    background: transparent !important;
}

/* Remove default serif font for clean look */
#services-mode .form-field,
#taxi-mode .form-field {
    font-family: 'Inter', sans-serif;
    font-size: 1rem;
    padding: 0.75rem 1rem;
}

.carousel-track {
    display: flex;
    flex-wrap: nowrap;
    gap: var(--carousel-gap);
    overflow-x: auto;
    overflow-y: hidden;
    scroll-snap-type: x mandatory;
    -webkit-overflow-scrolling: touch;
    padding-bottom: 0.75rem;
    scrollbar-width: thin;
}

.carousel-track::-webkit-scrollbar { height: 4px; }

.carousel-track::-webkit-scrollbar-track { background: transparent; }

.carousel-track::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 2px; }

.carousel-card {
    flex: 0 0 var(--carousel-card-width);
    min-width: 0;
    max-width: var(--carousel-card-width);
    scroll-snap-align: start;
}

.image-container {
    width: 100%;
    overflow: hidden;
    border-radius: var(--border-radius);
    position: relative;
}

.image-container img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
}

.skeleton {
    background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
    background-size: 200% 100%;
    animation: shimmer 1.5s infinite;
    border-radius: 8px;
}

@keyframes shimmer {
    0% { background-position: 200% 0; }
    100% { background-position: -200% 0; }
}

.skeleton-card {
    flex: 0 0 var(--carousel-card-width);
    min-width: 0;
    max-width: var(--carousel-card-width);
    background: white;
    border-radius: var(--border-radius);
    overflow: hidden;
    box-shadow: var(--shadow-sm);
    display: flex;
    flex-direction: column;
}

.skeleton-image {
    width: 100%;
    height: 140px;
    background: #e5e7eb;
}

.skeleton-text {
    height: 16px;
    background: #e5e7eb;
    margin: 0.75rem;
    border-radius: 4px;
}

.skeleton-text.short { width: 60%; }
.skeleton-text.long { width: 100%; }

.service-card {
    flex: 0 0 var(--carousel-card-width);
    min-width: 0;
    max-width: var(--carousel-card-width);
    background: white;
    border-radius: var(--border-radius);
    overflow: hidden;
    box-shadow: var(--shadow-sm);
    display: flex;
    flex-direction: column;
    scroll-snap-align: start;
}

.service-image-container {
    width: 100%;
    height: 140px;
    border-radius: var(--border-radius) var(--border-radius) 0 0;
    overflow: hidden;
}

.service-image-container img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
}

.service-info {
    padding: 0.75rem;
    flex: 1;
}

.service-name {
    font-size: 0.875rem;
    font-weight: 600;
    color: #1e293b;
    margin-bottom: 0.25rem;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
}

.service-rating {
    display: flex;
    align-items: center;
    color: #f59e0b;
    font-size: 0.75rem;
    margin-bottom: 0.25rem;
}

.service-price {
    color: #6366f1;
    font-size: 0.875rem;
    font-weight: 700;
    margin-top: 0.25rem;
}

.spa-card {
    flex: 0 0 var(--carousel-card-width);
    min-width: 0;
    max-width: var(--carousel-card-width);
    background: white;
    border-radius: var(--border-radius);
    overflow: hidden;
    box-shadow: var(--shadow-sm);
    display: flex;
    flex-direction: column;
    scroll-snap-align: start;
}

.spa-image-container {
    width: 100%;
    height: 140px;
    border-radius: var(--border-radius) var(--border-radius) 0 0;
    overflow: hidden;
}

.spa-image-container img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
}

.spa-info {
    padding: 0.75rem;
    flex: 1;
}

.spa-name {
    font-size: 0.875rem;
    font-weight: 600;
    color: #1e293b;
    margin-bottom: 0.25rem;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
}

.spa-location {
    font-size: 0.7rem;
    color: #64748b;
    margin-bottom: 0.25rem;
    display: -webkit-box;
    -webkit-line-clamp: 1;
    -webkit-box-orient: vertical;
    overflow: hidden;
}

.spa-rating {
    color: #f59e0b;
    font-size: 0.75rem;
}

.masseuse-card {
    flex: 0 0 var(--carousel-card-width);
    min-width: 0;
    max-width: var(--carousel-card-width);
    background: white;
    border-radius: var(--border-radius);
    overflow: hidden;
    box-shadow: var(--shadow-sm);
    display: flex;
    flex-direction: column;
    scroll-snap-align: start;
}

.masseuse-image-container {
    width: 100%;
    height: 140px;
    border-radius: var(--border-radius) var(--border-radius) 0 0;
    overflow: hidden;
}

.masseuse-image-container img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
}

.masseuse-info {
    padding: 0.75rem;
    flex: 1;
}

.masseuse-name {
    font-size: 0.875rem;
    font-weight: 600;
    color: #1e293b;
    margin-bottom: 0.25rem;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
}

.masseuse-rating {
    color: #f59e0b;
    font-size: 0.75rem;
    margin-bottom: 0.25rem;
}

.masseuse-price {
    color: #6366f1;
    font-size: 0.875rem;
    font-weight: 700;
}

.ride-card {
    flex: 0 0 var(--carousel-card-width);
    min-width: 0;
    max-width: var(--carousel-card-width);
    background: white;
    border-radius: var(--border-radius);
    overflow: hidden;
    box-shadow: var(--shadow-sm);
    display: flex;
    flex-direction: column;
    scroll-snap-align: start;
}

.ride-image-container {
    width: 100%;
    height: 100px;
    border-radius: var(--border-radius) var(--border-radius) 0 0;
    overflow: hidden;
}

.ride-image-container img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
}

.ride-info {
    padding: 0.75rem;
}

.ride-name {
    font-size: 0.875rem;
    font-weight: 600;
    color: #1e293b;
    margin-bottom: 0.25rem;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

.ride-fare {
    color: #6366f1;
    font-size: 0.875rem;
    font-weight: 700;
}

.hero-section {
    position: relative;
    background-size: cover;
    background-position: center;
    height: 400px;
    margin: -2rem -2rem 2rem;
    border-radius: 20px 20px 0 0;
    overflow: hidden;
}

.hero-image { width: 100%; height: 100%; object-fit: cover; }

.hero-overlay {
    position: absolute;
    inset: 0;
    background: linear-gradient(to top, rgba(0, 0, 0, 0.4) 0%, transparent 50%);
}

.hero-content {
    position: relative;
    padding: 2rem;
    max-width: 600px;
}

.hero-headline {
    font-size: 2.25rem;
    font-weight: 700;
    color: white;
    margin-bottom: 1rem;
    line-height: 1.2;
}

.hero-subhead {
    font-size: 1rem;
    color: #cbd5e1;
    margin-bottom: 1.5rem;
    </style>
</head>

<body>
<div class="container">
        <!-- Stories Section -->
<section class="stories-section">
    <h2 class="section-heading">Stories</h2>
    <p class="section-subheading">Real experiences. Real people.</p>
    <a href="#" class="see-all">See all →</a>
    
    <div class="stories-row" id="stories-row">
        <div class="story-item unseen" onclick="viewStory('add')">
            <img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop" alt="Add Story" class="story-avatar">
            <span class="story-label">Add Story</span>
        </div>
        <div class="story-item unseen" onclick="viewStory('spa-vibes')">
            <img src="https://picsum.photos/seed/spa-vibes/100" alt="Spa Vibes" class="story-avatar">
            <span class="story-label">Spa Vibes</span>
        </div>
        <div class="story-item" onclick="viewStory('relax-time')">
            <img src="https://picsum.photos/seed/relax-time/100" alt="Relax Time" class="story-avatar">
            <span class="story-label">Relax Time</span>
        </div>
    </div>
</section>

<!-- Spa Services Section -->
<section class="spa-services-section">
    <h2 class="section-heading">Spa Services</h2>
    <a href="#" class="see-all">See all →</a>
    
    <div class="services-carousel carousel-track" id="services-carousel">
    </div>
</section>

<!-- Booking Widget -->
<div class="booking-widget">
    <div class="mode-selector">
        <button class="mode-btn active" onclick="setMode('services')">Services</button>
        <button class="mode-btn inactive" onclick="setMode('taxi')">Taxi</button>
    </div>

    <div id="services-mode">
        <div class="form-group">
            <label class="form-label" for="service-search">What service are you looking for?</label>
            <input type="text" class="form-field" id="service-search" placeholder="Massage, facial, etc.">
        </div>
        <div class="form-group">
            <label class="form-label" for="location-input">Enter your location</label>
            <input type="text" class="form-field location-autocomplete" id="location-input" value="Lagos" readonly>
        </div>
        <div class="form-group">
            <label class="form-label" for="date-select">Select date</label>
            <input type="date" class="form-field" id="date-select">
        </div>
        <div class="form-group">
            <label class="form-label" for="time-select">Select time</label>
            <input type="time" class="form-field" id="time-select">
        </div>
        <button class="cta-button" onclick="searchServices()">Search</button>
    </div>

    <div id="taxi-mode" style="display: none;">
        <div class="form-group">
            <label class="form-label" for="taxi-pickup">Pickup location</label>
            <input type="text" class="form-field location-autocomplete" id="taxi-pickup" placeholder="Current location">
        </div>
        <div class="form-group">
            <label class="form-label" for="taxi-destination">Destination</label>
            <input type="text" class="form-field" id="taxi-destination" placeholder="Where are you going?">
        </div>
        <div class="form-group">
            <label class="form-label" for="taxi-date">Date</label>
            <input type="date" class="form-field" id="taxi-date">
        </div>
        <div class="form-group">
            <label class="form-label" for="taxi-time">Time</label>
            <input type="time" class="form-field" id="taxi-time">
        </div>
        <div class="form-group">
            <label class="form-label">
                <input type="checkbox" id="immediate-ride"> Now
            </label>
        </div>
        <button class="cta-button" onclick="findRide()">Find ride</button>
    </div>
</div>
    </div>
</section>

<!-- Spa Directory Section -->
<section class="spa-directory-section">
    <h2 class="section-heading">Spa</h2>
    <a href="#" class="see-all">See all →</a>
    
    <div class="services-carousel" id="spa-carousel">
        <div class="spa-card">
            <img src="https://picsum.photos/seed/wellness-spa/400/300" alt="The Wellness Spa" class="spa-image">
            <div class="spa-info">
                <div class="spa-name">The Wellness Spa</div>
                <div class="spa-location">Lekki, Lagos</div>
                <div class="spa-rating">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" y1="9" x2="9.01" y2="9"/></svg>
                    4.8 (156)
                </div>
            </div>
        </div>
        <div class="spa-card">
            <img src="https://picsum.photos/seed/serenity-ws/400/300" alt="Serenity Wellness Spa" class="spa-image">
            <div class="spa-info">
                <div class="spa-name">Serenity Wellness Spa</div>
                <div class="spa-location">Victoria Island, Lagos</div>
                <div class="spa-rating">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" y1="9" x2="9.01" y2="9"/></svg>
                    4.9 (234)
                </div>
            </div>
        </div>
        <div class="spa-card">
            <img src="https://picsum.photos/seed/pure-relax/400/300" alt="Pure Relax Spa" class="spa-image">
            <div class="spa-info">
                <div class="spa-name">Pure Relax Spa</div>
                <div class="spa-location">Ikeja, Lagos</div>
                <div class="spa-rating">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" y1="9" x2="9.01" y2="9"/></svg>
                    4.7 (128)
                </div>
            </div>
        </div>
    </div>
</section>

<!-- Masseuses Section -->
<section class="masseuses-section">
    <h2 class="section-heading">Masseuses</h2>
    <a href="#" class="see-all">See all →</a>
    
    <div class="services-carousel" id="masseuses-carousel">
        <div class="masseuse-card">
            <img src="https://picsum.photos/seed/amara/400/400" alt="Amara Bliss" class="masseuse-image">
            <div class="masseuse-info">
                <div class="masseuse-name">Amara Bliss</div>
                <div class="masseuse-rating">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" y1="9" x2="9.01" y2="9"/></svg>
                    4.9 (342)
                </div>
                <div class="masseuse-price">₦8,000</div>
            </div>
        </div>
        <div class="masseuse-card">
            <img src="https://picsum.photos/seed/chioma/400/400" alt="Chioma Care" class="masseuse-image">
            <div class="masseuse-info">
                <div class="masseuse-name">Chioma Care</div>
                <div class="masseuse-rating">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" y1="9" x2="9.01" y2="9"/></svg>
                    4.8 (289)
                </div>
                <div class="masseuse-price">₦7,500</div>
            </div>
        </div>
        <div class="masseuse-card">
            <img src="https://picsum.photos/seed/peace/400/400" alt="Peace Massage" class="masseuse-image">
            <div class="masseuse-info">
                <div class="masseuse-name">Peace Massage</div>
                <div class="masseuse-rating">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" y1="9" x2="9.01" y2="9"/></svg>
                    4.7 (198)
                </div>
                <div class="masseuse-price">₦9,000</div>
            </div>
        </div>
    </div>
</section>

<!-- Trending Rides Section -->
<section class="trending-rides-section">
    <h2 class="section-heading">Trending Rides</h2>
    <a href="#" class="see-all">See all →</a>
    
    <div class="services-carousel" id="rides-carousel">
        <div class="ride-card">
            <img src="https://picsum.photos/seed/corolla/400/200" alt="Toyota Corolla" class="ride-image">
            <div class="ride-info">
                <div class="ride-name">Toyota Corolla</div>
                <div class="ride-fare">₦2,500</div>
            </div>
        </div>
        <div class="ride-card">
            <img src="https://picsum.photos/seed/highlander/400/200" alt="Toyota Highlander" class="ride-image">
            <div class="ride-info">
                <div class="ride-name">Toyota Highlander</div>
                <div class="ride-fare">₦4,000</div>
            </div>
        </div>
        <div class="ride-card">
            <img src="https://picsum.photos/seed/accord/400/200" alt="Honda Accord" class="ride-image">
            <div class="ride-info">
                <div class="ride-name">Honda Accord</div>
                <div class="ride-fare">₦3,000</div>
            </div>
        </div>
    </div>
</section>

<!-- API Integration: Stories -->
<script>
        async function fetchStories() {
            try {
                const response = await fetch('/api/stories');
                const data = await response.json();
                return data.stories || [];
            } catch (e) {
                return [];
            }
        }
    </script>
<!-- API Integration: Spa Services -->
<script>
        async function fetchSpaServices() {
            try {
                const response = await fetch('/rest/massage-services');
                const data = await response.json();
                return data.data || data.services || [];
            } catch (e) {
                console.error('Spa Services API error:', e);
                return [];
            }
        }
    </script>

    <!-- API Integration: Spa Directory -->
    <script>
        async function fetchSpaDirectory() {
            try {
                const response = await fetch('/rest/services?category_id=spa');
                const data = await response.json();
                return data.data || data.services || [];
            } catch (e) {
                console.error('Spa Directory API error:', e);
                return [];
            }
        }
    </script>

    <!-- API Integration: Masseuses -->
    <script>
        async function fetchMasseuses() {
            try {
                const response = await fetch('/rest/masters');
                const data = await response.json();
                return data.data || data.masters || [];
            } catch (e) {
                console.error('Masseuses API error:', e);
                return [];
            }
        }
    </script>

    <!-- API Integration: Trending Rides -->
    <script>
        async function fetchTrendingRides() {
            try {
                const response = await fetch('/rest/rides/paginate');
                const data = await response.json();
                return data.data || data.rides || [];
            } catch (e) {
                console.error('Trending Rides API error:', e);
                return [];
            }
        }
    <script>
        document.addEventListener('DOMContentLoaded', async function() {
            setMode('services');
            showSkeletons();
            showSkeletons();
            
            try {
                const [stories, spaServices, spaDirectory, masseuses, trendingRides] = await Promise.all([
                    fetchStories(),
                    fetchSpaServices(),
                    fetchSpaDirectory(),
                    fetchMasseuses(),
                    fetchTrendingRides()
                ]);
                
                // Populate stories
            const storiesRow = document.getElementById('stories-row');
            if (storiesRow) {
                storiesRow.innerHTML = stories.map(story => `
                    <div class="story-item ${story.unseen ? 'unseen' : ''}" onclick="viewStory('${story.id}')">
                        <img src="${story.imageUrl || (story.id === 'add' 
                            ? 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop' 
                            : 'https://picsum.photos/seed/' + story.id + '/100' ) }" 
                             alt="${story.title}" class="story-avatar">
                        <span class="story-label">${story.title}</span>
                    </div>
                `).join('');
            }
            
            // Populate spa services
            const servicesCarousel = document.getElementById('services-carousel');
            if (servicesCarousel && spaServices.length > 0) {
                servicesCarousel.innerHTML = spaServices.map(service => `
                    <div class="service-card">
                        <div class="service-image-container">
                            <img src="${service.img || 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=300&fit=crop'}" alt="${service.translation?.name || service.name || 'Spa Service'}">
                        </div>
                        <div class="service-info">
                            <div class="service-name">${service.translation?.name || service.name || 'Spa Service'}</div>
                            <div class="service-rating">
                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" y1="9" x2="9.01" y2="9"/></svg>
                                ${service.rating} (${service.reviews})
                            </div>
                            <div class="service-price">₦${service.min_price || service.price || 0}</div>
                        </div>
                    </div>
                `).join('');
            }
            
            // Populate spa directory
            const spaCarousel = document.getElementById('spa-carousel');
            if (spaCarousel) {
                if (spaDirectory.length > 0) {
                spaCarousel.innerHTML = spaDirectory.map(spa => `
                    <div class="spa-card">
                        <div class="spa-image-container">
                            <img src="${spa.img || 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=300&fit=crop'}" alt="${spa.name || 'Spa'}">
                        <div class="spa-info">
                            <div class="spa-name">${spa.name}</div>
                            <div class="spa-location">${spa.location}</div>
                            <div class="spa-rating">
                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" y1="9" x2="9.01" y2="9"/></svg>
                                ${spa.rating} (${spa.reviews})
                            </div>
                        </div>
                    </div>
                `).join('');
            } else {
                spaCarousel.innerHTML = '<div style="color:#64748b;font-size:0.875rem;padding:1rem;text-align:center">No spas available in your area.</div>';
            }
            
            // Populate masseuses
            const masseusesCarousel = document.getElementById('masseuses-carousel');
            if (masseusesCarousel) {
                if (masseuses.length > 0) {
                masseusesCarousel.innerHTML = masseuses.map(masseuse => `
                    <div class="masseuse-card">
                        <div class="masseuse-image-container">
                            <img src="${masseuse.img || 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=300&fit=crop'}" alt="${masseuse.name || 'Masseuse'}">
                        <div class="masseuse-info">
                            <div class="masseuse-name">${masseuse.name}</div>
                            <div class="masseuse-rating">
                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" y1="9" x2="9.01" y2="9"/></svg>
                                ${masseuse.rating} (${masseuse.reviews})
                            </div>
                            <div class="masseuse-price">₦${masseuse.price}</div>
                        </div>
                    </div>
                `).join('');
            } else {
                masseusesCarousel.innerHTML = '<div style="color:#64748b;font-size:0.875rem;padding:1rem;text-align:center">No masseuses available in this location yet.</div>';
            }
            
            // Populate trending rides
            const ridesCarousel = document.getElementById('rides-carousel');
            if (ridesCarousel) {
                if (trendingRides.length > 0) {
                ridesCarousel.innerHTML = trendingRides.map(ride => `
                    <div class="ride-card">
                        <div class="ride-image-container">
                            <img src="${ride.img || 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=300&fit=crop'}" alt="${ride.name || 'Vehicle'}">
                        <div class="ride-info">
                            <div class="ride-name">${ride.name}</div>
                            <div class="ride-fare">₦${ride.fare}</div>
                        </div>
                    </div>
                `).join('');
            } else {
                ridesCarousel.innerHTML = '<div style="color:#64748b;font-size:0.875rem;padding:1rem;text-align:center">No rides available.</div>';
            }
            
            initCarousels();
            } catch (error) {
                console.error('Error loading homepage data:', error);
                document.getElementById('services-carousel').innerHTML = '<div style="color:#ef4444;font-size:0.875rem;padding:1rem;text-align:center">Failed to load spa services.</div>';
                document.getElementById('spa-carousel').innerHTML = '<div style="color:#ef4444;font-size:0.875rem;padding:1rem;text-align:center">Failed to load spa directory.</div>';
                document.getElementById('masseuses-carousel').innerHTML = '<div style="color:#ef4444;font-size:0.875rem;padding:1rem;text-align:center">Failed to load masseuses.</div>';
                document.getElementById('rides-carousel').innerHTML = '<div style="color:#ef4444;font-size:0.875rem;padding:1rem;text-align:center">Failed to load trending rides.</div>';
            }
        });
        
        // Google Maps Integration
        let geocoder = null;
        let autocomplete = null;

        function initGoogleMaps() {
            if (typeof google === 'undefined') {
                console.warn('Google Maps API not loaded');
                return;
            }
            geocoder = new google.maps.Geocoder();
            
            // Initialize autocomplete for location fields
            const locationFields = document.querySelectorAll('.location-autocomplete');
            locationFields.forEach(field => {
                autocomplete = new google.maps.places.Autocomplete(field);
                autocomplete.setTypes(['(cities)']);
                autocomplete.addListener('place_changed', function() {
                    const place = autocomplete.getPlace();
                    if (place) {
                        document.getElementById('location-input').value = place.name;
                    }
                });
            });
        }

        // Initialize on DOM ready
        document.addEventListener('DOMContentLoaded', function() {
            if (typeof google !== 'undefined') {
                initGoogleMaps();
            } else {
                const checkGoogleMaps = setInterval(() => {
                    if (typeof google !== 'undefined') {
                        clearInterval(checkGoogleMaps);
                        initGoogleMaps();
                    }
                }, 100);
            }
        });

</body>
</html>