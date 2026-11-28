// ==========================================
// PI SDK - MUST BE FIRST
// ==========================================
if (window.Pi) {
    Pi.init({ version: "2.0", sandbox: true });
    console.log("Video City: Pi.init done - Sandbox true");
} else {
    console.error("Video City: Pi SDK not loaded - check index.html");
}
document.addEventListener(
    "DOMContentLoaded",
    async function () {

        // ==========================================
        // VIDEO CITY - MAIN APPLICATION
        // ==========================================

        const feed =
            document.getElementById("feed");

        const supabaseClient =
            window.supabaseClient;


        console.log(
            "Video City: app.js loaded."
        );


        // ==========================================
        // BASIC CHECKS
        // ==========================================

        if (!feed) {

            console.error(
                "Video City: Feed not found."
            );

            return;
        }


        if (!supabaseClient) {

            console.error(
                "Video City: Supabase client not found."
            );

            feed.innerHTML = `
                <div class="panel">
                    <h3>Video City</h3>

                    <p class="muted">
                        Unable to connect to the database.
                    </p>
                </div>
            `;

            return;
        }
        


        // ==========================================
        // USERNAME
        // ==========================================

        function getUsername() {

            return (
                sessionStorage.getItem(
                    "videoCityUsername"
                ) || ""
            );

        }


        // ==========================================
        // DISPLAY USERNAME
        // ==========================================

        function displayUsername(
            username
        ) {

            if (!username) {
                return "@Guest";
            }

            return username.startsWith("@")
                ? username
                : "@" + username;

        }


        // ==========================================
        // ESCAPE HTML
        // ==========================================

        function escapeHTML(text) {

            const div =
                document.createElement("div");

            div.textContent =
                text == null
                    ? ""
                    : String(text);

            return div.innerHTML;

        }


        // ==========================================
        // GET CURRENT CREATOR
        // ==========================================

        async function getCurrentCreator() {

    const username =
        getUsername();

    if (!username) {
        return null;
    }

    const cleanUsername =
        username.startsWith("@")
            ? username.substring(1)
            : username;

    const piUID =
        sessionStorage.getItem(
            "videoCityPiUID"
        );


    // ======================================
    // FIND BY PI UID
    // ======================================

    if (piUID) {

        const {
            data,
            error
        } =
            await supabaseClient
                .from("creators")
                .select("*")
                .eq(
                    "pi_uid",
                    piUID
                )
                .maybeSingle();


        if (error) {

            console.error(
                "Creator UID lookup error:",
                error
            );

        }


        if (data) {
            return data;
        }

    }


    // ======================================
    // FIND BY USERNAME
    // ======================================

    const {
        data: usernameData,
        error: usernameError
    } =
        await supabaseClient
            .from("creators")
            .select("*")
            .eq(
                "username",
                cleanUsername
            )
            .maybeSingle();


    if (usernameError) {

        console.error(
            "Creator username lookup error:",
            usernameError
        );

        return null;

    }


    return usernameData || null;

        }

        // ==========================================
        // GET OR CREATE CREATOR
        // ==========================================

        async function getOrCreateCreator() {

            const username =
                getUsername();

            if (!username) {
                return null;
            }


            const cleanUsername =
                username.startsWith("@")
                    ? username.substring(1)
                    : username;


            const piUID =
                sessionStorage.getItem(
                    "videoCityPiUID"
                ) || cleanUsername;


            // --------------------------------------
            // CHECK EXISTING CREATOR
            // --------------------------------------

            const {
                data: existingCreator,
                error: lookupError
            } =
                await supabaseClient
                    .from("creators")
                    .select("*")
                    .eq(
                        "pi_uid",
                        piUID
                    )
                    .maybeSingle();


            if (lookupError) {

                console.error(
                    "Creator lookup error:",
                    lookupError
                );

                return null;

            }


            if (existingCreator) {

                return existingCreator;

            }


            // --------------------------------------
            // CREATE CREATOR
            // --------------------------------------

            const {
                data: newCreator,
                error: insertError
            } =
                await supabaseClient
                    .from("creators")
                    .insert({

                        pi_uid:
                            piUID,

                        username:
                            cleanUsername

                    })
                    .select()
                    .single();


            if (insertError) {

                console.error(
                    "Creator creation error:",
                    insertError
                );

                return null;

            }


            return newCreator;

                }
        // ==========================================
// MY UNLOCKED VIDEOS
// ==========================================

                window.loadUnlockedVideos = function () {

    const unlockedList =
        document.getElementById(
            "unlockedVideosList"
        );

    if (!unlockedList) {
        return;
    }

    // TEMPORARY FRONTEND TEST DATA
    // This will be replaced with real
    // Supabase data after the payment
    // backend is connected.

    const unlockedVideos = [
        {
            id: "demo-video-1",
            title: "Sample Premium Video",
            creator: "@VideoCityCreator",
            expiresAt:
                Date.now() +
                (
                    6 * 24 * 60 * 60 * 1000
                ) +
                (
                    12 * 60 * 60 * 1000
                )
        }
    ];

    if (
        unlockedVideos.length === 0
    ) {

        unlockedList.innerHTML = `
            <p class="muted">
                No unlocked videos yet.
            </p>
        `;

        return;
    }

    unlockedList.innerHTML =
        unlockedVideos
            .map(function(video) {

                return `
                    <div
                        class="unlocked-video-item"
                        data-video-id="${video.id}">

                        <div
                            class="unlocked-video-thumbnail">

                            <div
                                class="unlocked-video-play-icon">

                                ▶

                            </div>

                        </div>

                        <div
                            class="unlocked-video-info">

                            <strong>
                                ${video.title}
                            </strong>

                            <small>
                                ${video.creator}
                            </small>

                            <span
                                class="unlock-countdown"
                                data-expires-at="${video.expiresAt}">

                                Calculating...

                            </span>

                        </div>

                        <button
                            type="button"
                            class="unlocked-video-button">

                            ▶ Watch

                        </button>

                    </div>
                `;

            })
            .join("");

    updateUnlockedVideoCountdowns();
};
        const unlockedVideosToggle =
    document.getElementById("unlockedVideosToggle");

const unlockedVideosContent =
    document.getElementById("unlockedVideosContent");

if (
    unlockedVideosToggle &&
    unlockedVideosContent
) {

    unlockedVideosToggle.addEventListener(
        "click",
        function () {

            const isOpen =
                unlockedVideosToggle.getAttribute(
                    "aria-expanded"
                ) === "true";

            unlockedVideosToggle.setAttribute(
                "aria-expanded",
                String(!isOpen)
            );

            unlockedVideosContent.classList.toggle(
                "hidden",
                isOpen
            );

            const arrow =
                unlockedVideosToggle.querySelector(
                    ".unlocked-videos-arrow"
                );

            if (arrow) {
                arrow.textContent =
                    isOpen ? "›" : "⌄";
            }

        }
    );

}


// ==========================================
// UNLOCKED VIDEO COUNTDOWN
// ==========================================

function updateUnlockedVideoCountdowns() {

    const countdowns =
        document.querySelectorAll(
            ".unlock-countdown"
        );

    countdowns.forEach(
        function(countdown) {

            const expiresAt =
                Number(
                    countdown.dataset.expiresAt
                );

            const remaining =
                expiresAt - Date.now();

            if (remaining <= 0) {

                countdown.textContent =
                    "Expired";

                return;

            }

            const totalHours =
                Math.floor(
                    remaining /
                    (
                        60 * 60 * 1000
                    )
                );

            const days =
                Math.floor(
                    totalHours / 24
                );

            const hours =
                totalHours % 24;

            countdown.textContent =
                days +
                " days " +
                hours +
                " hours remaining";

        }
    );
}
        // ==========================================
// CREATOR MY CONTENT TOGGLE
// ==========================================

// The My Content button now opens the
// full-screen My Content viewer below.


        // ======================================
// FULL MY CONTENT VIEWER
// ======================================

const myContentModal =
    document.getElementById("myContentModal");

const closeMyContentModal =
    document.getElementById("closeMyContentModal");

const myContentModalList =
    document.getElementById("myContentModalList");

if (
    creatorContentToggle &&
    myContentModal &&
    closeMyContentModal &&
    myContentModalList
) {

    creatorContentToggle.addEventListener("click", async function () {
    await loadCreatorContent();

        const creatorContentList =
            document.getElementById("creatorContent");

        if (creatorContentList) {
    myContentModalList.innerHTML =
    creatorContentList.innerHTML;

const originalItems =
    creatorContentList.querySelectorAll(
        ".creator-content-item"
    );

const popupItems =
    myContentModalList.querySelectorAll(
        ".creator-content-item"
    );

originalItems.forEach(function(originalItem, index) {
    const popupItem = popupItems[index];

    if (!popupItem) {
        return;
    }

    popupItem.dataset.mediaUrl =
        originalItem.dataset.mediaUrl || "";

    popupItem.dataset.mediaType =
        originalItem.dataset.mediaType || "video";

    popupItem.dataset.videoId =
        originalItem.dataset.videoId || "";
});
            const modalDeleteButtons =
    myContentModalList.querySelectorAll(
        ".creator-content-delete"
    );

modalDeleteButtons.forEach(
    function(button) {

        button.addEventListener(
            "click",
            function(event) {

                const contentItem =
                    button.closest(
                        ".creator-content-item"
                    );

                if (!contentItem) {
                    return;
                }

                const titleElement =
                    contentItem.querySelector(
                        ".creator-content-info h4"
                    );

                const title =
                    titleElement
                        ? titleElement.textContent.trim()
                        : "this video";

                event.preventDefault();
                event.stopPropagation();

                showCreatorDeleteModal(
                    contentItem,
                    title
                );

            }
        );

    }
);

    const modalEditButtons =
        myContentModalList.querySelectorAll(
            ".creator-content-edit"
        );

    modalEditButtons.forEach(
        function(button) {

            button.addEventListener(
                "click",
                function(event) {
                    
                    event.preventDefault();
                    event.stopPropagation();

                    const contentItem =
                        button.closest(
                            ".creator-content-item"
                        );

                    if (!contentItem) {
    
    return;
}


                    event.preventDefault();
event.stopPropagation();



openCreatorEditModal(
    contentItem
);
                    
                }
            );

        }
    );
                }
        myContentModal.classList.remove("hidden");

        document.body.style.overflow = "hidden";
    });


    closeMyContentModal.addEventListener("click", function () {

        myContentModal.classList.add("hidden");

        document.body.style.overflow = "";
    });


    myContentModal.addEventListener("click", function (event) {

        if (event.target === myContentModal) {

            myContentModal.classList.add("hidden");

            document.body.style.overflow = "";
        }
    });

}
        // ==========================================
// CREATOR MY CONTENT SEARCH + FILTER
// ==========================================

const creatorContentSearch =
    document.getElementById("creatorContentSearch");

const creatorContentFilter =
    document.getElementById("creatorContentFilter");

const creatorContentList =
    document.getElementById("creatorContent");

function filterCreatorContent() {

    if (
        !creatorContentSearch ||
        !creatorContentFilter ||
        !creatorContentList
    ) {
        return;
    }

    const searchTerm =
        creatorContentSearch.value
            .trim()
            .toLowerCase();

    const selectedFilter =
        creatorContentFilter.value;

    const contentItems =
        creatorContentList.querySelectorAll(
            ".creator-content-item"
        );

    contentItems.forEach(
        function(item) {

            const title =
                item.querySelector(
                    ".creator-content-info h4"
                );

            const contentTitle =
                title
                    ? title.textContent.toLowerCase()
                    : "";

            const contentType =
                item.dataset.contentType || "all";

            const matchesSearch =
                contentTitle.includes(searchTerm);

            const matchesFilter =
                selectedFilter === "all" ||
                contentType === selectedFilter;

            item.style.display =
                matchesSearch && matchesFilter
                    ? ""
                    : "none";
            

        }
    );
    
        updateCreatorContentEmptyState();
}
        

if (creatorContentSearch) {

    creatorContentSearch.addEventListener(
        "input",
        filterCreatorContent
    );

}

if (creatorContentFilter) {

    creatorContentFilter.addEventListener(
        "change",
        filterCreatorContent
    );

            }
        
 // ==========================================
 // LOAD REAL CREATOR VIDEOS — MY CONTENT
 // ==========================================

async function loadCreatorContent() {

    const creatorContentList =
        document.getElementById("creatorContent");

    if (!creatorContentList) {
        return;
    }

    try {

        const creator = await getCurrentCreator();

        if (!creator) {
            console.warn(
                "My Content: Creator account not found."
            );
            return;
        }

        const {
            data: videos,
            error
        } = await supabaseClient
            .from("videos")
            .select(
                "id, creator_id, title, description, category, price_pi, media_url, cover_url, media_type, views, likes, created_at"
            )
            .eq("creator_id", creator.id)
            .order("created_at", {
                ascending: false
            });

        if (error) {
            console.error(
                "My Content loading error:",
                error
            );
            return;
        }

        creatorContentList
            .querySelectorAll(".creator-content-item")
            .forEach(function(item) {
                item.remove();
            });

        (videos || []).forEach(function(video) {

            const item =
                document.createElement("article");

            item.className = "creator-content-item";

            item.dataset.videoId = video.id;
            item.dataset.contentType =
                Number(video.price_pi) > 0
                    ? "paid"
                    : "free";

            item.dataset.category =
                video.category || "";

            item.dataset.description =
                video.description || "";

            item.dataset.price =
                video.price_pi || 0;
            item.dataset.mediaUrl =
    video.media_url || "";

item.dataset.mediaType =
    video.media_type || "video";

            const title =
                escapeHTML(video.title || "Untitled video");

            
const thumbnail = video.cover_url
    ? `<img src="${escapeHTML(video.cover_url)}" alt="">`
    : video.media_type === "image"
        ? `<img src="${escapeHTML(video.media_url)}" alt="">`
        : `<video
                class="creator-content-preview"
                muted
                playsinline
                preload="metadata"
                src="${escapeHTML(video.media_url)}">
           </video>`;

            const priceLabel =
                Number(video.price_pi) > 0
                    ? `${escapeHTML(video.price_pi)} Pi`
                    : "FREE";

            item.innerHTML = `
                <div class="creator-content-thumbnail">
                    ${thumbnail}
                </div>

                <div class="creator-content-info">
                    <h4>${title}</h4>
                    <p>${priceLabel}</p>
                    <div class="creator-content-stats">
                        <span>${Number(video.views) || 0} views</span>
                        <span>${Number(video.likes) || 0} likes</span>
                    </div>
                </div>

                <div class="creator-content-actions">
                    <button
                        type="button"
                        class="creator-content-edit">
                        Edit
                    </button>

                    <button
                        type="button"
                        class="creator-content-delete">
                        Delete
                    </button>
                </div>
            `;

            creatorContentList.insertBefore(
                item,
                document.getElementById("creatorContentEmpty")
            );

        });

        filterCreatorContent();
        updateCreatorContentEmptyState();

    } catch (error) {

        console.error(
            "Unexpected My Content loading error:",
            error
        );

    }
}

        
 // ==========================================
 // MY CONTENT — REAL MEDIA POPUP PLAYER
 // ==========================================

document.addEventListener("click", function(event) {
        if (
        event.target.closest(
            ".creator-content-actions"
        )
    ) {
        return;
        }

    const thumbnail = event.target.closest(
        "#creatorContent .creator-content-thumbnail, " +
        "#myContentModalList .creator-content-thumbnail"
    );

    if (!thumbnail) {
        return;
    }

    const item = thumbnail.closest(
        ".creator-content-item"
    );

    if (!item) {
        return;
    }

    // Resolve the selected card against the original list by unique video ID.
    // This avoids relying on popup card order or copied DOM data.
    const selectedVideoId = item.dataset.videoId || "";
    const originalItem = selectedVideoId
        ? Array.from(
            document.querySelectorAll(
                "#creatorContent .creator-content-item"
            )
          ).find(function (candidate) {
              return candidate.dataset.videoId === selectedVideoId;
          })
        : null;

    const mediaSourceItem = originalItem || item;
    const mediaUrl = mediaSourceItem.dataset.mediaUrl || "";

    if (!mediaUrl) {
        console.warn("My Content: Media URL is missing for video ID:", selectedVideoId);
        return;
    }

    event.preventDefault();

    const oldViewer = document.getElementById(
        "creatorMediaViewer"
    );

    if (oldViewer) {
        oldViewer.remove();
    }

    const titleElement = mediaSourceItem.querySelector(
        ".creator-content-info h4"
    );

    const title = titleElement
        ? titleElement.textContent.trim()
        : "Video City";

    const mediaType = mediaSourceItem.dataset.mediaType || "video";

    const viewer = document.createElement("div");
    viewer.id = "creatorMediaViewer";

    viewer.style.cssText = `
        position: fixed;
        inset: 0;
        z-index: 99999;
        background: rgba(0,0,0,0.96);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 16px;
        box-sizing: border-box;
    `;

    const header = document.createElement("div");
    header.style.cssText = `
        width: 100%;
        max-width: 1000px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        color: white;
        margin-bottom: 12px;
    `;

    const heading = document.createElement("strong");
    heading.textContent = title;

    const closeButton = document.createElement("button");
    closeButton.type = "button";
    closeButton.textContent = "✕";
    closeButton.setAttribute("aria-label", "Close player");
    closeButton.style.cssText = `
        background: #e6007e;
        color: white;
        border: 0;
        border-radius: 8px;
        padding: 10px 14px;
        font-size: 18px;
        cursor: pointer;
    `;

    header.append(heading, closeButton);

    const stage = document.createElement("div");
    stage.style.cssText = `
        width: 100%;
        max-width: 1000px;
        height: calc(100% - 60px);
        display: flex;
        align-items: center;
        justify-content: center;
        overflow: hidden;
    `;

    let mediaElement;

    if (mediaType === "image") {
        mediaElement = document.createElement("img");
        mediaElement.alt = title;
        mediaElement.style.cssText = `
            max-width: 100%;
            max-height: 100%;
            object-fit: contain;
        `;
    } else {
        mediaElement = document.createElement("video");
        mediaElement.controls = true;
        mediaElement.playsInline = true;
        mediaElement.preload = "metadata";
        mediaElement.style.cssText = `
            width: 100%;
            height: 100%;
            object-fit: contain;
            background: black;
        `;
    }
// Pause any video already playing in the Home feed
document.querySelectorAll("video.video").forEach(function(video) {
    video.pause();
});
    mediaElement.src = mediaUrl;

    stage.appendChild(mediaElement);
    viewer.append(header, stage);
    document.body.appendChild(viewer);

    function closeViewer() {
        if (mediaElement.tagName === "VIDEO") {
            mediaElement.pause();
            mediaElement.removeAttribute("src");
            mediaElement.load();
        }

        viewer.remove();
    }

    closeButton.addEventListener("click", closeViewer);

    viewer.addEventListener("click", function(e) {
        if (e.target === viewer) {
            closeViewer();
        }
    });

    function handleEscape(e) {
        if (
            e.key === "Escape" &&
            document.getElementById("creatorMediaViewer")
        ) {
            closeViewer();
        }
    }

    document.addEventListener("keydown", handleEscape);

    const originalClose = closeViewer;

    closeButton.addEventListener("click", function() {
        document.removeEventListener("keydown", handleEscape);
    });

});

        // ==========================================
// FULL MY CONTENT SEARCH + FILTER
// ==========================================

const myContentModalSearch =
    document.getElementById("myContentModalSearch");

const myContentModalFilter =
    document.getElementById("myContentModalFilter");

function filterMyContentModal() {

    if (
        !myContentModalSearch ||
        !myContentModalFilter ||
        !myContentModalList
    ) {
        return;
    }

    const searchTerm =
        myContentModalSearch.value
            .trim()
            .toLowerCase();

    const selectedFilter =
        myContentModalFilter.value;

    const contentItems =
        myContentModalList.querySelectorAll(
            ".creator-content-item"
        );

    contentItems.forEach(
        function(item) {

            const title =
                item.querySelector(
                    ".creator-content-info h4"
                );

            const contentTitle =
                title
                    ? title.textContent.toLowerCase()
                    : "";

            const contentType =
                item.dataset.contentType || "all";

            const matchesSearch =
                contentTitle.includes(
                    searchTerm
                );

            const matchesFilter =
                selectedFilter === "all" ||
                contentType === selectedFilter;

            item.style.display =
                matchesSearch &&
                matchesFilter
                    ? ""
                    : "none";
        }
    );
}

if (myContentModalSearch) {

    myContentModalSearch.addEventListener(
        "input",
        filterMyContentModal
    );

}

if (myContentModalFilter) {

    myContentModalFilter.addEventListener(
        "change",
        filterMyContentModal
    );

}
        
// ==========================================
// CREATOR MY CONTENT DELETE — FRONTEND
// ==========================================

document.addEventListener(
    "click",
    function(event) {

        const deleteButton =
            event.target.closest(
                ".creator-content-delete"
            );

        if (!deleteButton) {
            return;
        }

        const contentItem =
            deleteButton.closest(
                ".creator-content-item"
            );

        if (!contentItem) {
            return;
        }

        const titleElement =
            contentItem.querySelector(
                ".creator-content-info h4"
            );

        const title =
            titleElement
                ? titleElement.textContent.trim()
                : "this video";

        event.preventDefault();
        event.stopPropagation();

        showCreatorDeleteModal(
            contentItem,
            title
        );

    }
);


// ==========================================
// CREATOR DELETE CONFIRMATION MODAL
// ==========================================

function showCreatorDeleteModal(
    contentItem,
    title
) {

    const existingModal =
        document.getElementById(
            "creatorDeleteModal"
        );

    if (existingModal) {
        existingModal.remove();
    }

    const modal =
        document.createElement("div");

    modal.id =
        "creatorDeleteModal";

    modal.className =
        "creator-delete-modal";

    modal.innerHTML = `

        <div class="creator-delete-overlay">

            <div
                class="creator-delete-dialog"
                role="dialog"
                aria-modal="true"
                aria-labelledby="creatorDeleteTitle">

                <div class="creator-delete-icon">
                    🗑️
                </div>

                <h3 id="creatorDeleteTitle">
                    Delete Video?
                </h3>

                <p>
                    Are you sure you want to delete
                    <strong>${title}</strong>?
                </p>

                <span class="creator-delete-warning">
                    This action will remove the video
                    from your My Content list.
                </span>

                <div class="creator-delete-actions">

                    <button
                        type="button"
                        class="creator-delete-cancel">

                        Cancel

                    </button>

                    <button
                        type="button"
                        class="creator-delete-confirm">

                        Delete Video

                    </button>

                </div>

            </div>

        </div>

    `;

    document.body.appendChild(modal);


    const cancelButton =
        modal.querySelector(
            ".creator-delete-cancel"
        );

    const confirmButton =
        modal.querySelector(
            ".creator-delete-confirm"
        );


    cancelButton.addEventListener(
        "click",
        function() {

            modal.remove();

        }
    );

confirmButton.addEventListener(
    "click",
    function() {

        contentItem.remove();

        modal.remove();

        updateCreatorContentEmptyState();

        showVideoCityNotification(
            "Video deleted successfully."
        );

    }
);
    


    modal
        .querySelector(
            ".creator-delete-overlay"
        )
        .addEventListener(
            "click",
            function(event) {

                if (
                    event.target ===
                    event.currentTarget
                ) {

                    modal.remove();

                }

            }
        );

                    }

        // ==========================================
// LOAD NOTIFICATIONS
// ==========================================
        function getNotificationTitle(type) {
    const notificationTitles = {
        like: "❤️ New Like",
        comment: "💬 New Comment",
        follow: "👤 New Follower",
        follower: "👤 New Follower",
        tip: "💰 Pi Tip Received",
        purchase: "🔓 Video Unlocked",
        video_unlocked: "🔓 Video Unlocked",
        subscription: "💎 Subscription",
        subscription_expired: "💎 Subscription",
        withdrawal: "💸 Withdrawal",
        announcement: "⚠️ Announcement",
        system: "⚠️ System Notification"
    };

    return notificationTitles[type] || "🔔 Video City Notification";
}

window.loadNotifications = async function () {
    const notificationList =
        document.getElementById(
            "notificationList"
        );


    if (!notificationList) {
        return;
    }


    try {

        // ======================================
        // GET CURRENT CREATOR
        // ======================================

        const creator =
            await getOrCreateCreator();
        
    
     if (!creator) {

            notificationList.innerHTML = `
                <div class="notification-item">

                    <strong>
                        🔔 Please login
                    </strong>

                    <p class="muted">
                        Login with Pi to view your notifications.
                    </p>

                </div>
            `;

            return;

        }


        // ======================================
        // LOAD NOTIFICATIONS
        // ======================================

        const {
            data: notifications,
            error
        } =
            await supabaseClient
                .from("notifications")
                .select(`
                    id,
                    recipient_id,
                    sender_id,
                    type,
                    message,
                    video_id,
                    comment_id,
                    is_read,
                    created_at
                `)
                .eq(
                    "recipient_id",
                    creator.id
                )
                .order(
                    "created_at",
                    {
                        ascending: false
                    }
                );


        if (error) {

    console.error(
        "Video City: Notification query error:",
        error
    );

    throw error;

}



        // ======================================
// NO NOTIFICATIONS
// ======================================

if (
    !notifications ||
    notifications.length === 0
) {

    notificationList.innerHTML = `
        <p class="muted">
            Your Video City notifications will appear here.
        </p>
    `;

    return;

}
// ======================================
// DISPLAY NOTIFICATIONS
// ======================================

notificationList.innerHTML =
    notifications
        .map(
            function (notification) {

                const unreadClass =
                    notification.is_read
                        ? ""
                        : " unread";


                return `
                    <div
                        class="notification-item${unreadClass}"
                        data-notification-id="${notification.id}">

                        ${
                            notification.is_read
                                ? ""
                                : '<span class="notification-unread-dot"></span>'
                        }
<strong>${getNotificationTitle(notification.type)}</strong>
                        
                        <p class="muted notification-preview">
                            ${notification.message}
                        </p>

                        <div
                            class="notification-details"
                            style="display: none;">

                            <p>
                                ${notification.message}
                            </p>

                            <small class="muted">
                                ${new Date(
                                    notification.created_at
                                ).toLocaleString()}
                            </small>

                            <button
                                type="button"
                                class="notification-close-btn">
                                Close
                            </button>

                        </div>

                    </div>
                `;

            }
        )
        .join("");
// ==========================================
// NOTIFICATION CLICK HANDLER
// ==========================================

const notificationItems =
    notificationList.querySelectorAll(
        "[data-notification-id]"
    );

notificationItems.forEach(
    function (item) {

        item.addEventListener(
            "click",
            async function (event) {

                // ==========================================
                // CLOSE BUTTON
                // ==========================================

                if (
                    event.target.closest(
                        ".notification-close-btn"
                    )
                ) {

                    const details =
                        item.querySelector(
                            ".notification-details"
                        );

                    const preview =
                        item.querySelector(
                            ".notification-preview"
                        );

                    if (details) {
                        details.style.display =
                            "none";
                    }

                    if (preview) {
                        preview.style.display =
                            "block";
                    }

                    return;
                }


                // ==========================================
                // GET NOTIFICATION ID
                // ==========================================

                const notificationId =
                    item.getAttribute(
                        "data-notification-id"
                    );

                if (!notificationId) {
                    return;
                }


                // ==========================================
                // FIND NOTIFICATION DATA
                // ==========================================

                const notification =
                    notifications.find(
                        function (entry) {
                            return (
                                entry.id ===
                                notificationId
                            );
                        }
                    );

                if (!notification) {
                    return;
                }


                // ==========================================
                // MARK NOTIFICATION AS READ
                // ==========================================

                await window.markNotificationAsRead(
                    notificationId
                );


                // ==========================================
                // UPDATE NOTIFICATION BADGE
                // ==========================================

                await window.updateNotificationBadge();


                // ==========================================
                // REMOVE UNREAD VISUALS
                // ==========================================

                item.classList.remove(
                    "unread"
                );

                const unreadDot =
                    item.querySelector(
                        ".notification-unread-dot"
                    );

                if (unreadDot) {
                    unreadDot.remove();
                }


                // ==========================================
                // LIKE NOTIFICATION
                // ==========================================

                if (
                    notification.type ===
                        "like" &&
                    notification.video_id
                ) {

                    navigateToNotificationVideo(
                        notification.video_id
                    );

                    return;
                }


                // ==========================================
                // COMMENT NOTIFICATION
                // ==========================================

                if (
                    notification.type ===
                        "comment" &&
                    notification.video_id
                ) {

                    navigateToNotificationVideo(
                        notification.video_id,
                        notification.comment_id
                    );

                    return;
                }


                // ==========================================
                // OTHER NOTIFICATIONS
                // ==========================================
                // Tips, subscriptions, purchases,
                // withdrawals and announcements remain
                // information-only for now.


                // ==========================================
                // SHOW / HIDE NOTIFICATION DETAILS
                // ==========================================

                const details =
                    item.querySelector(
                        ".notification-details"
                    );

                const preview =
                    item.querySelector(
                        ".notification-preview"
                    );

                if (!details) {
                    return;
                }

                const isHidden =
                    details.style.display ===
                    "none";

                if (isHidden) {

                    details.style.display =
                        "block";

                    if (preview) {
                        preview.style.display =
                            "none";
                    }

                } else {

                    details.style.display =
                        "none";

                    if (preview) {
                        preview.style.display =
                            "block";
                    }
                }

            }
        );
    }
);

    } catch (error) {

        console.error(
            "Video City: Notification loading error:",
            error
        );


        notificationList.innerHTML = `
            <div class="notification-item">

                <strong>
                    ❌ Unable to load notifications
                </strong>

                <p class="muted">
                    Please try again.
                </p>

            </div>
        `;

    }

}
        
// ==========================================
// NAVIGATE TO NOTIFICATION VIDEO
// ==========================================

async function navigateToNotificationVideo(
    videoId,
    commentId = null
) {

    if (!videoId) {
        return;
    }

    console.log(
        "Video City: Navigating to notification video:",
        videoId
    );


    // ==========================================
    // GO TO HOME
    // ==========================================

    const homeButton =
        document.querySelector(
            '.nav[data-view="home"]'
        );

    if (!homeButton) {
        console.error(
            "Video City: Home navigation button not found."
        );
        return;
    }

    homeButton.click();


    // ==========================================
    // WAIT FOR VIDEO CARD
    // ==========================================

    let attempts = 0;

    const findVideoCard =
        setInterval(
            async function () {

                attempts++;

                const videoCard =
                    document.querySelector(
                        `[data-video-id="${videoId}"]`
                    );

                if (!videoCard) {

                    if (attempts >= 30) {

                        clearInterval(
                            findVideoCard
                        );

                        console.error(
                            "Video City: Notification video not found:",
                            videoId
                        );
                    }

                    return;
                }


                clearInterval(
                    findVideoCard
                );


                // ==========================================
                // SCROLL TO VIDEO
                // ==========================================

                videoCard.scrollIntoView({
                    behavior: "smooth",
                    block: "center"
                });


                // ==========================================
                // LIKE NOTIFICATION
                // ==========================================

                if (!commentId) {

                    videoCard.classList.add(
                        "search-selected-video"
                    );

                    setTimeout(
                        function () {
                            videoCard.classList.remove(
                                "search-selected-video"
                            );
                        },
                        2000
                    );

                    return;
                }


                // ==========================================
                // COMMENT NOTIFICATION
                // ==========================================

                const commentButton =
                    videoCard.querySelector(
                        ".commentBtn"
                    );

                if (!commentButton) {
                    return;
                }


                // Open comments
                commentButton.click();


                // ==========================================
                // WAIT FOR EXACT COMMENT
                // ==========================================

                let commentAttempts = 0;

                const findComment =
                    setInterval(
                        function () {

                            commentAttempts++;

                            const comment =
                                videoCard.querySelector(
                                    `[data-comment-id="${commentId}"]`
                                );

                            if (!comment) {

                                if (
                                    commentAttempts >= 30
                                ) {

                                    clearInterval(
                                        findComment
                                    );

                                    console.error(
                                        "Video City: Exact comment not found:",
                                        commentId
                                    );
                                }

                                return;
                            }


                            clearInterval(
                                findComment
                            );


                            // ==========================================
                            // SCROLL TO EXACT COMMENT
                            // ==========================================

                            comment.scrollIntoView({
                                behavior: "smooth",
                                block: "center"
                            });


                            // ==========================================
                            // TEMPORARY HIGHLIGHT
                            // ==========================================

                            comment.classList.add(
                                "search-selected-video"
                            );

                            setTimeout(
                                function () {

                                    comment.classList.remove(
                                        "search-selected-video"
                                    );

                                },
                                3000
                            );

                        },
                        100
                    );

            },
            100
        );
}

        // ==========================================
        // UPDATE NOTIFICATION BADGE
        // ==========================================

        window.updateNotificationBadge =
            async function () {

                const notificationBadge =
                    document.getElementById(
                        "notificationBadge"
                    );


                if (!notificationBadge) {
                    return;
                }


                try {

                    const creator =
                        await getOrCreateCreator();


                    if (!creator) {

                        notificationBadge.classList.add(
                            "hidden"
                        );

                        return;

                    }


                    const {
                        count,
                        error
                    } =
                        await supabaseClient
                            .from("notifications")
                            .select(
                                "id",
                                {
                                    count: "exact",
                                    head: true
                                }
                            )
                            .eq(
                                "recipient_id",
                                creator.id
                            )
                            .eq(
                                "is_read",
                                false
                            );


                    if (error) {

                        console.error(
                            "Video City: Notification badge error:",
                            error
                        );

                        return;

                    }


                    if (!count || count === 0) {

                        notificationBadge.classList.add(
                            "hidden"
                        );

                        notificationBadge.textContent =
                            "0";

                        return;

                    }


                    notificationBadge.textContent =
                        count > 99
                            ? "99+"
                            : count;


                    notificationBadge.classList.remove(
                        "hidden"
                    );


                } catch (error) {

                    console.error(
                        "Video City: Notification badge error:",
                        error
                    );

                }

            };


        // ==========================================
        // MARK NOTIFICATION AS READ
        // ==========================================

        window.markNotificationAsRead =
            async function (
                notificationId
            ) {

                if (!notificationId) {
                    return;
                }

                console.log(
                    "Video City: Marking notification as read:",
                    notificationId
                );

                try {

        // ==========================================
        // GET PI ACCESS TOKEN
        // ==========================================

        const accessToken =
            sessionStorage.getItem(
                "videoCityPiAccessToken"
            );

        if (!accessToken) {

            console.error(
                "Video City: Pi access token not found."
            );

            return;

        }


        // ==========================================
        // GET SUPABASE URL FROM EXISTING CLIENT
        // ==========================================

        const supabaseUrl =
            supabaseClient.supabaseUrl;


        // ==========================================
// CALL SECURE EDGE FUNCTION
// ==========================================

const response =
    await fetch(
        `${supabaseUrl}/functions/v1/mark-notification-read`,
        {
            method: "POST",

            headers: {
    "Content-Type": "application/json",
    "Authorization": `Bearer ${accessToken}`
},
            body: JSON.stringify({
                notificationId:
                    notificationId,

                accessToken:
                    accessToken
            })
        }
    );


const result =
    await response.json();


console.log(
    "Video City: Mark notification response:",
    result
);

        // ==========================================
        // CHECK RESULT
        // ==========================================

        if (
            !response.ok ||
            !result.success
        ) {

            console.error(
                "Video City: Unable to mark notification as read:",
                result
            );

            return;

        }


        console.log(
            "Video City: Notification marked as read successfully."
        );


        // ==========================================
        // UPDATE BADGE
        // ==========================================

        await window.updateNotificationBadge();


    } catch (error) {

        console.error(
            "Video City: Mark notification error:",
            error
        );

    }

};
// ==========================================
// SUPPORT REQUEST
// ==========================================

const supportForm =
    document.getElementById("supportForm");


if (supportForm) {

    supportForm.addEventListener(
        "submit",
        async function (event) {

            event.preventDefault();
            event.stopPropagation();


            const status =
                document.getElementById(
                    "supportStatus"
                );


            const submitButton =
                supportForm.querySelector(
                    'button[type="submit"]'
                );


            const category =
                supportForm.elements[
                    "category"
                ].value;


            const message =
                supportForm.elements[
                    "message"
                ].value.trim();


            // ======================================
            // VALIDATION
            // ======================================

            if (!category) {

                status.textContent =
                    "❌ Please select a support category.";

                return;

            }


            if (!message) {

                status.textContent =
                    "❌ Please describe your problem.";

                return;

            }


            if (!getUsername()) {

                status.textContent =
                    "❌ Please login with Pi first.";

                return;

            }


            try {

                submitButton.disabled =
                    true;

                submitButton.textContent =
                    "Sending...";

                status.textContent =
                    "Sending your support request...";


                // ======================================
                // GET / CREATE CREATOR
                // ======================================

                const creator =
                    await getOrCreateCreator();


                if (!creator) {

                    throw new Error(
                        "Unable to identify your Video City account."
                    );

                }


                // ======================================
                // SAVE SUPPORT REQUEST
                // ======================================

                const {
    error
} =
    await supabaseClient
        .from("support_request")
        .insert({

            pi_uid:
                creator.pi_uid,

            username:
                creator.username,

            category:
                category,

            message:
                message,

            status:
                "pending"

        });


                if (error) {

                    throw error;

                }


                console.log(
    "Video City: Support request saved successfully."
);


                // ======================================
                // SUCCESS
                // ======================================

                status.textContent =
                    "✅ Your support request has been sent successfully.";

                supportForm.reset();


            } catch (error) {

                console.error(
                    "Video City: Support request error:",
                    error
                );


                status.textContent =
                    "❌ Unable to send your support request. Please try again.";

            } finally {

                submitButton.disabled =
                    false;

                submitButton.textContent =
                    "Send Support Request";

            }

        }
    );

}


        
        
        // ==========================================
// MARK ACTIVE CREATOR SUBSCRIPTION CARD
// ==========================================

async function markActiveSubscriptionCard() {

    try {

        const creator =
            await getOrCreateCreator();

        if (!creator) {
            return;
        }


        // ==========================================
        // GET ACTIVE SUBSCRIPTION
        // ==========================================

        const {
            data: subscription,
            error
        } =
            await supabaseClient
                .from("creator_subscriptions")
                .select("*")
                .eq(
                    "creator_id",
                    creator.id
                )
                .eq(
                    "status",
                    "active"
                )
                .gt(
                    "expires_at",
                    new Date().toISOString()
                )
                .order(
                    "expires_at",
                    {
                        ascending: false
                    }
                )
                .limit(1)
                .maybeSingle();


        if (error) {

            console.error(
                "Video City: Active subscription lookup error:",
                error
            );

            return;
        }


        // ==========================================
        // GET ALL SUBSCRIPTION CARDS
        // ==========================================

        const cards =
            document.querySelectorAll(
                ".subscription-card"
            );


        // ==========================================
        // RESET ALL CARDS FIRST
        // ==========================================

        cards.forEach(
            function (card) {

                const plan =
                    card.dataset.subscription;

                const details =
                    subscriptionPlans[plan];

                if (!details) {
                    return;
                }


                card.classList.remove(
                    "active-subscription"
                );


                const oldBadge =
                    card.querySelector(
                        ".active-subscription-badge"
                    );

                if (oldBadge) {
                    oldBadge.remove();
                }


                const oldExpiry =
                    card.querySelector(
                        ".subscription-expiry"
                    );

                if (oldExpiry) {
                    oldExpiry.remove();
                }


                const action =
                    card.querySelector(
                        ".subscription-action"
                    );

                if (action) {

                    action.textContent =
                        "Subscribe with Pi";

                }

            }
        );


        // ==========================================
        // NO ACTIVE SUBSCRIPTION
        // ==========================================

        if (!subscription) {

            console.log(
                "Video City: No active subscription."
            );

            return;
        }


        // ==========================================
        // ACTIVE PLAN
        // ==========================================

        const activePlan =
            subscription.plan;


        const expireAt =
            new Date(
                subscription.expires_at
            );


        cards.forEach(
            function (card) {

                const plan =
                    card.dataset.subscription;


                if (
                    plan !== activePlan
                ) {
                    return;
                }


                card.classList.add(
                    "active-subscription"
                );


                // ==================================
                // ACTIVE BADGE
                // ==================================

                const badge =
                    document.createElement(
                        "span"
                    );

                badge.className =
                    "active-subscription-badge";

                badge.textContent =
                    "🟢 ACTIVE ✓";

                card.appendChild(
                    badge
                );


                // ==================================
                // EXPIRY DATE
                // ==================================

                const expiry =
                    document.createElement(
                        "span"
                    );

                expiry.className =
                    "subscription-expiry";

                expiry.textContent =
                    "Expires: " +
                    expireAt.toLocaleDateString(
                        undefined,
                        {
                            day: "numeric",
                            month: "short",
                            year: "numeric"
                        }
                    );

                card.appendChild(
                    expiry
                );


                // ==================================
                // CHANGE CARD ACTION
                // ==================================

                const action =
                    card.querySelector(
                        ".subscription-action"
                    );

                if (action) {

                    action.textContent =
                        "View subscription details →";

                }

            }
        );


        console.log(
            "Video City: Active subscription card:",
            activePlan
        );


    } catch (error) {

        console.error(
            "Video City: Subscription card error:",
            error
        );

    }

}


window.markActiveSubscriptionCard =
    markActiveSubscriptionCard;
        // ==========================================
// FORMAT LARGE COUNTS
// ==========================================

function formatCount(number) {

    const value =
        Number(number) || 0;


    if (value >= 1000000000) {

        return (
            (value / 1000000000)
                .toFixed(1)
                .replace(/\.0$/, "") +
            "B"
        );

    }


    if (value >= 1000000) {

        return (
            (value / 1000000)
                .toFixed(1)
                .replace(/\.0$/, "") +
            "M"
        );

    }


    if (value >= 1000) {

        return (
            (value / 1000)
                .toFixed(1)
                .replace(/\.0$/, "") +
            "K"
        );

    }


    return String(value);

            }
        // ==========================================
// PAID VIDEO ACCESS CHECK
// ==========================================

async function hasVideoAccess(video) {

    // Free videos are always accessible
    if (Number(video.price_pi) <= 0) {
        return true;
    }

    // Paid-video entitlement check will be connected
    // to the transactions table after the database
    // expiry field is available.

    return false;
}

                // ==========================================
        // CREATE VIDEO CARD
        // ==========================================

        function createVideo(video) {

            const card =
                document.createElement("article");

            card.className =
    Number(video.price_pi) > 0
        ? "video-card paid-video"
        : "video-card";
            card.dataset.videoId =
    video.id;


            // ======================================
// MEDIA
// ======================================

let mediaHTML = "";


if (video.media_type === "image") {

    mediaHTML = `
        <img
            class="video"
            src="${escapeHTML(video.media_url)}"
            alt="${escapeHTML(video.title)}"
            style="
                width:100%;
                height:100%;
                object-fit:contain;
            ">
    `;

} else {

    mediaHTML = `
        <video
            class="video"
            controls
            playsinline
            preload="metadata"
            ${video.cover_url
                ? `poster="${escapeHTML(video.cover_url)}"`
                : ""
            }>

            <source
                src="${escapeHTML(video.media_url)}"
                type="video/mp4">

            Your browser does not support
            HTML5 video.

        </video>
    `;

}

            // ======================================
// CARD CONTENT
// ======================================

card.innerHTML = `

    <div class="video-wrap">

    ${Number(video.price_pi) > 0 ? `
        <div class="paid-video-lock">

            <div class="paid-video-lock-icon">
                🔒
            </div>

            <strong>
                Paid Content
            </strong>

            <span>
                Unlock for
                ${escapeHTML(
                    String(video.price_pi)
                )}
                Pi
            </span>

        </div>
    ` : ""}

    ${mediaHTML}

    <div class="video-watermark">
        Video City
    </div>
    <button
    class="video-city-fullscreen"
    type="button"
    aria-label="Enter fullscreen"
    title="Fullscreen">

    ⛶

</button>

<div class="video-view-count">
    👁
    <span>
        ${formatCount(video.views)}
    </span>
</div>

</div>

<div class="video-info">


        <p class="creator">

            ${escapeHTML(
                video.creator || "@Creator"
            )}

        </p>


        <h3 class="title">

            ${escapeHTML(
                video.title
            )}

        </h3>


        <p class="description">

            ${escapeHTML(
                video.description || ""
            )}

        </p>


        <div class="actions">


            <button
                class="likeBtn"
                type="button">

                ♡
                <span>
                    ${formatCount(video.likes)}
                </span>

            </button>


            <button
                class="commentBtn"
                type="button">

                💬 Comments 0

            </button>


            <button
                class="supportBtn"
                type="button">

                💜 Tip

            </button>


        </div>


        <div
            class="comments"
            style="display:none;">

            <form
                class="commentForm">

                <input
                    type="text"
                    placeholder="Write a comment..."
                    maxlength="500"
                    autocomplete="off"
                    required>


                <button
                    type="submit"
                    class="btn pink">

                    Post

                </button>

            </form>


            <div
                class="commentList">
            </div>

        </div>


        ${
            Number(video.price_pi) > 0
            ?
            `
            <button
                class="unlockBtn btn pink"
                type="button">

                🔓 Unlock for
                ${escapeHTML(
                    String(video.price_pi)
                )}
                Pi

            </button>
            `
            :
            ""
        }


    </div>

`;

            // ======================================
            // FEATURES
            // ======================================

            setupLike(
                card,
                video
            );
            setupViews(
    card,
    video
);


            setupComments(
                card,
                video
            );


            setupSupport(
    card,
    video
);

// ==========================================
// PAID VIDEO UNLOCK
// ==========================================

const unlockButton =
    card.querySelector(".unlockBtn");

if (unlockButton) {

    unlockButton.addEventListener("click", function () {

        const price = Number(video.price_pi || 0);

        if (price <= 0) {
            return;
        }

        const existingDialog =
            document.querySelector(".video-unlock-dialog");

        if (existingDialog) {
            existingDialog.remove();
        }

        const dialog = document.createElement("div");
        dialog.className = "video-unlock-dialog";

        dialog.innerHTML = `
            <div class="video-unlock-box" role="dialog"
                 aria-modal="true"
                 aria-labelledby="video-unlock-title">

                <div class="video-unlock-icon">🔒</div>

                <h3 id="video-unlock-title">
                    Unlock Premium Video
                </h3>

                <p>
                    Unlock this video to access its premium content.
                </p>

                <div class="video-unlock-price">
                    ${price} Pi
                </div>

                <p class="video-unlock-note">
                    No payment has been made yet.
                </p>

                <button type="button"
                        class="video-unlock-confirm">
                    Continue with Pi
                </button>

                <button type="button"
                        class="video-unlock-cancel">
                    Cancel
                </button>

                <p class="video-unlock-status"
                   aria-live="polite"></p>
            </div>
        `;

        document.body.appendChild(dialog);

        dialog.querySelector(".video-unlock-cancel")
            .addEventListener("click", function () {
                dialog.remove();
            });

        dialog.addEventListener("click", function (event) {
            if (event.target === dialog) {
                dialog.remove();
            }
        });

        dialog.querySelector(".video-unlock-confirm")
            .addEventListener("click", function () {
                const status =
                    dialog.querySelector(".video-unlock-status");

                status.textContent =
                    "Pi payment integration is not connected yet. No Pi has been charged.";

                this.disabled = true;
                this.textContent = "Payment unavailable";

                console.log(
                    "Video City: Unlock requested",
                    {
                        videoId: video.id,
                        pricePi: price
                    }
                );
            });
    });
}


if (unlockButton) {

    unlockButton.addEventListener(
        "click",
        function () {

            const price =
                Number(video.price_pi || 0);

            if (price <= 0) {
                return;
            }

            console.log(
                "Video City: Unlock requested",
                {
                    videoId: video.id,
                    pricePi: price
                }
            );

            unlockButton.disabled = true;

            unlockButton.textContent =
                "🔄 Preparing unlock...";

            setTimeout(function () {

                unlockButton.disabled = false;

                unlockButton.textContent =
                    "🔓 Unlock for " +
                    price +
                    " Pi";

                console.log(
                    "Video City: Unlock payment flow is not connected yet."
                );

            }, 800);

        }
    );

}
            
setupSingleVideoAudio(card);
setupVideoCityFullscreen(card);

return card;

}
        // ==========================================
// SINGLE VIDEO AUDIO SYSTEM
// ==========================================

function setupSingleVideoAudio(card) {

    const currentVideo =
        card.querySelector("video.video");

    if (!currentVideo) {
        return;
    }

    currentVideo.addEventListener("play", function () {

        document
            .querySelectorAll("video.video")
            .forEach(function(otherVideo) {

                if (
                    otherVideo !== currentVideo &&
                    !otherVideo.paused
                ) {
                    otherVideo.pause();
                }

            });

    });

}
// ==========================================
// VIDEO CITY FULLSCREEN
// ==========================================

function setupVideoCityFullscreen(card) {

    const videoWrap = card.querySelector(".video-wrap");
    const fullscreenButton = card.querySelector(".video-city-fullscreen");

    if (!videoWrap || !fullscreenButton) return;

    const media = videoWrap.querySelector(".video");

    function setButton(isActive) {
        fullscreenButton.textContent = isActive ? "✕" : "⛶";
        fullscreenButton.setAttribute(
            "aria-label",
            isActive ? "Exit fullscreen" : "Enter fullscreen"
        );
        fullscreenButton.setAttribute(
            "title",
            isActive ? "Exit fullscreen" : "Fullscreen"
        );
    }

    async function tryLandscapeOrientation() {
        // Orientation locking is supported only by some browsers and usually
        // requires a real fullscreen context. Failure must not break playback.
        try {
            if (screen.orientation && typeof screen.orientation.lock === "function") {
                await screen.orientation.lock("landscape");
                return true;
            }
        } catch (orientationError) {
            console.info(
                "Video City: landscape orientation lock is unavailable in this fullscreen mode.",
                orientationError
            );
        }
        return false;
    }

    async function exitFullscreen() {
        if (videoWrap.classList.contains("pi-cinema-mode")) {
            videoWrap.classList.remove("pi-cinema-mode");
            setButton(false);
            try {
                if (screen.orientation && typeof screen.orientation.unlock === "function") {
                    screen.orientation.unlock();
                }
            } catch (orientationError) {
                console.info("Video City: orientation unlock unavailable.", orientationError);
            }
            return;
        }

        try {
            if ((document.fullscreenElement || document.webkitFullscreenElement) && document.exitFullscreen) {
                await document.exitFullscreen();
            } else if (document.webkitFullscreenElement && document.webkitExitFullscreen) {
                document.webkitExitFullscreen();
            } else if (media && typeof media.webkitExitFullscreen === "function") {
                media.webkitExitFullscreen();
            }
        } catch (error) {
            console.warn("Video City: could not exit native fullscreen.", error);
        }
    }

    fullscreenButton.addEventListener("click", async function () {
        const inCinemaMode = videoWrap.classList.contains("pi-cinema-mode");
        const inNativeFullscreen =
            document.fullscreenElement === videoWrap ||
            document.fullscreenElement === media ||
            document.webkitFullscreenElement === videoWrap ||
            document.webkitFullscreenElement === media;

        if (inCinemaMode || inNativeFullscreen) {
            await exitFullscreen();
            return;
        }

        try {
            // Prefer native fullscreen. Ask for landscape only after fullscreen
            // has successfully opened, as required by many mobile browsers.
            if (document.fullscreenEnabled && typeof videoWrap.requestFullscreen === "function") {
                await videoWrap.requestFullscreen();
                await tryLandscapeOrientation();
                return;
            }

            if (media && typeof media.requestFullscreen === "function") {
                await media.requestFullscreen();
                await tryLandscapeOrientation();
                return;
            }

            if (media && typeof media.webkitEnterFullscreen === "function") {
                media.webkitEnterFullscreen();
                // iOS/WebKit manages its native video fullscreen orientation.
                return;
            }
        } catch (error) {
            console.warn("Video City: native fullscreen unavailable; using clean fallback.", error);
        }

        // Keep the proven clean fallback: do not rotate or transform the video
        // wrapper, because that previously caused a dark/blurred video layer.
        videoWrap.classList.add("pi-cinema-mode");
        setButton(true);

        // Try in case this browser allows orientation locking in its fallback.
        // If it rejects the request, the clean portrait fallback remains usable.
        await tryLandscapeOrientation();
    });

    document.addEventListener("fullscreenchange", function () {
        const isActive =
            document.fullscreenElement === videoWrap ||
            document.fullscreenElement === media ||
            videoWrap.classList.contains("pi-cinema-mode");
        setButton(isActive);
        if (!isActive) {
            try {
                if (screen.orientation && typeof screen.orientation.unlock === "function") {
                    screen.orientation.unlock();
                }
            } catch (orientationError) {
                console.info("Video City: orientation unlock unavailable.", orientationError);
            }
        }
    });

    document.addEventListener("webkitfullscreenchange", function () {
        const isActive =
            document.webkitFullscreenElement === videoWrap ||
            document.webkitFullscreenElement === media ||
            videoWrap.classList.contains("pi-cinema-mode");
        setButton(isActive);
    });
}

// ==========================================
// VIEW COUNT SYSTEM
// ==========================================

function setupViews(card, video) {

    console.log(
        "Video City: setupViews started:",
        video.id
    );

    const videoElement =
        card.querySelector("video");

    if (!videoElement) {
        return;
    }

    let watchedSeconds = 0;
    let lastTime = null;
    let viewCounted = false;
    let checkingView = false;

    // ======================================
    // TRACK ACTUAL PLAYBACK TIME
    // ======================================

    videoElement.addEventListener(
        "timeupdate",
        async function () {

            if (viewCounted || checkingView) {
                return;
            }

            if (videoElement.paused) {
                lastTime = null;
                return;
            }

            const currentTime =
                videoElement.currentTime;

            // First playback position
            if (lastTime === null) {
                lastTime = currentTime;
                return;
            }

            const elapsed =
                currentTime - lastTime;

            // Only count forward playback.
            // Ignore seeking, rewinding and abnormal jumps.
            if (
                elapsed > 0 &&
                elapsed < 1.5
            ) {
                watchedSeconds += elapsed;
            }

            lastTime = currentTime;

            console.log(
                "Video City: Watched seconds:",
                watchedSeconds.toFixed(2)
            );

            // ==================================
            // 3 SECONDS OF ACTUAL WATCHING
            // ==================================

            if (watchedSeconds < 3) {
                return;
            }

            checkingView = true;

            try {

                const creator =
                    await getCurrentCreator();

                const creatorId =
                    creator
                        ? creator.id
                        : null;

                // Anonymous users are not counted
                if (!creatorId) {

                    console.log(
                        "Video City: Anonymous view not counted."
                    );

                    viewCounted = true;
                    return;
                }

                console.log(
                    "Video City: Recording authenticated view:",
                    {
                        videoId: video.id,
                        creatorId: creatorId
                    }
                );

                // ==================================
                // CHECK EXISTING VIEW
                // ==================================

                const {
                    data: existingView,
                    error: checkError
                } =
                    await supabaseClient
                        .from("video_views")
                        .select("id")
                        .eq(
                            "video_id",
                            video.id
                        )
                        .eq(
                            "creator_id",
                            creatorId
                        )
                        .maybeSingle();

                if (checkError) {
                    throw checkError;
                }

                if (existingView) {

                    console.log(
                        "Video City: View already recorded for this account."
                    );

                    viewCounted = true;
                    return;
                }

                // ==================================
                // INSERT VIEW
                // ==================================

                const {
                    error: insertError
                } =
                    await supabaseClient
                        .from("video_views")
                        .insert({
                            video_id:
                                video.id,

                            creator_id:
                                creatorId
                        });

                if (insertError) {
                    throw insertError;
                }

                console.log(
                    "Video City: View record inserted successfully."
                );

                // ==================================
                // GET UPDATED VIEW COUNT
                // ==================================

                const {
                    data: updatedVideo,
                    error: fetchError
                } =
                    await supabaseClient
                        .from("videos")
                        .select("views")
                        .eq(
                            "id",
                            video.id
                        )
                        .single();

                if (fetchError) {
                    throw fetchError;
                }

                video.views =
                    updatedVideo.views;

                // ==================================
                // UPDATE CARD
                // ==================================

                const viewCount =
                    card.querySelector(
                        ".video-view-count span"
                    );

                if (viewCount) {

                    viewCount.textContent =
                        formatCount(
                            updatedVideo.views
                        );
                }

                viewCounted = true;

                console.log(
                    "Video City: View recorded successfully.",
                    updatedVideo.views
                );

            } catch (error) {

                console.error(
                    "Video City: View tracking error:",
                    error
                );

            } finally {

                checkingView = false;

            }

        }
    );

    // ======================================
    // RESET POSITION TRACKING WHEN PAUSED
    // ======================================

    videoElement.addEventListener(
        "pause",
        function () {

            lastTime = null;

        }
    );

    // ======================================
    // RESET POSITION TRACKING WHEN SEEKING
    // ======================================

    videoElement.addEventListener(
        "seeking",
        function () {

            lastTime = null;

        }
    );

}
        // ==========================================
// LIKE SYSTEM
// ==========================================

function setupLike(card, video) {

    const likeButton =
        card.querySelector(".likeBtn");

    if (!likeButton) {
        return;
    }

    const span =
        likeButton.querySelector("span");

    let liked = false;
    let processingLike = false;


    // ------------------------------------------
    // LOAD CURRENT LIKE STATE AND COUNT
    // ------------------------------------------

    async function loadLikeState() {

        if (!video.id) {
            return;
        }

        try {

            // Get the authoritative like count
            // directly from video_likes.
            const {
                count,
                error: countError
            } =
                await supabaseClient
                    .from("video_likes")
                    .select(
                        "id",
                        {
                            count: "exact",
                            head: true
                        }
                    )
                    .eq(
                        "video_id",
                        video.id
                    );


            if (countError) {
                throw countError;
            }


            const totalLikes =
                count || 0;


            // Keep the local video object
            // synchronized.
            video.likes =
                totalLikes;


            // Display the authoritative count.
            if (span) {
                span.textContent =
                    formatCount(totalLikes);
            }


            // ----------------------------------
            // CHECK WHETHER CURRENT USER LIKED
            // ----------------------------------

            const username =
                getUsername();

            if (!username) {
                liked = false;
                likeButton.innerHTML =
                    `♡ <span>${formatCount(totalLikes)}</span>`;
                return;
            }


            const creator =
                await getCurrentCreator();
            

            if (!creator) {
                liked = false;
                likeButton.innerHTML =
                    `♡ <span>${formatCount(totalLikes)}</span>`;
                return;
            }


            const {
                data: existingLike,
                error: existingLikeError
            } =
                await supabaseClient
                    .from("video_likes")
                    .select("id")
                    .eq(
                        "video_id",
                        video.id
                    )
                    .eq(
                        "creator_id",
                        creator.id
                    )
                    .maybeSingle();
            


            if (existingLikeError) {
                throw existingLikeError;
            }


            liked =
                !!existingLike;
            

            likeButton.innerHTML =
                liked
                    ? `♥ <span>${formatCount(totalLikes)}</span>`
                    : `♡ <span>${formatCount(totalLikes)}</span>`;
            

        } catch (error) {

            console.error(
                "Video City: Unable to load like state:",
                error
            );

        }

    }

    // Load the correct state immediately.
    loadLikeState();

    // Make the like-state refresh available after login.
    card._refreshLikeState = loadLikeState;


    // ------------------------------------------
    // LIKE / UNLIKE
    // ------------------------------------------

    likeButton.addEventListener(
        "click",
        async function () {

            if (processingLike) {
                return;
            }


            const username =
                getUsername();


            if (!username) {

                alert(
                    "Please login with Pi to like videos."
                );

                return;
            }


            if (!video.id) {

                liked = !liked;

                const currentCount =
                    Number(
                        span?.textContent
                    ) || 0;

                const newCount =
                    liked
                        ? currentCount + 1
                        : Math.max(
                            0,
                            currentCount - 1
                        );


                likeButton.innerHTML =
                    liked
                        ? `♥ <span>${newCount}</span>`
                        : `♡ <span>${newCount}</span>`;

                return;
            }


            processingLike = true;

            likeButton.disabled = true;


            try {

                const piAccessToken =
                    sessionStorage.getItem(
                        "videoCityPiAccessToken"
                    );


                if (!piAccessToken) {

                    throw new Error(
                        "Pi access token not found."
                    );

                }


                const action =
                    liked
                        ? "unlike"
                        : "like";


                const response =
                    await fetch(
                        `${supabaseClient.supabaseUrl}/functions/v1/like-video`,
                        {
                            method: "POST",

                            headers: {
    "Content-Type": "application/json",
    "Authorization": `Bearer ${piAccessToken}`
},
                            body: JSON.stringify({
                                videoId:
                                    video.id,

                                action:
                                    action,

                                piAccessToken:
                                    piAccessToken
                            })
                        }
                    );


                const result =
                    await response.json();


                if (
                    !response.ok ||
                    !result.success
                ) {

                    throw new Error(
                        result.error ||
                        "Unable to update like."
                    );

                }


                // Use the authoritative result
                // returned by the Edge Function.
                liked =
                    result.liked;


                const totalLikes =
                    Number(
                        result.likes
                    ) || 0;


                video.likes =
                    totalLikes;


                likeButton.innerHTML =
                    liked
                        ? `♥ <span>${formatCount(totalLikes)}</span>`
                        : `♡ <span>${formatCount(totalLikes)}</span>`;


                console.log(
                    "Video City: Like updated successfully:",
                    {
                        videoId: video.id,
                        action: action,
                        liked: liked,
                        likes: totalLikes
                    }
                );


            } catch (error) {

                console.error(
                    "Video City: Like error:",
                    error
                );


                alert(
                    error.message ||
                    "Unable to update like. Please try again."
                );


            } finally {

                processingLike = false;

                likeButton.disabled = false;

            }

        }
    );

        }


// ==========================================
// SUPPORT SYSTEM
// ==========================================


function setupSupport(card, video) {

    const supportButton =
        card.querySelector(".supportBtn");

    if (!supportButton) {
        return;
    }

    supportButton.addEventListener("click", function () {
        

        const existingDialog =
            document.querySelector(".video-tip-dialog");

        if (existingDialog) {
            existingDialog.remove();
        }

        const dialog = document.createElement("div");
        dialog.className = "video-tip-dialog";

        dialog.innerHTML = `
            <div class="video-unlock-box"
                 role="dialog"
                 aria-modal="true"
                 aria-labelledby="video-tip-title">

                <div class="video-unlock-icon">💜</div>

                <h3 id="video-tip-title">Support this Creator</h3>

                <p>
                    Send a tip to appreciate this creator's content.
                </p>

                <div class="video-tip-amounts">
                    <button type="button" data-tip="1">1 Pi</button>
                    <button type="button" data-tip="2">2 Pi</button>
                    <button type="button" data-tip="5">5 Pi</button>
                </div>

                <label for="video-tip-custom">Custom amount (Pi)</label>

                <input
                    id="video-tip-custom"
                    type="number"
                    min="0.1"
                    step="0.1"
                    placeholder="Enter Pi amount"
                    style="width:100%;box-sizing:border-box;padding:12px;margin-top:8px;border-radius:10px;border:1px solid #444;background:#1b1b1b;color:#fff;"
                >

                <p class="video-tip-status" aria-live="polite">
                    Select an amount to continue.
                </p>

                <button type="button" class="video-tip-confirm video-unlock-confirm">
                    Continue with Pi
                </button>

                <button type="button" class="video-tip-cancel video-unlock-cancel">
                    Cancel
                </button>
            </div>
        `;

        document.body.appendChild(dialog);

        let selectedAmount = 1;

        const amountInput =
            dialog.querySelector("#video-tip-custom");

        const status =
            dialog.querySelector(".video-tip-status");

        dialog.querySelectorAll("[data-tip]").forEach(function (button) {
            button.addEventListener("click", function () {
                selectedAmount = Number(this.dataset.tip);
                amountInput.value = "";
                status.textContent =
                    "Selected tip: " + selectedAmount + " Pi";
            });
        });

        amountInput.addEventListener("input", function () {
            selectedAmount = Number(this.value);
            status.textContent = selectedAmount > 0
                ? "Selected tip: " + selectedAmount + " Pi"
                : "Enter a valid tip amount.";
        });

        dialog.querySelector(".video-tip-cancel")
            .addEventListener("click", function () {
                dialog.remove();
            });

        dialog.addEventListener("click", function (event) {
            if (event.target === dialog) {
                dialog.remove();
            }
        });

        dialog.querySelector(".video-tip-confirm")
            .addEventListener("click", async function () {

                if (!Number.isFinite(selectedAmount) ||
                    selectedAmount <= 0) {
                    status.textContent =
                        "Please select a valid Pi amount.";
                    return;
                }

                if (!window.Pi ||
                    typeof Pi.createPayment !== "function") {
                    status.textContent =
                        "Pi payment is unavailable. Open Video City in Pi Browser.";
                    return;
                }

                if (!sessionStorage.getItem("videoCityPiAccessToken")) {
                    status.textContent =
                        "Please sign in with Pi before requesting payment.";
                    return;
                }

                this.disabled = true;
                this.textContent = "Opening Pi payment...";

                try {
                    const paymentData = {
                        amount: selectedAmount,
                        memo: "Video City creator tip",
                        metadata: {
                            type: "creator_tip_preview",
                            videoId: String(video.id || video.title),
                            creator: String(video.creator || "@Creator")
                        }
                    };

                    const paymentCallbacks = {
                        onReadyForServerApproval: function (paymentId) {
                            status.textContent =
                                "Payment requested. Tip verification is not connected, so no tip is confirmed.";
                            console.log(
                                "Video City tip awaiting server approval:",
                                paymentId
                            );
                        },

                        onReadyForServerCompletion: function (paymentId, txid) {
                            status.textContent =
                                "Payment reached completion stage, but server verification is unavailable. No tip is confirmed.";
                            console.log(
                                "Video City tip awaiting server completion:",
                                paymentId,
                                txid
                            );
                        },

                        onCancel: function () {
                            status.textContent =
                                "Payment cancelled. No tip was confirmed.";
                            dialog.querySelector(".video-tip-confirm").disabled = false;
                            dialog.querySelector(".video-tip-confirm").textContent =
                                "Continue with Pi";
                        },

                        onError: function (error) {
                            console.error("Video City tip payment error:", error);
                            status.textContent =
                                "Pi payment could not be completed. No tip was confirmed.";
                            dialog.querySelector(".video-tip-confirm").disabled = false;
                            dialog.querySelector(".video-tip-confirm").textContent =
                                "Continue with Pi";
                        }
                    };

                    await Pi.createPayment(
                        paymentData,
                        paymentCallbacks
                    );

                    status.textContent =
                        "Pi payment window requested. Tip verification is not connected yet.";

                } catch (error) {
                    console.error("Video City tip payment error:", error);
                    status.textContent =
                        "Unable to open Pi payment. Please try again.";
                    this.disabled = false;
                    this.textContent = "Continue with Pi";
                }
            });
    });
}

        // ==========================================
// COMMENT SYSTEM
// ==========================================

function setupComments(card, video) {

    const commentButton =
        card.querySelector(".commentBtn");

    const comments =
        card.querySelector(".comments");

    const form =
        card.querySelector(".commentForm");

    const input =
        form.querySelector("input");

    const commentList =
        card.querySelector(".commentList");


// ======================================
// INITIAL COMMENT COUNT
// ======================================

commentButton.textContent =
    "💬 Comments 0";


// ======================================
// LOAD COMMENT COUNT
// ======================================

async function loadCommentCount() {

    if (!video.id) {
        return;
    }


    const {
        count,
        error
    } =
        await supabaseClient
            .from("comments")
            .select(
                "id",
                {
                    count: "exact",
                    head: true
                }
            )
            .eq(
                "video_id",
                video.id
            );


    if (error) {

        console.error(
            "Video City: Comment count error:",
            error
        );

        return;

    }


    commentButton.textContent =
        "💬 Comments " +
        formatCount(count);

}


    // ======================================
    // OPEN / CLOSE COMMENTS
    // ======================================

    commentButton.addEventListener(
        "click",
        async function (event) {

            event.preventDefault();
            event.stopPropagation();

            if (typeof openLiveCommentsPanel === "function") {
                await openLiveCommentsPanel(
                    comments,
                    loadComments,
                    card
                );
            }

        }
    );


    // ======================================
    // LOAD COMMENTS
    // ======================================

    async function loadComments() {

        const {
            data,
            error
        } =
            await supabaseClient
                .from("comments")
                .select(`
                    id,
                    text,
                    created_at,
                    creators (
                        username
                    )
                `)
                .eq(
                    "video_id",
                    video.id
                )
                .order(
                    "created_at",
                    {
                        ascending: true
                    }
                );


        if (error) {

            console.error(
                "Video City: Comment load error:",
                error
            );

            commentList.innerHTML = `
                <p class="muted">
                    Unable to load comments.
                </p>
            `;

            return;

        }


        commentList.innerHTML = "";


if (data && data.length > 0) {

    data.forEach(
        function (comment) {

            addComment(
                comment,
                commentList
            );

        }
    );

}
        commentButton.textContent =
            "💬 Comments " +
            (data ? data.length : 0);

    }


    // ======================================
    // POST COMMENT
    // ======================================

    form.addEventListener(
        "submit",
        async function (event) {

            event.preventDefault();


            const text =
                input.value.trim();


            if (!text) {
                return;
            }


            const username =
                getUsername();


            if (!username) {

                alert(
                    "Please login with Pi to comment."
                );

                return;

            }


            const creator =
                await getCurrentCreator();


            if (!creator) {

                alert(
                    "Your Video City account could not be found."
                );

                return;

            }


            if (!video.id) {

                addComment(
                    {
                        text: text,

                        creators: {
                            username:
                                creator.username
                        }
                    },
                    commentList
                );

                input.value = "";

                return;

            }


            try {

                const {
                    data,
                    error
                } =
                    await supabaseClient
                        .from("comments")
                        .insert({

                            video_id:
                                video.id,

                            creator_id:
                                creator.id,

                            text:
                                text

                        })
                        .select(`
                            id,
                            text,
                            created_at,
                            creators (
                                username
                            )
                        `)
                        .single();


                if (error) {
                    throw error;
                }


                addComment(
                    data,
                    commentList
                );


                input.value = "";


                await loadCommentCount();


                comments.style.display =
                    "block";


            } catch (error) {

                console.error(
                    "Video City: Comment error:",
                    error
                );

                alert(
                    "Unable to post comment. Please try again."
                );

            }

        }
    );


    // ======================================
    // DISPLAY COMMENT
    // ======================================

    

// ==========================================
// LIVE COMMENTS PANEL
// Uses the existing comment form and Supabase loader.
// ==========================================

async function openLiveCommentsPanel(commentsElement, reloadComments, originalCard) {

    if (!commentsElement) {
        return;
    }

    let panel = document.querySelector(".video-comments-live-panel");

    if (!panel) {
        panel = document.createElement("div");
        panel.className = "video-comments-panel video-comments-live-panel";
        panel.innerHTML = `
            <div class="video-comments-header">
                <h2>Comments</h2>
                <button class="video-comments-close" type="button" aria-label="Close comments">✕</button>
            </div>
            <div class="video-comments-live-content"></div>
        `;
        document.body.appendChild(panel);

        panel.querySelector(".video-comments-close").addEventListener("click", function () {
            const currentComments = panel._commentsElement;
            const parent = panel._originalParent;
            const nextSibling = panel._originalNextSibling;

            if (currentComments && parent) {
                if (nextSibling && nextSibling.parentNode === parent) {
                    parent.insertBefore(currentComments, nextSibling);
                } else {
                    parent.appendChild(currentComments);
                }
                currentComments.style.display = "none";
            }

            panel._commentsElement = null;
            panel._originalParent = null;
            panel._originalNextSibling = null;
            panel.classList.remove("active");
        });
    }

    const content = panel.querySelector(".video-comments-live-content");

    if (panel._commentsElement && panel._commentsElement !== commentsElement) {
        const previous = panel._commentsElement;
        const previousParent = panel._originalParent;
        const previousNext = panel._originalNextSibling;
        if (previousParent) {
            if (previousNext && previousNext.parentNode === previousParent) {
                previousParent.insertBefore(previous, previousNext);
            } else {
                previousParent.appendChild(previous);
            }
            previous.style.display = "none";
        }
    }

    panel._commentsElement = commentsElement;
    panel._originalParent = commentsElement.parentElement;
    panel._originalNextSibling = commentsElement.nextSibling;

    content.innerHTML = "";
    content.appendChild(commentsElement);

    commentsElement.style.display = "block";
    content.style.flex = "1";
    content.style.minHeight = "0";
    content.style.overflowY = "auto";
    content.style.padding = "12px 14px 24px";
    panel.classList.add("active");

    if (typeof reloadComments === "function") {
        await reloadComments();
    }
}

function addComment(
    comment,
    list
) {

    const commentElement =
        document.createElement("div");

    commentElement.className =
        "comment";

    // Store the database comment ID
    // so notifications can locate this exact comment.
    if (comment.id) {

        commentElement.dataset.commentId =
            comment.id;

    }


    const username =
        comment.creators &&
        comment.creators.username
            ? comment.creators.username
            : "Guest";


    commentElement.innerHTML = `

        <strong>
            @${escapeHTML(username)}
        </strong>

        <p>
            ${escapeHTML(comment.text)}
        </p>

    `;


    list.appendChild(
        commentElement
    );

    }


    // ======================================
    // GET INITIAL COUNT
    // ======================================

    loadCommentCount();

}
        // ==========================================
// LOAD REAL VIDEOS
// ==========================================

async function loadVideos() {

    feed.innerHTML = `
        <div class="panel">
            <p class="muted">
                Loading videos...
            </p>
        </div>
    `;


    try {

        const {
            data,
            error
        } =
            await supabaseClient
                .from("videos")
                .select(`
    id,
    creator_id,
    title,
    description,
    category,
    price_pi,
    media_url,
    cover_url,
    media_type,
    views,
    likes,
    created_at,
    creators (
        username
    )
`)
                .order(
                    "created_at",
                    {
                        ascending: false
                    }
                );


        if (error) {

            console.error(
                "Video City: Video loading error:",
                error
            );


            feed.innerHTML = `
                <div class="panel">

                    <h3>
                        Video City Database Error
                    </h3>

                    <p>
                        ${escapeHTML(
                            error.message ||
                            "Unknown database error"
                        )}
                    </p>

                    <p class="muted">
                        Code:
                        ${escapeHTML(
                            error.code ||
                            "No code"
                        )}
                    </p>

                </div>
            `;

            return;
        }


        const videos =
            data || [];


        if (videos.length === 0) {

            feed.innerHTML = `
                <div class="panel">

                    <h2>
                        Video City is ready
                    </h2>

                    <p class="muted">
                        No videos have been published yet.
                    </p>

                </div>
            `;

            return;
        }


        feed.innerHTML = "";


        videos.forEach(
    function (video) {

        video.creator =
            video.creators &&
            video.creators.username
                ? "@" + video.creators.username
                : "@Creator";


        const card =
            createVideo(video);

                feed.appendChild(
                    card
                );

            }
        );


        console.log(
            "Video City: Loaded " +
            videos.length +
            " video(s)."
        );


    } catch (error) {

        console.error(
            "Video City: Feed error:",
            error
        );


        feed.innerHTML = `
            <div class="panel">

                <h3>
                    Video City Error
                </h3>

                <p>
                    ${escapeHTML(
                        error.message ||
                        "Unable to load videos."
                    )}
                </p>

            </div>
        `;

    }

}
        // ==========================================
// CREATOR STUDIO - EARNINGS & TRANSACTIONS
// ==========================================

async function loadCreatorStudio() {

    const creator =
        await getCurrentCreator();

    if (!creator) {
        console.log(
            "Video City: Creator not found."
        );
        return;
    }


    // ======================================
    // LOAD TRANSACTIONS
    // ======================================

    const {
        data: transactions,
        error
    } =
        await supabaseClient
            .from("transactions")
            .select("*")
            .or(
                "creator_id.eq." +
                creator.id +
                ",payer_id.eq." +
                creator.id
            )
            .order(
                "created_at",
                {
                    ascending: false
                }
            );


    if (error) {

        console.error(
            "Video City: Transaction loading error:",
            error
        );

        return;
    }


    const records =
        transactions || [];


    // ======================================
    // CALCULATE EARNINGS
    // ======================================

    let totalEarnings = 0;
    let totalTips = 0;
    let totalSales = 0;


    records.forEach(
        function (transaction) {

            if (
                transaction.status !==
                "completed"
            ) {
                return;
            }


            const amount =
                Number(
                    transaction.creator_earning_pi
                ) || 0;


            totalEarnings += amount;


            if (
                transaction.transaction_type ===
                "tip"
            ) {

                totalTips += amount;

            }


            if (
                transaction.transaction_type ===
                "video_purchase"
            ) {

                totalSales += amount;

            }

        }
    );


    // ======================================
    // UPDATE STUDIO
    // ======================================

    const earnings =
        document.getElementById(
            "totalEarnings"
        );


    const tips =
        document.getElementById(
            "totalTips"
        );


    const sales =
        document.getElementById(
            "totalSales"
        );


    if (earnings) {

        earnings.textContent =
            totalEarnings.toFixed(2) +
            " Pi";

    }


    if (tips) {

        tips.textContent =
            totalTips.toFixed(2) +
            " Pi";

    }


    if (sales) {

        sales.textContent =
            totalSales.toFixed(2) +
            " Pi";

    }


    // ======================================
    // TRANSACTION LIST
    // ======================================

    const transactionList =
        document.getElementById(
            "transactionsList"
        );


    if (!transactionList) {
        return;
    }


    if (records.length === 0) {

        transactionList.innerHTML = `
            <p class="muted">
                No transactions yet.
            </p>
        `;

        return;

    }


    transactionList.innerHTML = "";


    records.forEach(
        function (transaction) {

            const item =
                document.createElement(
                    "div"
                );


            item.className =
                "comment";


            item.innerHTML = `

                <strong>
                    ${escapeHTML(
                        transaction.transaction_type
                    )}
                </strong>

                <p>
                    ${Number(
                        transaction.amount_pi
                    ).toFixed(2)}
                    Pi
                </p>

                <small class="muted">
                    Status:
                    ${escapeHTML(
                        transaction.status
                    )}
                </small>

            `;


            transactionList.appendChild(
                item
            );

        }
    );


    console.log(
        "Video City: Creator Studio updated."
    );

}
        // ======================================
// FULL TRANSACTION VIEWER
// ======================================

const recentTransactionsToggle =
    document.getElementById("recentTransactionsToggle");

const transactionsModal =
    document.getElementById("transactionsModal");

const closeTransactionsModal =
    document.getElementById("closeTransactionsModal");

const transactionsModalList =
    document.getElementById("transactionsModalList");

if (
    recentTransactionsToggle &&
    transactionsModal &&
    closeTransactionsModal &&
    transactionsModalList
) {

    recentTransactionsToggle.addEventListener("click", function () {

        const transactionList =
            document.getElementById("transactionsList");

        if (transactionList) {
            transactionsModalList.innerHTML =
                transactionList.innerHTML;
        }

        transactionsModal.classList.remove("hidden");

        document.body.style.overflow = "hidden";
    });


    closeTransactionsModal.addEventListener("click", function () {

        transactionsModal.classList.add("hidden");

        document.body.style.overflow = "";
    });


    transactionsModal.addEventListener("click", function (event) {

        if (event.target === transactionsModal) {

            transactionsModal.classList.add("hidden");

            document.body.style.overflow = "";
        }
    });

}
        
        // ==========================================
// UPLOAD SYSTEM
// ==========================================

const uploadForm =
    document.getElementById("uploadForm");


if (uploadForm) {

    uploadForm.addEventListener(
        "submit",
        async function (event) {

            event.preventDefault();
            event.stopPropagation();


            const status =
                document.getElementById(
                    "uploadStatus"
                );


            const submitButton =
                uploadForm.querySelector(
                    'button[type="submit"]'
                );


            const title =
                uploadForm.elements["title"]
                    .value.trim();


            const description =
                uploadForm.elements["description"]
                    .value.trim();


            const category =
                uploadForm.elements["category"]
                    .value.trim();


            const price =
                Number(
                    uploadForm.elements["price"]
                        .value || 0
                );
            // ==========================================
// SUBSCRIBER-ONLY PAID CONTENT
// ==========================================

if (price > 0) {

    const creator = await getOrCreateCreator();

    if (!creator) {

        status.textContent =
            "❌ Please login with Pi first.";

        return;

    }

    const { data: subscription, error: subscriptionError } =
        await supabaseClient
            .from("creator_subscriptions")
            .select("id, expires_at")
            .eq("creator_id", creator.id)
            .eq("status", "active")
            .gt("expires_at", new Date().toISOString())
            .order("expires_at", { ascending: false })
            .limit(1)
            .maybeSingle();

    if (subscriptionError) {
        console.error(
            "Subscription check error:",
            subscriptionError
        );

        status.textContent =
            "❌ Unable to verify your subscription. Please try again.";

        return;
    }

    if (!subscription) {

        status.textContent =
            "❌ An active Video City subscription is required to upload paid content.";

        return;

    }

}


            const file =
                uploadForm.elements["video"]
                    .files[0];
            const coverFile =
    uploadForm.elements["cover"]
        .files[0];


            if (!file) {

                status.textContent =
                    "❌ Please select a video or image.";

                return;

            }


            if (!getUsername()) {

                status.textContent =
                    "❌ Please login with Pi first.";

                return;

            }


            try {

                submitButton.disabled = true;

                submitButton.textContent =
                    "Uploading...";

                status.textContent =
                    "Uploading your content...";


                // ======================================
                // GET / CREATE CREATOR
                // ======================================

                const creator =
                    await getOrCreateCreator();


                if (!creator) {

                    throw new Error(
                        "Unable to identify your creator account."
                    );

                }


                // ======================================
                // FILE TYPE
                // ======================================

                const mediaType =
                    file.type.startsWith("image/")
                        ? "image"
                        : "video";


                // ======================================
                // FILE EXTENSION
                // ======================================

                const extension =
                    file.name
                        .split(".")
                        .pop()
                        .toLowerCase();


                // ======================================
                // SAFE FILE NAME
                // ======================================

                const safeTitle =
                    (
                        title ||
                        "video"
                    )
                        .toLowerCase()
                        .replace(
                            /[^a-z0-9]+/g,
                            "-"
                        )
                        .replace(
                            /^-+|-+$/g,
                            "");


                const fileName =
                    Date.now() +
                    "-" +
                    safeTitle +
                    "." +
                    extension;


                const filePath =
                    "uploads/" +
                    fileName;


                // ======================================
                // UPLOAD FILE
                // ======================================

                status.textContent =
                    "Uploading file...";


                const {
                    error: uploadError
                } =
                    await supabaseClient
                        .storage
                        .from("video-city-media")
                        .upload(
                            filePath,
                            file,
                            {
                                cacheControl:
                                    "3600",

                                upsert:
                                    false,

                                contentType:
                                    file.type
                            }
                        );


                if (uploadError) {

                    throw uploadError;

                }


                // ======================================
                // GET PUBLIC URL
                // ======================================

                const {
                    data: publicData
                } =
                    supabaseClient
                        .storage
                        .from("video-city-media")
                        .getPublicUrl(
                            filePath
                        );


                const mediaURL =
                    publicData &&
                    publicData.publicUrl;


                if (!mediaURL) {

                    throw new Error(
                        "Unable to create media URL."
                    );

                }
                // ======================================
// UPLOAD COVER IMAGE
// ======================================

let coverURL = null;


if (coverFile) {

    status.textContent =
        "Uploading cover image...";


    const coverExtension =
        coverFile.name
            .split(".")
            .pop()
            .toLowerCase();


    const coverFileName =
        Date.now() +
        "-" +
        safeTitle +
        "-cover." +
        coverExtension;


    const coverPath =
        "uploads/covers/" +
        coverFileName;


    const {
        error: coverUploadError
    } =
        await supabaseClient
            .storage
            .from("video-city-media")
            .upload(
                coverPath,
                coverFile,
                {
                    cacheControl:
                        "3600",

                    upsert:
                        false,

                    contentType:
                        coverFile.type
                }
            );


    if (coverUploadError) {

        throw coverUploadError;

    }


    const {
        data: coverPublicData
    } =
        supabaseClient
            .storage
            .from("video-city-media")
            .getPublicUrl(
                coverPath
            );


    coverURL =
        coverPublicData &&
        coverPublicData.publicUrl;


    if (!coverURL) {

        throw new Error(
            "Unable to create cover image URL."
        );

    }

}


                // ======================================
                // SAVE VIDEO RECORD
                // ======================================

                status.textContent =
                    "Saving video information...";
                console.log(
    "Video City: About to save video:",
    {
        creator_id: creator.id,
        title: title,
        description: description,
        category: category,
        price_pi: price,
        media_url: mediaURL,
        cover_url: coverURL,
        media_type: mediaType
    }
);


                const {
                    data: savedVideo,
                    error: videoError
                } =
                    await supabaseClient
                        .from("videos")
                        .insert({

                            creator_id:
                                creator.id,

                            title:
                                title,

                            description:
                                description,

                            category:
                                category,

                            price_pi:
                                price,

                            media_url:
                                mediaURL,
                            cover_url:
    coverURL,

                            media_type:
                                mediaType,

                            views:
                                0,

                            likes:
                                0

                        })
                        .select()
                        .single();


                if (videoError) {

                    throw videoError;

                }


                console.log(
                    "Video City: Video saved:",
                    savedVideo
                );


                // ======================================
                // SUCCESS
                // ======================================

                status.textContent =
    "✅ Published successfully!";

                uploadForm.reset();


                // ======================================
                // RELOAD FEED
                // ======================================

                await loadVideos();


                // ======================================
                // RETURN HOME
                // ======================================

                const uploadSection =
                    document.getElementById(
                        "upload"
                    );


                const homeFeed =
                    document.getElementById(
                        "feed"
                    );


                if (uploadSection) {

                    uploadSection.classList.add(
                        "hidden"
                    );

                }


                if (homeFeed) {

                    homeFeed.classList.remove(
                        "hidden"
                    );

                }


                document
                    .querySelectorAll(".nav")
                    .forEach(
                        function (button) {

                            button.classList.remove(
                                "active"
                            );


                            if (
                                button.dataset.view ===
                                "home"
                            ) {

                                button.classList.add(
                                    "active"
                                );

                            }

                        }
                    );


            } catch (error) {

                console.error(
                    "Video City: Upload error:",
                    error
                );


                status.textContent =
                    "❌ Upload failed: " +
                    (
                        error.message ||
                        "Unknown error"
                    );

            } finally {

                submitButton.disabled =
                    false;


                submitButton.textContent =
                    "Publish to Video City";

            }

        }
    );

                            }
        // ==========================================
// TEMPORARY VIDEO CITY FEED PREVIEW
// VISUAL TEST ONLY
// ==========================================

async function loadTemporaryFeed() {

    feed.innerHTML = "";

    const temporaryVideos = [
        {
            creator: "@VideoCity",
            title: "Welcome to Video City",
            description: "A temporary preview of the new Video City feed design.",
            views: 1240,
            likes: 86,
            paid: false
        },
        {
            creator: "@CreatorDemo",
            title: "Premium Video Preview",
            description: "This is how paid content will appear in the new Feed.",
            views: 5830,
            likes: 421,
            paid: true,
            price: 5
        }
    ];

    temporaryVideos.forEach(function (video) {

        const card =
            document.createElement("article");

        card.className =
            video.paid
                ? "video-card paid-video"
                : "video-card";

        card.innerHTML = `

            <div class="video-wrap">

                <div
                    style="
                        width:100%;
                        height:100%;
                        display:flex;
                        align-items:center;
                        justify-content:center;
                        background:
                            linear-gradient(
                                135deg,
                                #090909,
                                #1a0612,
                                #050505
                            );
                        color:#fff;
                        font-size:22px;
                        font-weight:700;
                        text-align:center;
                        padding:20px;
                    "
                >
                    ${video.title}
                </div>

                <div class="video-watermark">
                    Video City
                </div>

                <button
                    class="video-city-fullscreen"
                    type="button"
                    aria-label="Fullscreen"
                >
                    ⛶
                </button>
                <button
    class="video-card-menu"
    type="button"
    aria-label="Video menu"
>
    ⋮
</button>

<div class="video-progress-preview">

    <div class="video-progress-preview-bar"></div>

</div>
                ${
                    video.paid
                    ? `
                        <div class="paid-video-lock">

                            <div class="paid-video-lock-icon">
                                🔒
                            </div>

                            <strong>
                                Premium Content
                            </strong>

                            <span>
                                Unlock for ${video.price} Pi
                            </span>

                        </div>
                    `
                    : ""
                }

            <div class="video-view-count">
    👁
    <span>
        ${video.views}
    </span>
</div>

</div>

<div class="video-info">
<div class="video-creator-row">

    <div class="video-creator-avatar">
        ▶
    </div>

    <p class="creator">
        ${video.creator}
    </p>

</div>
                

                <h3 class="title">
                    ${video.title}
                </h3>

                
<div class="description">
    <span class="video-description-text">${video.description || ""}</span>
    <button
        type="button"
        class="video-description-more">
        more
    </button>
</div>

                ${
    video.paid
    ? `
        <button
            class="unlockBtn btn pink"
            type="button"
            style="
                width:100%;
                margin:0 0 14px;
                padding:12px 18px;
                border:none;
                border-radius:10px;
                background:#ff4fa3;
                color:#fff;
                font-size:15px;
                font-weight:700;
                cursor:pointer;
            "
        >
            🔓 Unlock for ${video.price} Pi
        </button>
    `
    : ""
}

                <div class="actions">

                    <button
                        class="likeBtn"
                        type="button"
                    >
                        ♡
                        <span>
                            ${video.likes}
                        </span>
                    </button>

                    <button
                        class="commentBtn"
                        type="button"
                    >
                        💬 Comments 12
                    </button>

                    <button
                        class="supportBtn"
                        type="button"
                    >
                        💜 Tip
                    </button>

                    

                </div>

            </div>

        `;

        feed.appendChild(card);
        
        const unlockButton =
            card.querySelector(".unlockBtn");

        if (unlockButton) {
            unlockButton.addEventListener("click", function () {

                const price = Number(video.price || 0);

                const dialog = document.createElement("div");
                dialog.className = "video-unlock-dialog";

                dialog.innerHTML = `
                    <div class="video-unlock-box"
                         role="dialog"
                         aria-modal="true">

                        <div class="video-unlock-icon">🔒</div>

                        <h3>Unlock Premium Video</h3>

                        <p>Unlock this video to access its premium content.</p>

                        <div class="video-unlock-price">
                            ${price} Pi
                        </div>

                        <p class="video-unlock-note">
                            No payment has been made.
                        </p>

                        <button type="button"
                                class="video-unlock-confirm">
                            Continue with Pi
                        </button>

                        <button type="button"
                                class="video-unlock-cancel">
                            Cancel
                        </button>

                        <p class="video-unlock-status"
                           aria-live="polite"></p>
                    </div>
                `;

                document.body.appendChild(dialog);

                dialog.querySelector(".video-unlock-cancel")
                    .addEventListener("click", function () {
                        dialog.remove();
                    });

                dialog.addEventListener("click", function (event) {
                    if (event.target === dialog) {
                        dialog.remove();
                    }
                });

                
dialog.querySelector(".video-unlock-confirm")
    .addEventListener("click", async function () {

        const status =
            dialog.querySelector(".video-unlock-status");

        if (!window.Pi || typeof Pi.createPayment !== "function") {
            status.textContent =
                "Pi payment is unavailable. Open Video City in the Pi Browser and try again.";
            return;
        }

        if (!sessionStorage.getItem("videoCityPiAccessToken")) {
            status.textContent =
                "Please sign in with Pi before requesting payment.";
            return;
        }

        this.disabled = true;
        this.textContent = "Opening Pi payment...";

        try {
            const paymentData = {
                amount: price,
                memo: "Unlock Video City premium preview",
                metadata: {
                    type: "video_unlock_preview",
                    videoId: String(video.title)
                }
            };

            const paymentCallbacks = {
                onReadyForServerApproval: function (paymentId) {
                    status.textContent =
                        "Pi payment requested. Server approval is not connected for this preview, so the video will not be unlocked.";
                    console.log(
                        "Video City preview unlock awaiting server approval:",
                        paymentId
                    );
                },

                onReadyForServerCompletion: function (paymentId, txid) {
                    status.textContent =
                        "Payment reached the completion stage, but server verification is unavailable. The video remains locked.";
                    console.log(
                        "Video City preview unlock awaiting server completion:",
                        paymentId,
                        txid
                    );
                },

                onCancel: function () {
                    status.textContent = "Payment cancelled. No unlock was granted.";
                    this.disabled = false;
                },

                onError: function (error) {
                    console.error("Video City preview unlock error:", error);
                    status.textContent =
                        "Pi payment could not be completed. The video remains locked.";
                }
            };

            await Pi.createPayment(paymentData, paymentCallbacks);

            status.textContent =
                "Pi payment window requested. This preview has no connected server verification.";

        } catch (error) {
            console.error("Video City preview Pi payment error:", error);
            status.textContent =
                "Unable to open Pi payment. Please try again.";
            this.disabled = false;
            this.textContent = "Continue with Pi";
        }
    });

            });
        }

        
        const moreButton =
            card.querySelector(".video-description-more");

        const descriptionText =
            card.querySelector(".video-description-text");

        if (moreButton && descriptionText) {
            moreButton.addEventListener("click", function () {
                const expanded =
                    descriptionText.classList.toggle("expanded");

                moreButton.textContent =
                    expanded ? "less" : "more";
            });
        }
        
const tipButton = card.querySelector(".supportBtn");

if (tipButton) {
    tipButton.addEventListener("click", function (event) {
        event.stopPropagation();

        const existingDialog =
            document.querySelector(".video-tip-dialog");

        if (existingDialog) {
            existingDialog.remove();
            return;
        }

        const dialog = document.createElement("div");
        dialog.className = "video-tip-dialog";

        dialog.innerHTML = `
            <div class="video-unlock-box"
                 role="dialog"
                 aria-modal="true">

                <div class="video-unlock-icon">💜</div>

                <h3>Support this Creator</h3>

                <p>Choose an amount to appreciate this creator.</p>

                <div class="video-tip-amounts">
                    <button type="button" data-tip="1">1 Pi</button>
                    <button type="button" data-tip="2">2 Pi</button>
                    <button type="button" data-tip="5">5 Pi</button>
                </div>

                <label for="video-tip-custom">Custom amount (Pi)</label>
                <input id="video-tip-custom"
                       type="number"
                       min="0.1"
                       step="0.1"
                       placeholder="Enter amount"
                       style="width:100%;box-sizing:border-box;padding:12px;margin-top:8px;border-radius:10px;background:#1b1b1b;color:white;border:1px solid #444;">

                <p class="video-tip-status">Select a tip amount.</p>

                <button type="button"
                        class="video-unlock-confirm">
                    Continue with Pi
                </button>

                <button type="button"
                        class="video-unlock-cancel">
                    Cancel
                </button>
            </div>
        `;

        document.body.appendChild(dialog);

        let amount = 1;

        const status = dialog.querySelector(".video-tip-status");
        const input = dialog.querySelector("#video-tip-custom");
        const confirmButton =
            dialog.querySelector(".video-unlock-confirm");

        dialog.querySelectorAll("[data-tip]").forEach(button => {
            button.addEventListener("click", function () {
                amount = Number(this.dataset.tip);
                input.value = "";
                status.textContent = "Selected: " + amount + " Pi";
            });
        });

        input.addEventListener("input", function () {
            amount = Number(this.value);
            status.textContent = amount > 0
                ? "Selected: " + amount + " Pi"
                : "Enter a valid amount.";
        });

        dialog.querySelector(".video-unlock-cancel")
            .addEventListener("click", () => dialog.remove());

        dialog.addEventListener("click", function (event) {
            if (event.target === dialog) dialog.remove();
        });

        
confirmButton.addEventListener("click", async function () {
    if (!Number.isFinite(amount) || amount <= 0) {
        status.textContent = "Please enter a valid Pi amount.";
        return;
    }

    if (!window.Pi || typeof Pi.createPayment !== "function") {
        status.textContent =
            "Pi payment is unavailable. Open Video City in Pi Browser.";
        return;
    }

    if (!sessionStorage.getItem("videoCityPiAccessToken")) {
        status.textContent =
            "Please sign in with Pi before requesting payment.";
        return;
    }

    confirmButton.disabled = true;
    confirmButton.textContent = "Opening Pi payment...";

    try {
        const paymentData = {
            amount: amount,
            memo: "Video City creator tip",
            metadata: {
                type: "creator_tip_preview",
                videoId: String(video.id || video.title || "unknown")
            }
        };

        const paymentCallbacks = {
            onReadyForServerApproval: function (paymentId) {
                status.textContent =
                    "Payment requested. Server approval is not connected yet.";
                console.log("Tip awaiting server approval:", paymentId);
            },

            onReadyForServerCompletion: function (paymentId, txid) {
                status.textContent =
                    "Payment reached the completion stage, but server verification is not connected. No tip is confirmed.";
                console.log("Tip awaiting server completion:", paymentId, txid);
            },

            onCancel: function () {
                status.textContent = "Payment cancelled.";
                confirmButton.disabled = false;
                confirmButton.textContent = "Continue with Pi";
            },

            onError: function (error) {
                console.error("Tip payment error:", error);
                status.textContent = "Payment could not be completed.";
                confirmButton.disabled = false;
                confirmButton.textContent = "Continue with Pi";
            }
        };

        await Pi.createPayment(paymentData, paymentCallbacks);

        status.textContent =
            "Pi payment was requested. Server verification is still required.";

    } catch (error) {
        console.error("Unable to open tip payment:", error);
        status.textContent =
            "Unable to open Pi payment. Please try again.";
        confirmButton.disabled = false;
        confirmButton.textContent = "Continue with Pi";
    }
});

    });
}


        const commentButton =
    card.querySelector(".commentBtn");
        const menuButton =
    card.querySelector(".video-card-menu");

if (menuButton) {

    menuButton.addEventListener(
        "click",
        function (event) {

            event.stopPropagation();

            const existingMenu =
                card.querySelector(
                    ".video-card-menu-panel"
                );

            if (existingMenu) {
                existingMenu.remove();
                return;
            }

            const menu =
                document.createElement("div");

            menu.className =
                "video-card-menu-panel";

            menu.innerHTML = `
                <button type="button">
                    ▶ Playback speed
                </button>

                <button type="button">
                    ⬇ Download
                </button>

                <button type="button">
                    🚩 Report
                </button>
            `;

            card.querySelector(
                ".video-wrap"
            ).appendChild(menu);

        }
    );

}

if (commentButton) {

    commentButton.addEventListener(
        "click",
        function () {

            openTemporaryComments();

        }
    );

}

    });

    console.log(
        "Video City: Temporary Feed preview loaded."
    );
                        }
        // ==========================================
// TEMPORARY COMMENTS PANEL
// VISUAL TEST ONLY
// ==========================================

function openTemporaryComments() {

    let panel =
        document.querySelector(
            ".video-comments-panel"
        );

    if (panel) {

        panel.classList.add("active");

        return;

    }


    panel =
        document.createElement("div");

    panel.className =
        "video-comments-panel";


    panel.innerHTML = `

        <div class="video-comments-header">

            <h2>
                Comments
            </h2>

            <button
                class="video-comments-close"
                type="button"
                aria-label="Close comments"
            >
                ✕
            </button>

        </div>


        <div class="video-comments-list">

            <!-- COMMENT 1 -->

            <div class="video-comment-item">

                <div class="video-comment-user">
                    @Kwame
                </div>

                <p class="video-comment-text">
                    Great video! I really enjoyed this one.
                </p>

                <div class="video-comment-actions">

                    <button
                        type="button"
                        class="comment-like"
                    >
                        ♡ 4
                    </button>

                    <button
                        type="button"
                        class="video-reply-button"
                    >
                        Reply
                    </button>

                </div>


                <div
                    class="video-comment-replies"
                    style="display:none;"
                >

                    <div class="video-comment-reply">

                        <div class="video-comment-user">
                            @Ama
                        </div>

                        <p class="video-comment-text">
                            Same here! 🔥
                        </p>

                    </div>

                    <div class="video-comment-reply">

                        <div class="video-comment-user">
                            @Kofi
                        </div>

                        <p class="video-comment-text">
                            Definitely worth watching.
                        </p>

                    </div>

                </div>


                <button
                    type="button"
                    class="video-view-replies"
                >
                    View 2 replies
                </button>

            </div>


            <!-- COMMENT 2 -->

            <div class="video-comment-item">

                <div class="video-comment-user">
                    @Kofi
                </div>

                <p class="video-comment-text">
                    The quality looks really good.
                </p>

                <div class="video-comment-actions">

                    <button
                        type="button"
                        class="comment-like"
                    >
                        ♡ 8
                    </button>

                    <button
                        type="button"
                        class="video-reply-button"
                    >
                        Reply
                    </button>

                </div>

            </div>


            <!-- COMMENT 3 -->

            <div class="video-comment-item">

                <div class="video-comment-user">
                    @Adwoa
                </div>

                <p class="video-comment-text">
                    Looking forward to more videos.
                </p>

                <div class="video-comment-actions">

                    <button
                        type="button"
                        class="comment-like"
                    >
                        ♡ 2
                    </button>

                    <button
                        type="button"
                        class="video-reply-button"
                    >
                        Reply
                    </button>

                </div>

            </div>

        </div>


        <!-- ======================================
             REPLY INDICATOR
        ======================================= -->

        <div
            class="video-reply-indicator"
            style="
                display:none;
                padding:6px 14px;
                color:#ff4fa3;
                font-size:12px;
                font-weight:600;
                background:#0d0d0d;
                border-top:1px solid #222;
            "
        >
        </div>


        <!-- ======================================
             ONE SINGLE COMMENT / REPLY INPUT
        ======================================= -->

        <div class="video-comments-input-area">

            <input
                class="video-comments-input"
                type="text"
                placeholder="Write a comment..."
                maxlength="500"
            >

            <button
                class="video-comments-send"
                type="button"
                aria-label="Post comment"
            >
                ➤
            </button>

        </div>

    `;


    document.body.appendChild(panel);

    panel.classList.add("active");


    // ======================================
    // ELEMENTS
    // ======================================

    const input =
        panel.querySelector(
            ".video-comments-input"
        );

    const send =
        panel.querySelector(
            ".video-comments-send"
        );

    const list =
        panel.querySelector(
            ".video-comments-list"
        );

    const replyIndicator =
        panel.querySelector(
            ".video-reply-indicator"
        );


    // The comment currently being replied to
    let replyingToComment = null;


    // ======================================
    // CLOSE COMMENTS
    // ======================================

    panel
        .querySelector(
            ".video-comments-close"
        )
        .addEventListener(
            "click",
            function () {

                panel.classList.remove(
                    "active"
                );

            }
        );


    // ======================================
    // LIKE COMMENTS
    // ======================================

    panel
        .querySelectorAll(
            ".comment-like"
        )
        .forEach(
            function (button) {

                button.addEventListener(
                    "click",
                    function () {

                        const text =
                            button.textContent;

                        const match =
                            text.match(/\d+/);

                        let count =
                            match
                                ? Number(match[0])
                                : 0;

                        if (
                            button.dataset.liked ===
                            "true"
                        ) {

                            count =
                                Math.max(
                                    0,
                                    count - 1
                                );

                            button.dataset.liked =
                                "false";

                            button.textContent =
                                "♡ " + count;

                        } else {

                            count += 1;

                            button.dataset.liked =
                                "true";

                            button.textContent =
                                "♥ " + count;

                        }

                    }
                );

            }
        );


    // ======================================
    // VIEW REPLIES
    // ======================================

    panel
        .querySelectorAll(
            ".video-view-replies"
        )
        .forEach(
            function (button) {

                button.addEventListener(
                    "click",
                    function () {

                        const comment =
                            button.closest(
                                ".video-comment-item"
                            );

                        const replies =
                            comment.querySelector(
                                ".video-comment-replies"
                            );

                        if (!replies) {
                            return;
                        }

                        const hidden =
                            replies.style.display ===
                            "none";

                        replies.style.display =
                            hidden
                                ? "block"
                                : "none";

                        button.textContent =
                            hidden
                                ? "Hide replies"
                                : "View 2 replies";

                    }
                );

            }
        );


    // ======================================
    // REPLY BUTTONS
    // ======================================

    panel
        .querySelectorAll(
            ".video-reply-button"
        )
        .forEach(
            function (button) {

                button.addEventListener(
                    "click",
                    function () {

                        const comment =
                            button.closest(
                                ".video-comment-item"
                            );

                        if (!comment) {
                            return;
                        }

                        const username =
                            comment.querySelector(
                                ".video-comment-user"
                            );

                        const usernameText =
                            username
                                ? username.textContent.trim()
                                : "@Creator";


                        // Enter reply mode

                        replyingToComment =
                            comment;


                        replyIndicator.style.display =
                            "block";

                        replyIndicator.textContent =
                            "↳ Replying to " +
                            usernameText;


                        input.placeholder =
                            "Write a reply...";


                        input.focus();

                    }
                );

            }
        );


    // ======================================
    // ESCAPE REPLY MODE
    // ======================================

    input.addEventListener(
        "keydown",
        function (event) {

            if (
                event.key === "Escape" &&
                replyingToComment
            ) {

                replyingToComment =
                    null;

                replyIndicator.style.display =
                    "none";

                input.placeholder =
                    "Write a comment...";

                input.value = "";

            }

        }
    );


    // ======================================
    // POST COMMENT OR REPLY
    // ======================================

    function postTemporaryComment() {

        const text =
            input.value.trim();

        if (!text) {
            return;
        }


        // ==================================
        // POST REPLY
        // ==================================

        if (replyingToComment) {

            let replies =
                replyingToComment.querySelector(
                    ".video-comment-replies"
                );


            // Create replies container if needed

            if (!replies) {

                replies =
                    document.createElement(
                        "div"
                    );

                replies.className =
                    "video-comment-replies";

                replyingToComment
                    .appendChild(
                        replies
                    );

            }


            replies.style.display =
                "block";


            const reply =
                document.createElement(
                    "div"
                );

            reply.className =
                "video-comment-reply";


            reply.innerHTML = `

                <div class="video-comment-user">
                    @You
                </div>

                <p class="video-comment-text">
                    ${escapeHTML(text)}
                </p>

            `;


            replies.appendChild(
                reply
            );


            // Leave reply mode

            replyingToComment =
                null;

            replyIndicator.style.display =
                "none";

            input.placeholder =
                "Write a comment...";

            input.value = "";


            list.scrollTop =
                list.scrollHeight;

            return;

        }


        // ==================================
        // POST NEW COMMENT
        // ==================================

        const comment =
            document.createElement(
                "div"
            );


        comment.className =
            "video-comment-item";


        comment.innerHTML = `

            <div class="video-comment-user">
                @You
            </div>

            <p class="video-comment-text">
                ${escapeHTML(text)}
            </p>

            <div class="video-comment-actions">

                <button
                    type="button"
                    class="comment-like"
                >
                    ♡ 0
                </button>

                <button
                    type="button"
                    class="video-reply-button"
                >
                    Reply
                </button>

            </div>

        `;


        list.appendChild(
            comment
        );


        // Make the new Reply button work

        const newReplyButton =
            comment.querySelector(
                ".video-reply-button"
            );


        newReplyButton.addEventListener(
            "click",
            function () {

                replyingToComment =
                    comment;


                replyIndicator.style.display =
                    "block";

                replyIndicator.textContent =
                    "↳ Replying to @You";


                input.placeholder =
                    "Write a reply...";


                input.focus();

            }
        );


        // Make the new Like button work

        const newLikeButton =
            comment.querySelector(
                ".comment-like"
            );


        newLikeButton.addEventListener(
            "click",
            function () {

                if (
                    newLikeButton.dataset.liked ===
                    "true"
                ) {

                    newLikeButton.dataset.liked =
                        "false";

                    newLikeButton.textContent =
                        "♡ 0";

                } else {

                    newLikeButton.dataset.liked =
                        "true";

                    newLikeButton.textContent =
                        "♥ 1";

                }

            }
        );


        input.value = "";

        list.scrollTop =
            list.scrollHeight;

    }


    // ======================================
    // SEND BUTTON
    // ======================================

    send.addEventListener(
        "click",
        postTemporaryComment
    );


    // ======================================
    // ENTER KEY
    // ======================================

    input.addEventListener(
        "keydown",
        function (event) {

            if (
                event.key === "Enter"
            ) {

                event.preventDefault();

                postTemporaryComment();

            }

        }
    );

}
        
// ==========================================
// TEMPORARY PUBLIC PROFILE CONTENT VIEWER
// VISUAL TEST ONLY
// ==========================================

document
    .querySelectorAll(
        ".public-profile-video-card"
    )
    .forEach(
        function (card) {

            card.addEventListener(
                "click",
                function () {

                    const contentType =
                        card.dataset.contentType;

                    const price =
                        card.dataset.price;

                    const titleElement =
                        card.querySelector(
                            ".public-profile-video-info h4"
                        );

                    const title =
                        titleElement
                            ? titleElement.textContent.trim()
                            : "Video City Content";


                    // ==================================
                    // CREATE VIEWER
                    // ==================================

                    let viewer =
                        document.querySelector(
                            ".temporary-content-viewer"
                        );

                    if (viewer) {

                        viewer.remove();

                    }


                    viewer =
                        document.createElement(
                            "div"
                        );

                    viewer.className =
                        "temporary-content-viewer";


                    // ==================================
                    // FREE VIDEO
                    // ==================================

                    if (
                        contentType === "free"
                    ) {

                        viewer.innerHTML = `

                            <div class="temporary-content-viewer-header">

                                <button
                                    type="button"
                                    class="temporary-content-viewer-close"
                                >
                                    ✕
                                </button>

                                <strong>
                                    ${escapeHTML(title)}
                                </strong>

                            </div>


                            <div class="temporary-content-viewer-body">

                                <div class="temporary-viewer-video-player">
                                <div class="temporary-viewer-watermark">
    Video City
</div>

    <div class="temporary-viewer-play-icon">
        ▶
    </div>

    <div class="temporary-viewer-video-controls">

        <span>0:00</span>

        <div class="temporary-viewer-progress">
            <div class="temporary-viewer-progress-bar"></div>
        </div>

        <span>2:45</span>

        <button
            type="button"
            class="temporary-viewer-fullscreen">
            ⛶
        </button>

    </div>

</div>
                                <h2>
                                    ${escapeHTML(title)}
                                </h2>

                                <p>
                                    Free video preview
                                </p>

                            </div>

                        `;

                    }


                    // ==================================
                    // PAID VIDEO
                    // ==================================

                    else if (
                        contentType === "paid"
                    ) {

                        viewer.innerHTML = `

                            <div class="temporary-content-viewer-header">

                                <button
                                    type="button"
                                    class="temporary-content-viewer-close"
                                >
                                    ✕
                                </button>

                                <strong>
                                    ${escapeHTML(title)}
                                </strong>

                            </div>


                            <div class="temporary-content-viewer-body">

                                <div class="temporary-paid-video-player">

    <div class="temporary-viewer-watermark">
        Video City
    </div>

    <div class="temporary-paid-lock-icon">
        🔒
    </div>

    <div class="temporary-paid-label">
        PREMIUM CONTENT
    </div>

</div>
                                <h2>
                                    ${escapeHTML(title)}
                                </h2>

                                <p>
                                    Premium content
                                </p>

                                <button
    type="button"
    class="temporary-viewer-unlock"
>
    <span class="temporary-unlock-icon">🔓</span>
    <span>
        Unlock for ${escapeHTML(price)} Pi
    </span>
</button>
                            </div>

                        `;

                    }


                    // ==================================
                    // IMAGE
                    // ==================================

                    else if (
                        contentType === "image"
                    ) {

                        viewer.innerHTML = `

                            <div class="temporary-content-viewer-header">

                                <button
                                    type="button"
                                    class="temporary-content-viewer-close"
                                >
                                    ✕
                                </button>

                                <strong>
                                    ${escapeHTML(title)}
                                </strong>

                            </div>


                            <div class="temporary-content-viewer-body">

                                <div class="temporary-profile-image-viewer">

    <div class="temporary-viewer-watermark">
        Video City
    </div>

    <div class="temporary-profile-image-icon">
        🖼️
    </div>

</div>
                                <h2>
                                    ${escapeHTML(title)}
                                </h2>

                                <p>
                                    Image content preview
                                </p>

                            </div>

                        `;

                    }


                    document.body.appendChild(
                        viewer
                    );
                    
const playIcon =
    viewer.querySelector(
        ".temporary-viewer-play-icon"
    );
                    

if (playIcon) {

    playIcon.addEventListener(
        "click",
        function () {

            if (playIcon.textContent === "▶") {

                playIcon.textContent = "Ⅱ";
                playIcon.style.background =
                    "#ff1493";

            } else {

                playIcon.textContent = "▶";
                playIcon.style.background =
                    "#ff4fa3";

            }

        }
    );

}
                    const fullscreenButton =
    viewer.querySelector(
        ".temporary-viewer-fullscreen"
    );

const videoPlayer =
    viewer.querySelector(
        ".temporary-viewer-video-player"
    );

if (
    fullscreenButton &&
    videoPlayer
) {

    fullscreenButton.addEventListener(
        "click",
        function () {

            if (
                videoPlayer.classList.contains(
                    "temporary-mobile-fullscreen"
                )
            ) {

                videoPlayer.classList.remove(
                    "temporary-mobile-fullscreen"
                );

                fullscreenButton.textContent = "⛶";

                if (
                    document.fullscreenElement
                ) {

                    document.exitFullscreen()
                        .catch(function () {});

                }

            } else {

                videoPlayer.classList.add(
                    "temporary-mobile-fullscreen"
                );

                fullscreenButton.textContent = "✕";

                if (
                    videoPlayer.requestFullscreen
                ) {

                    videoPlayer.requestFullscreen()
                        .then(function () {

                            if (
                                screen.orientation &&
                                screen.orientation.lock
                            ) {

                                return screen.orientation.lock(
                                    "landscape"
                                );

                            }

                        })
                        .catch(function () {});

                }

            }

        }
    );

                }
                    // ==================================
                    // CLOSE VIEWER
                    // ==================================

                    const closeButton =
                        viewer.querySelector(
                            ".temporary-content-viewer-close"
                        );


                    closeButton.addEventListener(
                        "click",
                        function () {

                            viewer.remove();

                        }
                    );


                    
                    // ==================================
                    // VIDEO CITY - UNLOCK CONFIRMATION
                    // ==================================

                    const unlockButton =
                        viewer.querySelector(
                            ".temporary-viewer-unlock"
                        );

                    if (unlockButton) {

                        unlockButton.addEventListener(
                            "click",
                            function (event) {

                                event.stopPropagation();

                                const videoTitle =
                                    viewer.querySelector("h3")?.textContent.trim() ||
                                    viewer.querySelector("h4")?.textContent.trim() ||
                                    "This video";

                                const price =
                                    Number(unlockButton.dataset.price) ||
                                    Number(viewer.dataset.price) ||
                                    5;

                                const confirmed = confirm(
                                    "VIDEO CITY — UNLOCK VIDEO\n\n" +
                                    "Video: " + videoTitle + "\n" +
                                    "Price: " + price + " Pi\n\n" +
                                    "Continue to payment?"
                                );

                                if (!confirmed) return;

                                alert(
                                    "Payment is not connected yet.\n\n" +
                                    "No Pi has been charged. " +
                                    "Please try again when Pi payment is available."
                                );

                            }
                        );

                    }

                }
            );

        }
    );

     // ==========================================
// START VIDEO CITY
// ==========================================

loadVideos().catch(function (error) {
    console.error("Video City feed loading failed:", error);
});

console.log(
    "Video City: Application ready."
);


// ==========================================
// CREATOR SUBSCRIPTION BUTTONS
// ==========================================
const subscriptionButtons =
    document.querySelectorAll(
        '#subscribeDetailBtn'
    

    );


subscriptionButtons.forEach(
    function (button) {

        button.addEventListener(
            "click",
            async function () {

                const plan =
                    selectedSubscriptionPlan;

                let amount = 0;


                if (plan === "weekly") {
                    amount = 10;
                }


                if (plan === "monthly") {
                    amount = 40;
                }


                if (plan === "yearly") {
                    amount = 480;
                }
                if (!plan || amount <= 0) {

    console.error(
        "Video City: Invalid subscription plan:",
        plan,
        amount
    );

    return;
                }


                const status =
                    document.getElementById(
                        "subscriptionStatus"
                    );


                if (status) {

                    status.textContent =
                        "Starting Pi payment...";

                }


                if (
                    typeof Pi === "undefined"
                ) {

                    if (status) {

                        status.textContent =
                            "Pi SDK is not available.";

                    }

                    return;

                }


                console.log(
                    "Video City: Starting Pi payment:",
                    plan,
                    amount + " Pi"
                );


                const paymentData = {

                    amount: amount,

                    memo:
                        "Video City " +
                        plan +
                        " Creator Subscription",

                    metadata: {

                        plan: plan,

                        subscription:
                            "creator"

                    }

                };


                const paymentCallbacks = {

                    onReadyForServerApproval:
                        async function (paymentId) {

                            console.log(
                                "Video City: Payment ready for approval:",
                                paymentId
                            );


                            try {

                                const response =
                                    await fetch(
                                        "https://fkcyhqaxsfsnukbeebwu.supabase.co/functions/v1/pi-payment",
                                        {
                                            method: "POST",

                                            headers: {
                                                "Content-Type":
                                                    "application/json"
                                            },

                                            body:
                            JSON.stringify({

                                action:
                                    "approve",

                                paymentId:
                                    paymentId,

                                piAccessToken:
                                    sessionStorage.getItem(
                                        "videoCityPiAccessToken"
                                    )

                            })
                    }
                );


            

                                const result =
                                    await response.json();


                                console.log(
                                    "Video City: Approval response:",
                                    result
                                );


                                if (!response.ok) {

                                    console.error(
                                        "Video City: Payment approval failed:",
                                        result
                                    );

                                }

                            } catch (error) {

                                console.error(
                                    "Video City: Approval error:",
                                    error
                                );

                            }

                        },


                    onReadyForServerCompletion:
    async function (
        paymentId,
        txid
    ) {

        console.log(
            "Video City: Payment ready for completion:",
            paymentId,
            txid
        );
        const debugBox =
    document.createElement("div");

debugBox.style.position = "fixed";
debugBox.style.top = "10px";
debugBox.style.left = "10px";
debugBox.style.right = "10px";
debugBox.style.zIndex = "99999";
debugBox.style.background = "white";
debugBox.style.color = "black";
debugBox.style.padding = "15px";
debugBox.style.border = "2px solid black";
debugBox.style.fontSize = "12px";
debugBox.style.wordBreak = "break-all";

debugBox.innerHTML =
    "<strong>PI PAYMENT DEBUG</strong><br><br>" +
    "Payment ID:<br>" +
    paymentId +
    "<br><br>" +
    "Transaction ID:<br>" +
    txid;

document.body.appendChild(debugBox);


        try {

            const response =
                await fetch(
                    "https://fkcyhqaxsfsnukbeebwu.supabase.co/functions/v1/pi-payment",
                    {
                        method: "POST",

                        headers: {
                            "Content-Type":
                                "application/json"
                        },

                        body:
                            JSON.stringify({

                                action:
                                    "complete",

                                paymentId:
                                    paymentId,

                                txid:
                                    txid,

                                piAccessToken:
                                    sessionStorage.getItem(
                                        "videoCityPiAccessToken"
                                    ),

                                plan:
                                    plan,

                                amount:
                                    amount

                            })
                    }
                );


            const result =
                await response.json();


            console.log(
                "Video City: Completion response:",
                result
            );


            if (
                response.ok &&
                status
            ) {

                status.textContent =
                    "Payment completed successfully.";

            }


        } catch (error) {

            console.error(
                "Video City: Completion error:",
                error
            );


            if (status) {

                status.textContent =
                    "Payment completion error.";

            }

        }

    },

                    onCancel:
                        function (paymentId) {

                            console.log(
                                "Video City: Payment cancelled:",
                                paymentId
                            );


                            if (status) {

                                status.textContent =
                                    "Payment cancelled.";

                            }

                        },


                    onError:
                        function (
                            error,
                            payment
                        ) {

                            console.error(
                                "Video City: Payment error:",
                                error,
                                payment
                            );


                            if (status) {

                                status.textContent =
                                    "Payment failed.";

                            }

                        }

                };


                try {

                    const payment =
                        await Pi.createPayment(
                            paymentData,
                            paymentCallbacks
                        );


                    console.log(
                        "Video City: Pi payment created:",
                        payment
                    );


                } catch (error) {

                    console.error(
                        "Video City: Pi payment creation error:",
                        error
                    );


                    if (status) {

                        status.textContent =
                            "Unable to start Pi payment.";

                    }

                }

            }
        );

    }
);
// ==========================================
// SUBSCRIPTION CARD DETAILS
// ==========================================

const subscriptionCards =
    document.querySelectorAll(
        ".subscription-card"
    );
console.log(
    "VIDEO CITY: subscription cards found:",
    subscriptionCards.length
);
const subscriptionDetails =
    document.getElementById(
        "subscriptionDetails"
    );

const closeSubscriptionDetails =
    document.getElementById(
        "closeSubscriptionDetails"
    );

const subscriptionDetailIcon =
    document.getElementById(
        "subscriptionDetailIcon"
    );

const subscriptionDetailTitle =
    document.getElementById(
        "subscriptionDetailTitle"
    );

const subscriptionDetailPrice =
    document.getElementById(
        "subscriptionDetailPrice"
    );

const subscriptionDetailDescription =
    document.getElementById(
        "subscriptionDetailDescription"
    );

const subscribeDetailBtn =
    document.getElementById(
        "subscribeDetailBtn"
    );


const subscriptionPlans = {

    weekly: {

        icon: "📅",

        title:
            "Weekly Creator Subscription",

        price:
            "10 Pi",

        description:
            "Get access to Video City creator features for one week."

    },

    monthly: {

        icon: "⭐",

        title:
            "Monthly Creator Subscription",

        price:
            "40 Pi",

        description:
            "Unlock creator features and start earning from your content."

    },

    yearly: {

        icon: "👑",

        title:
            "Yearly Creator Subscription",

        price:
            "480 Pi",

        description:
            "Get the full Video City creator experience for one year."

    }

};


let selectedSubscriptionPlan = null;

// ==========================================
// OPEN SUBSCRIPTION DETAILS
// ==========================================

subscriptionCards.forEach(
    function (card) {

        card.addEventListener(
            "click",
            async function () {

                const plan =
                    card.dataset.subscription;

                const details =
                    subscriptionPlans[plan];

                if (!details) {
                    return;
                }


                selectedSubscriptionPlan =
                    plan;


                // ==================================
                // BASIC PLAN DETAILS
                // ==================================

                if (subscriptionDetailIcon) {

                    subscriptionDetailIcon.textContent =
                        details.icon;

                }


                if (subscriptionDetailTitle) {

                    subscriptionDetailTitle.textContent =
                        details.title;

                }


                if (subscriptionDetailPrice) {

                    subscriptionDetailPrice.textContent =
                        details.price;

                }


                if (subscriptionDetailDescription) {

                    subscriptionDetailDescription.textContent =
                        details.description;

                }


                // ==================================
                // CHECK ACTIVE STATE
                // ==================================

                const isActive =
                    card.classList.contains(
                        "active-subscription"
                    );


                if (isActive) {

                    try {

                        const creator =
                            await getOrCreateCreator();


                        if (creator) {

                            const {
                                data: subscription,
                                error
                            } =
                                await supabaseClient
                                    .from(
                                        "creator_subscriptions"
                                    )
                                    .select("*")
                                    .eq(
                                        "creator_id",
                                        creator.id
                                    )
                                    .eq(
                                        "plan",
                                        plan
                                    )
                                    .eq(
                                        "status",
                                        "active"
                                    )
                                    .gt(
                                        "expires_at",
                                        new Date().toISOString()
                                    )
                                    .order(
                                        "expires_at",
                                        {
                                            ascending: false
                                        }
                                    )
                                    .limit(1)
                                    .maybeSingle();


                            if (error) {

                                console.error(
                                    "Video City: Active subscription details error:",
                                    error
                                );

                            }


                            if (subscription) {

                                const startedAt =
                                    new Date(
                                        subscription.started_at
                                    );

                                const expiresAt =
                                    new Date(
                                        subscription.expires_at
                                    );


                                if (
                                    subscriptionDetailDescription
                                ) {

                                    subscriptionDetailDescription.innerHTML =
                                        `
                                        <strong>
                                            🟢 Active Subscription
                                        </strong>
                                        <br><br>
                                        Started:
                                        ${startedAt.toLocaleDateString(
                                            undefined,
                                            {
                                                day: "numeric",
                                                month: "short",
                                                year: "numeric"
                                            }
                                        )}
                                        <br>
                                        Expires:
                                        ${expiresAt.toLocaleDateString(
                                            undefined,
                                            {
                                                day: "numeric",
                                                month: "short",
                                                year: "numeric"
                                            }
                                        )}
                                    `;

                                }


                                // ==================================
                                // HIDE SUBSCRIBE BUTTON
                                // ==================================

                                if (
                                    subscribeDetailBtn
                                ) {

                                    subscribeDetailBtn.style.display =
                                        "none";

                                }

                            }

                        }

                    } catch (error) {

                        console.error(
                            "Video City: Unable to load active subscription details:",
                            error
                        );

                    }

                } else {

                    // ==================================
                    // AVAILABLE PLAN
                    // ==================================

                    if (
                        subscribeDetailBtn
                    ) {

                        subscribeDetailBtn.style.display =
                            "";

                        subscribeDetailBtn.disabled =
                            false;

                        subscribeDetailBtn.textContent =
                            "Subscribe with Pi";

                        subscribeDetailBtn.dataset.plan =
                            plan;

                    }

                }


                // ==================================
                // SHOW DETAILS PANEL
                // ==================================

                if (
                    subscriptionDetails
                ) {

                    subscriptionDetails.classList.remove(
                        "hidden"
                    );

                }

            }
        );

    }
);


// ==========================================
// CLOSE SUBSCRIPTION DETAILS
// ==========================================

if (
    closeSubscriptionDetails
) {

    closeSubscriptionDetails.addEventListener(
        "click",
        function () {

            if (
                subscriptionDetails
            ) {

                subscriptionDetails.classList.add(
                    "hidden"
                );

            }


            if (
                subscribeDetailBtn
            ) {

                subscribeDetailBtn.style.display =
                    "";

                subscribeDetailBtn.disabled =
                    false;

                subscribeDetailBtn.textContent =
                    "Subscribe with Pi";

            }


            selectedSubscriptionPlan =
                null;

        }
    );

}


// ==========================================
// SUBSCRIBE FROM DETAILS
// ==========================================

if (
    subscribeDetailBtn
) {

    subscribeDetailBtn.addEventListener(
        "click",
        function () {

            if (
                !selectedSubscriptionPlan
            ) {

                return;

            }


            const plan =
                selectedSubscriptionPlan;


            console.log(
                "Video City: Selected subscription:",
                plan
            );


            subscribeDetailBtn.dataset.plan =
                plan;

        }
    );

}


// ==========================================
// END SUBSCRIPTION CARD DETAILS
// ==========================================

console.log(
    "MARK ACTIVE FUNCTION TYPE:",
    typeof markActiveSubscriptionCard
);
       
     
        // ==========================================
// INITIALIZE NOTIFICATION BADGE
// ==========================================
updateNotificationBadge().catch(function (error) {
    console.error(
        "Video City: Notification badge initialization failed:",
        error
    );
});

            }
);

// ==========================================
// VIDEO CITY OPENING EXPERIENCE
// ==========================================

document.addEventListener("DOMContentLoaded", function () {

    const intro = document.getElementById("videoCityIntro");
    const splash = document.getElementById("videoCitySplash");
    const explore = document.getElementById("videoCityExplore");
    const exploreButton = document.getElementById("exploreVideosBtn");

    if (!intro || !splash || !explore || !exploreButton) {
        console.warn("Video City intro elements were not found.");
        return;
    }

    // Show the splash logo first.
    setTimeout(function () {

        splash.classList.add("splash-fade-out");

        setTimeout(function () {

            splash.classList.add("hidden");
            explore.classList.remove("hidden");
            explore.classList.add("explore-visible");

        }, 600);

    }, 2200);


    // ==========================================
    // EXPLORE VIDEOS BUTTON
    // ==========================================

    exploreButton.addEventListener("click", function () {

        intro.classList.add("intro-hidden");

        setTimeout(function () {
            intro.remove();
        }, 650);

    });

});
// ==========================================
// CREATOR MY CONTENT EDIT — FRONTEND
// ==========================================
document.addEventListener(
    "click",
    function(event) {

        const editButton =
            event.target.closest(
                ".creator-content-edit"
            );

        if (!editButton) {
            return;
        }

        const contentItem =
            editButton.closest(
                ".creator-content-item"
            );

        if (!contentItem) {
            return;
        }

        event.preventDefault();
        event.stopPropagation();
        openCreatorEditModal(contentItem);

        

    }
);

// ==========================================
// CREATOR EDIT VIDEO MODAL
// ==========================================

function openCreatorEditModal(
    contentItem
) {
    

    const existingModal =
        document.getElementById(
            "creatorEditModal"
        );
    
    if (existingModal) {
        existingModal.remove();
    }

    const titleElement =
        contentItem.querySelector(
            ".creator-content-info h4"
        );
    
    const statusElement =
        contentItem.querySelector(
            ".creator-content-info p"
        );
    
    const stats =
        contentItem.querySelectorAll(
            ".creator-content-stats span"
        );
    

    const currentTitle =
        titleElement
            ? titleElement.textContent.trim()
            : "";
    
    const currentDescription =
        contentItem.dataset.description || "";
    

    const currentCategory =
        contentItem.dataset.category || "";
    
    const currentType =
        contentItem.dataset.contentType || "free";
    

    const currentPrice =
        contentItem.dataset.price || "0";
    

    const modal =
        document.createElement("div");
    
    modal.id =
        "creatorEditModal";
    

    modal.className =
        "creator-edit-modal";
    

    modal.innerHTML = `

        <div class="creator-edit-overlay">

            <div
                class="creator-edit-dialog"
                role="dialog"
                aria-modal="true"
                aria-labelledby="creatorEditTitle">

                <div class="creator-edit-header">

                    <h3 id="creatorEditTitle">
                        Edit Video
                    </h3>

                    <button
                        type="button"
                        class="creator-edit-close"
                        aria-label="Close">

                        ×

                    </button>

                </div>


                <div class="creator-edit-field">

                    <label for="creatorEditTitleInput">
                        Video Title
                    </label>

                    <input
                        id="creatorEditTitleInput"
                        type="text"
                        value=""
                        autocomplete="off">

                </div>


                <div class="creator-edit-field">

                    <label for="creatorEditDescription">
                        Description
                    </label>

                    <textarea
                        id="creatorEditDescription"></textarea>

                </div>


                <div class="creator-edit-field">

                    <label for="creatorEditCategory">
                        Category
                    </label>

                    <input
                        id="creatorEditCategory"
                        type="text"
                        value=""
                        autocomplete="off">

                </div>


                <div class="creator-edit-field">

                    <label for="creatorEditType">
                        Content Type
                    </label>

                    <select id="creatorEditType">

                        <option value="free">
                            Free
                        </option>

                        <option value="paid">
                            Paid
                        </option>

                    </select>

                </div>


                <div
                    id="creatorEditPriceField"
                    class="creator-edit-field creator-edit-price">

                    <label for="creatorEditPrice">
                        Price (Pi)
                    </label>

                    <input
                        id="creatorEditPrice"
                        type="number"
                        min="0"
                        step="0.01"
                        value="0">

                </div>


                <div class="creator-edit-actions">

                    <button
                        type="button"
                        class="creator-edit-cancel">

                        Cancel

                    </button>

                    <button
                        type="button"
                        class="creator-edit-save">

                        Save Changes

                    </button>

                </div>

            </div>

        </div>

    `;

    document.body.appendChild(modal);
    


    // ==========================================
    // GET FORM ELEMENTS
    // ==========================================

    const titleInput =
        modal.querySelector(
            "#creatorEditTitleInput"
        );

    const descriptionInput =
        modal.querySelector(
            "#creatorEditDescription"
        );

    const categoryInput =
        modal.querySelector(
            "#creatorEditCategory"
        );

    const typeInput =
        modal.querySelector(
            "#creatorEditType"
        );

    const priceField =
        modal.querySelector(
            "#creatorEditPriceField"
        );

    const priceInput =
        modal.querySelector(
            "#creatorEditPrice"
        );

    const closeButton =
        modal.querySelector(
            ".creator-edit-close"
        );

    const cancelButton =
        modal.querySelector(
            ".creator-edit-cancel"
        );

    const saveButton =
        modal.querySelector(
            ".creator-edit-save"
        );


    // ==========================================
    // LOAD CURRENT VALUES
    // ==========================================

    titleInput.value =
        currentTitle;

    descriptionInput.value =
        currentDescription;

    categoryInput.value =
        currentCategory;

    typeInput.value =
        currentType;

    priceInput.value =
        currentPrice;


    // ==========================================
    // SHOW / HIDE PRICE
    // ==========================================

    function updatePriceVisibility() {

        if (
            typeInput.value === "paid"
        ) {

            priceField.classList.add(
                "visible"
            );

        } else {

            priceField.classList.remove(
                "visible"
            );

        }

    }

    typeInput.addEventListener(
        "change",
        updatePriceVisibility
    );

    updatePriceVisibility();


    // ==========================================
    // CLOSE MODAL
    // ==========================================

    function closeModal() {

        modal.remove();

    }

    closeButton.addEventListener(
        "click",
        closeModal
    );

    cancelButton.addEventListener(
        "click",
        closeModal
    );


    modal
        .querySelector(
            ".creator-edit-overlay"
        )
        .addEventListener(
            "click",
            function(event) {

                if (
                    event.target ===
                    event.currentTarget
                ) {

                    closeModal();

                }

            }
        );


    
// ==========================================
// SAVE CHANGES
// ==========================================

saveButton.addEventListener(
    "click",
    function() {

        const newTitle =
            titleInput.value.trim();

        const newDescription =
            descriptionInput.value.trim();

        const newCategory =
            categoryInput.value.trim();

        const newType =
            typeInput.value;

        let newPrice =
            Number(
                priceInput.value
            );

        // ==================================
        // VALIDATION
        // ==================================

        if (!newTitle) {
            titleInput.focus();
            return;
        }

        if (!newCategory) {
            categoryInput.focus();
            return;
        }

        if (
            newType === "paid" &&
            (
                !Number.isFinite(newPrice) ||
                newPrice <= 0
            )
        ) {
            priceInput.focus();
            return;
        }

        if (newType === "free") {
            newPrice = 0;
        }

        // ==================================
        // UPDATE CURRENT CARD
        // ==================================

        contentItem.dataset.contentType =
            newType;

        contentItem.dataset.category =
            newCategory;

        contentItem.dataset.description =
            newDescription;

        contentItem.dataset.price =
            String(newPrice);

        const currentTitle =
            contentItem.querySelector(
                ".creator-content-info h4"
            );

        const currentStatus =
            contentItem.querySelector(
                ".creator-content-info p"
            );

        const currentStats =
            contentItem.querySelectorAll(
                ".creator-content-stats span"
            );

        if (currentTitle) {
            currentTitle.textContent =
                newTitle;
        }

        if (currentStatus) {
            currentStatus.textContent =
                newType === "paid"
                    ? "🔒 Paid Content"
                    : "🟢 Free Content";
        }

        if (currentStats.length >= 3) {
            currentStats[2].textContent =
                "💰 " +
                newPrice +
                " Pi";
        }

        // ==================================
        // UPDATE ORIGINAL MY CONTENT CARD
        // ==================================

        const originalContentList =
            document.getElementById(
                "creatorContent"
            );

        if (
            originalContentList &&
            contentItem.parentElement ===
                myContentModalList
        ) {

            const originalItems =
                Array.from(
                    originalContentList.querySelectorAll(
                        ".creator-content-item"
                    )
                );

            const modalItems =
                Array.from(
                    myContentModalList.querySelectorAll(
                        ".creator-content-item"
                    )
                );

            const modalIndex =
                modalItems.indexOf(
                    contentItem
                );

            if (modalIndex >= 0) {

                const originalItem =
                    originalItems[modalIndex];

                if (originalItem) {

                    originalItem.dataset.contentType =
                        newType;

                    originalItem.dataset.category =
                        newCategory;

                    originalItem.dataset.description =
                        newDescription;

                    originalItem.dataset.price =
                        String(newPrice);

                    const originalTitle =
                        originalItem.querySelector(
                            ".creator-content-info h4"
                        );

                    const originalStatus =
                        originalItem.querySelector(
                            ".creator-content-info p"
                        );

                    const originalStats =
                        originalItem.querySelectorAll(
                            ".creator-content-stats span"
                        );

                    if (originalTitle) {
                        originalTitle.textContent =
                            newTitle;
                    }

                    if (originalStatus) {
                        originalStatus.textContent =
                            newType === "paid"
                                ? "🔒 Paid Content"
                                : "🟢 Free Content";
                    }

                    if (originalStats.length >= 3) {
                        originalStats[2].textContent =
                            "💰 " +
                            newPrice +
                            " Pi";
                    }

                }

            }

        }

        // ==================================
        // CLOSE MODAL
        // ==================================

        closeModal();

        // ==================================
        // RE-APPLY SEARCH / FILTER
        // ==================================

        if (
            typeof filterCreatorContent ===
            "function"
        ) {
            filterCreatorContent();
        }

        // ==================================
        // SUCCESS MESSAGE
        // ==================================

        showVideoCityNotification(
            "Changes saved successfully."
        );

    }
);
    } 
// ==========================================
// CREATOR MY CONTENT EMPTY STATE
// ==========================================

function updateCreatorContentEmptyState() {

    const creatorContentList =
        document.getElementById(
            "creatorContent"
        );

    const creatorContentEmpty =
        document.getElementById(
            "creatorContentEmpty"
        );

    if (
        !creatorContentList ||
        !creatorContentEmpty
    ) {
        return;
    }

    const contentItems =
        creatorContentList.querySelectorAll(
            ".creator-content-item"
        );

    const visibleItems =
        Array.from(contentItems).filter(
            function(item) {

                return (
                    item.style.display !== "none"
                );

            }
        );

    creatorContentEmpty.classList.toggle(
        "hidden",
        visibleItems.length > 0
    );

            }

// ==========================================
// VIDEO CITY NOTIFICATION SYSTEM
// ==========================================

function showVideoCityNotification(
    message,
    title = "Success"
) {

    const notification =
        document.getElementById(
            "videoCityNotification"
        );

    const titleElement =
        document.getElementById(
            "videoCityNotificationTitle"
        );

    const messageElement =
        document.getElementById(
            "videoCityNotificationMessage"
        );

    const closeButton =
        document.getElementById(
            "videoCityNotificationClose"
        );

    if (
        !notification ||
        !titleElement ||
        !messageElement
    ) {
        return;
    }
    

    titleElement.textContent =
        title;

    messageElement.textContent =
        message;

    notification.classList.remove(
        "hidden"
    );

    if (closeButton) {
        closeButton.onclick =
            function() {
                notification.classList.add(
                    "hidden"
                );
            };
    }

    clearTimeout(
        window.videoCityNotificationTimer
    );

    window.videoCityNotificationTimer =
        setTimeout(
            function() {

                notification.classList.add(
                    "hidden"
                );

            },
            4000
        );
}
// ==========================================
// VIDEO CITY - MESSAGE CONVERSATION
// ==========================================

document.addEventListener(
    "DOMContentLoaded",
    function () {
        updateVideoCityMessageAvatars();

        const messagesList =
            document.getElementById(
                "messagesList"
            );

        const messagesScreen =
            document.getElementById(
                "messages"
            );

        const conversationScreen =
            document.getElementById(
                "messageConversation"
            );

        const conversationBackButton =
            document.getElementById(
                "conversationBackButton"
            );
        
// ======================================
// CONVERSATION USER → PUBLIC PROFILE
// ======================================

const conversationAvatar =
    document.querySelector(
        ".conversation-avatar"
    );

const conversationUserName =
    document.getElementById(
        "conversationUserName"
    );


if (conversationAvatar) {

    conversationAvatar.addEventListener(
        "click",
        function (event) {

            event.stopPropagation();

            openVideoCityPublicProfile(
                "Video City User"
            );

        }
    );

}


if (conversationUserName) {

    conversationUserName.addEventListener(
        "click",
        function (event) {

            event.stopPropagation();

            openVideoCityPublicProfile(
                conversationUserName.textContent.trim()
            );

        }
    );

}

        // ======================================
// OPEN CONVERSATION / PUBLIC PROFILE
// ======================================

if (messagesList) {

    messagesList.addEventListener(
        "click",
        function (event) {

            // AVATAR → PUBLIC PROFILE
            const avatar =
                event.target.closest(
                    ".message-avatar"
                );

            if (avatar) {

                event.stopPropagation();

                openVideoCityPublicProfile(
                    "Video City User"
                );

                return;

            }


            // USERNAME → PUBLIC PROFILE
            const username =
                event.target.closest(
                    ".message-preview-top strong"
                );

            if (username) {

                event.stopPropagation();

                openVideoCityPublicProfile(
                    "Video City User"
                );

                return;

            }


            // OTHER PARTS OF ROW → CONVERSATION
            const conversation =
                event.target.closest(
                    ".message-preview"
                );

            if (!conversation) {
                return;
            }


            if (messagesScreen) {

                messagesScreen.classList.add(
                    "hidden"
                );

            }


            if (conversationScreen) {

                conversationScreen.classList.remove(
                    "hidden"
                );

            }

        }
    );

                    }


        // ======================================
        // BACK TO MESSAGES
        // ======================================

        if (conversationBackButton) {

            conversationBackButton.addEventListener(
                "click",
                function () {

                    if (conversationScreen) {

                        conversationScreen.classList.add(
                            "hidden"
                        );

                    }


                    if (messagesScreen) {

                        messagesScreen.classList.remove(
                            "hidden"
                        );

                    }

                }
            );

        }

    }
);
// ==========================================
// VIDEO CITY - SEND MESSAGE
// ==========================================

document.addEventListener(
    "DOMContentLoaded",
    function () {

        const messageInput =
            document.getElementById(
                "messageInput"
            );

        const messageSendButton =
            document.getElementById(
                "messageSendButton"
            );

        const conversationMessages =
            document.getElementById(
                "conversationMessages"
            );


        if (
            !messageInput ||
            !messageSendButton ||
            !conversationMessages
        ) {
            return;
        }


        function sendMessage() {

            const message =
                messageInput.value.trim();

            if (!message) {
                return;
            }


            const bubble =
                document.createElement("div");

            bubble.className =
                "message-bubble sent";

            bubble.textContent =
                message;


            conversationMessages.appendChild(
                bubble
            );


            messageInput.value = "";

            messageInput.style.height =
                "44px";


            conversationMessages.scrollTop =
                conversationMessages.scrollHeight;

        }


        // ======================================
        // SEND BUTTON
        // ======================================

        messageSendButton.addEventListener(
            "click",
            function () {

                sendMessage();

            }
        );


        // ======================================
        // ENTER = NEW LINE
        // ======================================

        messageInput.addEventListener(
            "keydown",
            function (event) {

                if (
                    event.key === "Enter"
                ) {

                    // Enter creates a new line.
                    // It does NOT send the message.

                    return;

                }

            }
        );


        // ======================================
        // AUTO-GROW TEXT BOX
        // ======================================

        messageInput.addEventListener(
            "input",
            function () {

                this.style.height =
                    "auto";

                this.style.height =
                    Math.min(
                        this.scrollHeight,
                        120
                    ) + "px";

            }
        );

    }
);
// ==========================================
// VIDEO CITY - MESSAGE ATTACHMENTS
// ==========================================

document.addEventListener(
    "DOMContentLoaded",
    function () {

        const attachmentButton =
            document.getElementById(
                "messageAttachmentButton"
            );

        if (!attachmentButton) {
            return;
        }


        attachmentButton.addEventListener(
            "click",
            function () {

                const existingMenu =
                    document.getElementById(
                        "messageAttachmentMenu"
                    );

                if (existingMenu) {

                    existingMenu.remove();

                    return;

                }


                const menu =
                    document.createElement("div");

                menu.id =
                    "messageAttachmentMenu";

                menu.className =
                    "message-attachment-menu";

                menu.innerHTML = `
                    <button
                        type="button"
                        class="message-attachment-option"
                        data-attachment="photo">

                        📷
                        <span>Photo</span>

                    </button>

                    <button
                        type="button"
                        class="message-attachment-option"
                        data-attachment="video">

                        🎥
                        <span>Video</span>

                    </button>
                `;


                attachmentButton
                    .parentElement
                    .appendChild(menu);


                const options =
                    menu.querySelectorAll(
                        ".message-attachment-option"
                    );


                options.forEach(
                    function (option) {

                        option.addEventListener(
                            "click",
                            function () {

                                const type =
                                    option.dataset.attachment;

                                showVideoCityNotification(
                                    type === "photo"
                                        ? "Photo attachment selected."
                                        : "Video attachment selected."
                                );

                                menu.remove();

                            }
                        );

                    }
                );

            }
        );

    }
);
// ==========================================
// VIDEO CITY - MESSAGE MEDIA PICKER
// ==========================================

document.addEventListener(
    "DOMContentLoaded",
    function () {

        const attachmentMenu =
            document.getElementById(
                "messageAttachmentMenu"
            );

        // The menu is created dynamically,
        // so use document-level click handling.
        document.addEventListener(
            "click",
            function (event) {

                const option =
                    event.target.closest(
                        ".message-attachment-option"
                    );

                if (!option) {
                    return;
                }

                const type =
                    option.dataset.attachment;

                if (
                    type !== "photo" &&
                    type !== "video"
                ) {
                    return;
                }


                const fileInput =
                    document.createElement(
                        "input"
                    );
                fileInput.dataset.messageMedia =
    "true";

                fileInput.type =
                    "file";


                if (type === "photo") {

                    fileInput.accept =
                        "image/*";

                } else {

                    fileInput.accept =
                        "video/*";

                }


                fileInput.addEventListener(
                    "change",
                    function () {

                        const file =
                            fileInput.files &&
                            fileInput.files[0];

                        if (!file) {
                            return;
                        }


                        showVideoCityNotification(
                            type === "photo"
                                ? "Photo selected."
                                : "Video selected."
                        );

                    }
                );


                fileInput.click();

            }
        );

    }
);
// ==========================================
// VIDEO CITY - MEDIA PREVIEW
// ==========================================

document.addEventListener(
    "DOMContentLoaded",
    function () {

        document.addEventListener(
            "change",
            function (event) {

                const input =
                    event.target;
if (
    input.type !== "file" ||
    input.dataset.messageMedia !== "true" ||
    !input.files ||
    !input.files[0]
) {
    return;
}
                

                const file =
                    input.files[0];

                const conversationMessages =
                    document.getElementById(
                        "conversationMessages"
                    );

                if (!conversationMessages) {
                    return;
                }


                const preview =
                    document.createElement("div");

                preview.className =
                    "message-media-preview";


                const fileUrl =
                    URL.createObjectURL(file);


                if (
                    file.type.startsWith("image/")
                ) {

                    preview.innerHTML = `
                        <img
                            src="${fileUrl}"
                            alt="Selected photo">

                        <button
                            type="button"
                            class="message-media-remove">
                            ×
                        </button>
                    `;

                } else if (
                    file.type.startsWith("video/")
                ) {

                    preview.innerHTML = `
                        <video
                            src="${fileUrl}"
                            controls>
                        </video>

                        <button
                            type="button"
                            class="message-media-remove">
                            ×
                        </button>
                    `;

                } else {

                    URL.revokeObjectURL(
                        fileUrl
                    );

                    return;
                }


                conversationMessages.appendChild(
                    preview
                );


                const removeButton =
                    preview.querySelector(
                        ".message-media-remove"
                    );

                if (removeButton) {

                    removeButton.addEventListener(
                        "click",
                        function () {

                            URL.revokeObjectURL(
                                fileUrl
                            );

                            preview.remove();

                        }
                    );

                }


                conversationMessages.scrollTop =
                    conversationMessages.scrollHeight;

            }
        );

    }
);
// ==========================================
// VIDEO CITY - PROFILE AVATAR
// ==========================================

document.addEventListener(
    "DOMContentLoaded",
    function () {

        const uploadButton =
            document.getElementById(
                "profileAvatarUploadButton"
            );

        const avatarInput =
            document.getElementById(
                "profileAvatarInput"
            );

        const avatar =
            document.getElementById(
                "profileAvatar"
            );


        if (
            !uploadButton ||
            !avatarInput ||
            !avatar
        ) {
            return;
        }


        uploadButton.addEventListener(
            "click",
            function () {

                avatarInput.click();

            }
        );


        avatarInput.addEventListener(
            "change",
            function () {

                const file =
                    avatarInput.files &&
                    avatarInput.files[0];

                if (!file) {
                    return;
                }


                if (
                    !file.type.startsWith(
                        "image/"
                    )
                ) {

                    showVideoCityNotification(
                        "Please select an image file.",
                        "Invalid File"
                    );

                    avatarInput.value = "";

                    return;

                }


                const imageUrl =
    URL.createObjectURL(
        file
    );


window.videoCityProfileAvatarUrl =
    imageUrl;
            updateVideoCityMessageAvatars();    


avatar.innerHTML =
    getVideoCityAvatarHTML(
        imageUrl,
        "Profile picture"
    );


                showVideoCityNotification(
                    "Your profile picture has been updated."
                );

            }
        );

    }
);
// ==========================================
// VIDEO CITY - REUSABLE AVATAR SYSTEM
// ==========================================

function getVideoCityAvatarHTML(
    imageUrl = null,
    altText = "Video City user"
) {

    if (imageUrl) {

        return `
            <img
                src="${imageUrl}"
                alt="${altText}"
                class="video-city-avatar-image">
        `;

    }


    return `
        <span class="video-city-default-avatar">
            ▶
        </span>
    `;

}
// ==========================================
// VIDEO CITY - CURRENT PROFILE AVATAR
// ==========================================

window.videoCityProfileAvatarUrl = null;
// ==========================================
// VIDEO CITY - UPDATE MESSAGE AVATARS
// ==========================================

function updateVideoCityMessageAvatars() {

    const imageUrl =
        window.videoCityProfileAvatarUrl;

    const avatarElements =
        document.querySelectorAll(
            ".message-avatar, .conversation-avatar"
        );

    avatarElements.forEach(
        function (avatarElement) {

            avatarElement.innerHTML =
                getVideoCityAvatarHTML(
                    imageUrl,
                    "Profile picture"
                );

        }
    );

}
// ==========================================
// VIDEO CITY - PUBLIC PROFILE
// ==========================================

function openVideoCityPublicProfile(
    username = "Video City User"
) {

    const publicProfile =
        document.getElementById(
            "publicProfile"
        );

    const profileUsername =
        document.getElementById(
            "publicProfileUsername"
        );

    const profileBio =
        document.getElementById(
            "publicProfileBio"
        );

    if (!publicProfile) {
        return;
    }


    if (profileUsername) {

        profileUsername.textContent =
            username;

    }


    if (profileBio) {

    profileBio.textContent =
        "Creator on Video City";

}
    const profileVideos =
    document.getElementById(
        "publicProfileVideos"
    );

const profileFollowers =
    document.getElementById(
        "publicProfileFollowers"
    );

const profileFollowing =
    document.getElementById(
        "publicProfileFollowing"
    );

if (profileVideos) {
    profileVideos.textContent = "12";
}

if (profileFollowers) {
    profileFollowers.textContent = "1.8K";
}

if (profileFollowing) {
    profileFollowing.textContent = "246";
}
    
    document
    .querySelectorAll(".panel")
    .forEach(
        function (panel) {

            panel.classList.add(
                "hidden"
            );

        }
    );


    publicProfile.classList.remove(
        "hidden"
    );

}
// ==========================================
// PUBLIC PROFILE - BACK BUTTON
// ==========================================

document.addEventListener(
    "DOMContentLoaded",
    function () {

        const backButton =
            document.getElementById(
                "publicProfileBackButton"
            );

        const publicProfile =
            document.getElementById(
                "publicProfile"
            );

        if (
            !backButton ||
            !publicProfile
        ) {
            return;
        }

        backButton.addEventListener(
            "click",
            function () {

                publicProfile.classList.add(
                    "hidden"
                );

                const profile =
                    document.getElementById(
                        "profile"
                    );

                if (profile) {

                    profile.classList.remove(
                        "hidden"
                    );

                }

            }
        );

    }
);
// ======================================
// PUBLIC PROFILE - MESSAGE BUTTON
// ======================================

const publicProfileMessageButton =
    document.getElementById(
        "publicProfileMessageButton"
    );

const publicProfile =
    document.getElementById(
        "publicProfile"
    );

const messageConversation =
    document.getElementById(
        "messageConversation"
    );

const conversationUserName =
    document.getElementById(
        "conversationUserName"
    );

const publicProfileUsername =
    document.getElementById(
        "publicProfileUsername"
    );


if (
    publicProfileMessageButton &&
    publicProfile &&
    messageConversation
) {

    publicProfileMessageButton.addEventListener(
        "click",
        function () {

            if (
                conversationUserName &&
                publicProfileUsername
            ) {

                conversationUserName.textContent =
                    publicProfileUsername.textContent.trim();

            }

            publicProfile.classList.add(
                "hidden"
            );

            messageConversation.classList.remove(
                "hidden"
            );

        }
    );

}
// ==========================================
// PUBLIC PROFILE - TEMPORARY TEST
// ==========================================

document.addEventListener(
    "DOMContentLoaded",
    function () {

        const messagesList =
            document.getElementById(
                "messagesList"
            );

        if (!messagesList) {
            return;
        }


        messagesList.addEventListener(
            "contextmenu",
            function (event) {

                event.preventDefault();

                openVideoCityPublicProfile(
                    "Video City User"
                );

            }
        );

    }
);
// ==========================================
// VIDEO CITY - PUBLIC PROFILE FOLLOW BUTTON
// ==========================================

document.addEventListener(
    "DOMContentLoaded",
    function () {

        const followButton =
            document.getElementById(
                "publicProfileFollowButton"
            );

        if (!followButton) {
            return;
        }

        let isFollowing = false;

        followButton.addEventListener(
            "click",
            function () {

                isFollowing =
                    !isFollowing;

                if (isFollowing) {

                    followButton.textContent =
                        "Following";

                    const followersCount =
                        document.getElementById(
                            "publicProfileFollowers"
                        );

                    if (followersCount) {

                        followersCount.textContent =
                            "1";

                    }
                    const followingCount =
    document.getElementById(
        "profileFollowingCount"
    );

if (followingCount) {

    followingCount.textContent =
        "1";

}

                    showVideoCityNotification(
                        "You are now following this user."
                    );

                } else {

                    followButton.textContent =
                        "Follow";

                    const followersCount =
                        document.getElementById(
                            "publicProfileFollowers"
                        );

                    if (followersCount) {

                        followersCount.textContent =
                            "0";

                    }
                    const followingCount =
    document.getElementById(
        "profileFollowingCount"
    );

if (followingCount) {

    followingCount.textContent =
        "0";

            }

                    showVideoCityNotification(
                        "You unfollowed this user."
                    );

                }

            }
        );

    }
);
// ==========================================
// VIDEO CITY - FOLLOWERS / FOLLOWING LIST
// ==========================================

document.addEventListener(
    "DOMContentLoaded",
    function () {

        const followersStat =
            document.getElementById(
                "profileFollowersStat"
            );

        const followingStat =
            document.getElementById(
                "profileFollowingStat"
            );

        const followList =
            document.getElementById(
                "followList"
            );

        const followListTitle =
            document.getElementById(
                "followListTitle"
            );

        const followListSubtitle =
            document.getElementById(
                "followListSubtitle"
            );

        const profile =
            document.getElementById(
                "profile"
            );

        if (
            !followersStat ||
            !followingStat ||
            !followList
        ) {
            return;
        }

        function openFollowList(
            type
        ) {

            if (profile) {
                profile.classList.add(
                    "hidden"
                );
            }

            followList.classList.remove(
                "hidden"
            );

            if (type === "followers") {

                if (followListTitle) {
                    followListTitle.textContent =
                        "Followers";
                }

                if (followListSubtitle) {
                    followListSubtitle.textContent =
                        "People following you";
                }

            } else {

                if (followListTitle) {
                    followListTitle.textContent =
                        "Following";
                }

                if (followListSubtitle) {
                    followListSubtitle.textContent =
                        "People you follow";
                }

            }

        }

        followersStat.addEventListener(
            "click",
            function () {
                openFollowList(
                    "followers"
                );
            }
        );

        followingStat.addEventListener(
            "click",
            function () {
                openFollowList(
                    "following"
                );
            }
        );

    }
);
// ======================================
// BACK TO PROFILE
// ======================================

const followListBackButton =
    document.getElementById(
        "followListBackButton"
    );

if (followListBackButton) {

    followListBackButton.addEventListener(
        "click",
        function () {

            followList.classList.add(
                "hidden"
            );

            if (profile) {

                profile.classList.remove(
                    "hidden"
                );

            }

        }
    );

}
// ======================================
// FOLLOW LIST - FOLLOW BUTTON
// ======================================

const followListButtons =
    document.querySelectorAll(
        ".follow-list-user-button"
    );

followListButtons.forEach(
    function (button) {

        button.addEventListener(
            "click",
            function (event) {

                event.stopPropagation();

                const isFollowing =
                    button.textContent.trim() ===
                    "Following";

                if (isFollowing) {

                    button.textContent =
                        "Follow";

                    button.style.background =
                        "transparent";

                    showVideoCityNotification(
                        "You unfollowed this user."
                    );

                } else {

                    button.textContent =
                        "Following";

                    button.style.background =
                        "#ff1493";

                    showVideoCityNotification(
                        "You are now following this user."
                    );

                }

            }
        );

    }
);
// ======================================
// FOLLOW LIST AVATAR → PUBLIC PROFILE
// ======================================

const followListAvatars =
    document.querySelectorAll(
        ".follow-list-user-avatar"
    );

followListAvatars.forEach(
    function (avatar) {

        avatar.addEventListener(
            "click",
            function (event) {

                event.stopPropagation();

                openVideoCityPublicProfile(
                    "Video City User"
                );

            }
        );

    }
);

/* Video City: append to the VERY END of app.js. Does not replace existing handlers. */
(function videoCityCinemaScrollLockPatch() {
 if (window.__videoCityCinemaScrollLockPatchLoaded) return;
 window.__videoCityCinemaScrollLockPatchLoaded = true;
 let savedY = 0, savedStyles = null, locked = false;
 function active() { return !!document.querySelector(".video-wrap.pi-cinema-mode"); }
 function lock() {
  if (locked) return;
  locked = true; savedY = window.scrollY || window.pageYOffset || 0;
  const b = document.body;
  savedStyles = {position:b.style.position,top:b.style.top,left:b.style.left,right:b.style.right,width:b.style.width,overflow:b.style.overflow,touchAction:b.style.touchAction};
  b.style.position="fixed"; b.style.top=`-${savedY}px`; b.style.left="0"; b.style.right="0";
  b.style.width="100%"; b.style.overflow="hidden"; b.style.touchAction="none";
 }
 function unlock() {
  if (!locked) return;
  const b=document.body, s=savedStyles||{};
  b.style.position=s.position||""; b.style.top=s.top||""; b.style.left=s.left||"";
  b.style.right=s.right||""; b.style.width=s.width||""; b.style.overflow=s.overflow||"";
  b.style.touchAction=s.touchAction||"";
  locked=false; savedStyles=null; window.scrollTo(0,savedY);
 }
 function sync() { if(active()) lock(); else unlock(); }
 function start() {
  sync();
  new MutationObserver(sync).observe(document.documentElement,{subtree:true,attributes:true,attributeFilter:["class"],childList:true});
  window.addEventListener("pagehide",unlock);
  window.addEventListener("pageshow",sync);
 }
 if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",start,{once:true}); else start();
})();
