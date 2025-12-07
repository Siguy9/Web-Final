document.addEventListener('DOMContentLoaded', function() {
    
    const albumCoverArt = document.getElementById("albumCoverArt");
    const trackTitle = document.getElementById("trackTitle");
    const artist = document.getElementById("artist");

    if (!trackTitle || !artist) {
        console.error("Media script error: Could not find HTML elements (trackTitle or artist). Check your index.html IDs.");
        return; 
    }

    // ----------------------------------------------------------------------
    

    // Called when title/artist/album info changes
    function wallpaperMediaPropertiesListener(event) {
        
        trackTitle.textContent = event.title || "No Media Playing";
        artist.textContent = event.artist || " "; 
        
        // Log the event to the console for debugging confirmation
        console.log("Media Properties Received:", event.title, "by", event.artist);
    }
    
    // Called when album art changes
    function wallpaperMediaThumbnailListener(event) {
        if (albumCoverArt) {
            albumCoverArt.src = event.thumbnail;
        }

        const boxElement = document.querySelector('.box');
        if (boxElement) {
            boxElement.style.backgroundColor = event.primaryColor;
        }

        // Set text color
        trackTitle.style.color = event.textColor;
        artist.style.color = event.textColor;
    }
    
    function wallpaperMediaStatusListener(event) {
        console.log("Media integration enabled:", event.enabled);
    }
    
    
    function wallpaperMediaPlaybackListener(event) {
        console.log("Playback state:", event.state);
    }
    function wallpaperMediaTimelineListener(event) {
    }

    // ----------------------------------------------------------------------
    
    if (window.wallpaperRegisterMediaPropertiesListener) {
        window.wallpaperRegisterMediaPropertiesListener(wallpaperMediaPropertiesListener);
    }

    if (window.wallpaperRegisterMediaThumbnailListener) {
        window.wallpaperRegisterMediaThumbnailListener(wallpaperMediaThumbnailListener);
    }

    if (window.wallpaperRegisterMediaStatusListener) {
        window.wallpaperRegisterMediaStatusListener(wallpaperMediaStatusListener);
    }

    if (window.wallpaperRegisterMediaPlaybackListener) {
        window.wallpaperRegisterMediaPlaybackListener(wallpaperMediaPlaybackListener);
    }

    if (window.wallpaperRegisterMediaTimelineListener) {
        window.wallpaperRegisterMediaTimelineListener(wallpaperMediaTimelineListener);
    }
});